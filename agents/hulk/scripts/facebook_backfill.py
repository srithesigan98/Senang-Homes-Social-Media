#!/usr/bin/env python3
"""Repost the Instagram history (plus Threads-only posts) to the brand's Facebook Page, one post a day, newest first.

    python facebook_backfill.py --profile senang-homes --dry-run     # show the next caption, post nothing
    python facebook_backfill.py --profile senang-homes --limit 1     # what the daily workflow runs

Each Instagram post is re-captioned for Facebook search (keywords up front, area names, a clear CTA)
and ends with a footer written in code: WhatsApp link + website. Numbers in the new caption must all
appear in the original caption, so the model can't invent a price. Done posts are kept in
state/<profile>-facebook_backfill.json, so a rerun never double-posts. Copies of the same caption
(trial re-posts of old reels) are skipped.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys

import requests
from anthropic import Anthropic
from dotenv import load_dotenv

import common
import generate_property_post as gpp
import platforms
from trial_backfill import to_r2

SYSTEM = """You write Facebook posts for Senang Homes, a Malaysian new-condominium agency covering Kuala Lumpur and the Klang Valley.
You are given the caption of an existing Instagram post. Rewrite it as a Facebook post that ranks in Facebook and Google search and makes people message us on WhatsApp.

Rules:
- Use ONLY facts in the original caption (prices, sizes, tenure, locations, dates, perks). Never add or change a number, name or claim. If something is missing, leave it out.
- First line (under 120 characters) carries the main search phrase: project name + area + what it is, e.g. "Khaya Residences, Jalan Bangsar | New condo for sale in Kuala Lumpur, from RM983k". Put the price only if the original has it.
- Then 2 to 4 short lines or bullets with the concrete facts a buyer searches for (price, size, tenure, completion, location, perks). Use natural keywords such as "condo for sale", "new project", "Kuala Lumpur", "Klang Valley", the area name. No keyword stuffing.
- Plain, confident, Malaysian-market voice. No brochure words ("nestled", "exquisite", "rare gem"). No guarantees about appreciation, rental or loan approval. No fake scarcity.
- Senang Homes is the agency that sells these units, never the developer or owner: do not say it built, developed or launched a project.
- Drop any "DM us", "comment X", "fill the form" or "link in bio" call to action from the original: the reader is sent to WhatsApp by the footer that is added for you. You may end with one plain line inviting questions.
- Do not copy filler such as "more updates coming soon" unless it is the only content; prefer the concrete facts.
- At most 2 emoji. Never write "link in bio".
- 60 to 120 words in total, but if the original holds few facts (a teaser, a name and a slogan) write a short 30 to 50 word post built on what is really there. Never pad, never repeat a claim, never invent phrases like "listing portfolio".
- Finish with exactly 4 or 5 hashtags on one line (area, project, #KualaLumpur, #PropertyMalaysia, #KlangValley style).
- Do NOT write any WhatsApp line or website link; they are added for you.

Reply with JSON only: {"kind": "property" if the post is about a specific project or unit, otherwise "guide", "project": "<project name, max 5 words; empty string for a guide>", "caption": "<the post text, hashtags last>"}"""

MIRROR_LIVE = "2026-12-16T11:00:00+0000"   # from here on every post reaches Facebook live (platforms._mirror_to_facebook)

NUM = re.compile(r"\d[\d,\.]*")


def numbers(s: str) -> set[str]:
    return {n.replace(",", "").rstrip(".") for n in NUM.findall(s) if len(re.sub(r"\D", "", n)) >= 3}


def norm(s: str) -> str:
    return re.sub(r"\W+", " ", s.lower()).strip()[:200]


def rewrite(original: str) -> dict:
    client = Anthropic()
    last = ""
    for _ in range(2):
        resp = client.messages.create(model=gpp.MODEL, max_tokens=700, thinking={"type": "disabled"}, system=SYSTEM,
                                      messages=[{"role": "user", "content": f"Original Instagram caption:\n\n{original}"}])
        if resp.stop_reason == "max_tokens":
            last = "cut off"; continue
        raw = "".join(b.text for b in resp.content if b.type == "text").strip()
        raw = re.sub(r"^```(?:json)?|```$", "", raw, flags=re.M).strip()
        try:
            data = json.loads(raw)
            cap, project, kind = data["caption"].strip(), (data.get("project") or "").strip(), data.get("kind", "property")
        except (ValueError, KeyError):
            last = "not JSON"; continue
        orig = numbers(original)
        known = orig | {n[:-3] for n in orig if n.endswith("000")} | {n + "000" for n in orig}   # 644,000 <-> 644k
        extra = numbers(re.sub(r"#\w+", "", cap)) - known - {"2025", "2026", "2027", "2028", "2029"}
        if extra:
            last = f"invented numbers {sorted(extra)}"; continue
        if len(cap) < 120 or "link in bio" in cap.lower():
            last = "too short / link in bio"; continue
        return {"caption": cap, "project": project, "kind": kind}
    raise ValueError(f"caption rejected: {last}")


def footer(cfg: dict, project: str, kind: str) -> str:
    if kind == "property" and project:
        wa, ask = common.short_whatsapp_link(cfg, project), "Want prices, floor plans or a viewing? WhatsApp us now"
    else:   # guides and general posts: an advice prefill, not "interested to buy <topic>"
        wa, ask = common.short_whatsapp_link(cfg, "I have a question about buying a condo"), "Buying a condo and need advice? WhatsApp us, it's free"
    return f"💬 {ask}: {wa}\n🌐 More new condos in Kuala Lumpur & Klang Valley: {cfg['website']}"


def build_text(cfg: dict, original: str) -> str:
    r = rewrite(original)
    body, _, tags = r["caption"].rpartition("\n")
    if not tags.strip().startswith("#"):          # hashtags not on their own last line: keep all as body
        body, tags = r["caption"], ""
    return f"{body.strip()}\n\n{footer(cfg, r['project'], r['kind'])}" + (f"\n\n{tags.strip()}" if tags else "")


def ig_posts(cfg: dict) -> list[dict]:
    uid, tok = common.credential(cfg, "ig_user_id"), common.credential(cfg, "ig_access_token")
    url, params, items = f"{platforms.IG_BASE}/{uid}/media", {
        "fields": "id,caption,media_type,media_product_type,timestamp,media_url,thumbnail_url,children{media_type,media_url}",
        "limit": 100, "access_token": tok}, []
    while url:
        data = platforms._check(requests.get(url, params=params, timeout=60))
        items += data.get("data", [])
        url, params = data.get("paging", {}).get("next"), None
    return items   # the API returns newest first, which is the order we want


def threads_only_posts(cfg: dict, ig: list[dict]) -> list[dict]:
    """Threads posts with no Instagram post within 3 h. The daily post goes to both with different wording
    (Threads' 500 characters), so a Threads post near an Instagram one is the same post and is skipped."""
    uid, tok = platforms._threads(cfg)
    url, params, out = f"{platforms.THREADS_BASE}/me/threads", {
        "fields": "id,text,media_type,media_url,timestamp,children{media_type,media_url}", "limit": 100, "access_token": tok}, []
    while url:
        data = platforms._check(requests.get(url, params=params, timeout=60))
        out += data.get("data", [])
        url, params = data.get("paging", {}).get("next"), None
    stamp = lambda x: dt.datetime.strptime(x, "%Y-%m-%dT%H:%M:%S%z")
    ig_times = [stamp(m["timestamp"]) for m in ig]
    keep = []
    for t in out:
        if not t.get("text") or t.get("media_type") == "REPOST_FACADE":
            continue
        if min((abs((stamp(t["timestamp"]) - x).total_seconds()) for x in ig_times), default=1e9) <= 3 * 3600:
            continue
        keep.append({"id": "th-" + t["id"], "caption": t["text"], "media_type": t["media_type"], "media_url": t.get("media_url"),
                     "timestamp": t["timestamp"], "children": t.get("children", {})})
    return keep


def all_posts(cfg: dict) -> list[dict]:
    """Instagram history plus the Threads-only posts, newest first."""
    ig = ig_posts(cfg)
    return sorted(ig + threads_only_posts(cfg, ig), key=lambda m: m["timestamp"], reverse=True)


def publish(cfg: dict, m: dict, text: str, at: int | None = None) -> str:
    key = m["id"]
    if m["media_type"] == "TEXT_POST":
        return platforms.facebook_publish(cfg, text, None, at=at)
    if m["media_type"] == "VIDEO":
        return platforms.facebook_publish_video(cfg, text, to_r2(cfg, m["media_url"], f"fb-{key}.mp4"), at=at)
    if m["media_type"] == "CAROUSEL_ALBUM":
        imgs = [c["media_url"] for c in m.get("children", {}).get("data", []) if c["media_type"] in ("IMAGE", "IMAGE_URL") and c.get("media_url")]
        urls = [to_r2(cfg, u, f"fb-{key}-{i}.jpg") for i, u in enumerate(imgs)]
        if len(urls) >= 2:
            return platforms.facebook_publish_carousel(cfg, text, urls, at=at)
        if len(urls) == 1:
            return platforms.facebook_publish(cfg, text, urls[0], at=at)
        raise ValueError("carousel has no images")
    return platforms.facebook_publish(cfg, text, to_r2(cfg, m["media_url"], f"fb-{key}.jpg"), at=at)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--profile", default="senang-homes")
    ap.add_argument("--limit", type=int, default=1)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--max-per-run", type=int, default=0, help="Stop after this many posts (Facebook throttles a new Page that uploads in bulk)")
    ap.add_argument("--schedule-days", type=int, default=0,
                    help="Instead of posting now, schedule one post a day at 12:00 MYT on Facebook up to this many days ahead (Facebook rejects anything past ~30 days)")
    args = ap.parse_args()
    load_dotenv()
    cfg = common.load_config(args.profile)
    state = common.read_state(cfg, "facebook_backfill")
    seen = {v.get("cap") for v in state.values() if v.get("cap")}
    done, failures, slots = 0, 0, []
    if args.schedule_days:
        today = dt.datetime.now(dt.timezone.utc).date()
        taken = {v["sched"][:10] for v in state.values() if v.get("sched")}
        d = today + dt.timedelta(days=1)
        while d <= today + dt.timedelta(days=args.schedule_days):
            if d.isoformat() not in taken:
                slots.append(dt.datetime(d.year, d.month, d.day, 4, 0, tzinfo=dt.timezone.utc))   # 04:00 UTC = 12:00 MYT
            d += dt.timedelta(days=1)
        args.limit = min(len(slots), args.max_per_run or len(slots))
        print(f"{len(slots)} free day(s) to fill up to {args.schedule_days} days ahead")
    for m in all_posts(cfg):
        if done >= args.limit:
            break
        if m["media_type"] == "CAROUSEL_ALBUM":   # owner stopped carousels on the Page, 2026-12-30
            continue
        prev = state.get(m["id"])
        if prev and not (prev.get("failed") and prev.get("tries", 1) < 3):
            continue
        cap = norm(m.get("caption") or "")
        if m["timestamp"] >= MIRROR_LIVE:
            state[m["id"]] = {"skipped": "mirrored to Facebook live", "cap": cap}
            continue
        if cap in seen:
            state[m["id"]] = {"skipped": "same caption as an earlier post", "cap": cap}
            continue
        if m["media_type"] not in ("CAROUSEL_ALBUM", "TEXT_POST") and not m.get("media_url"):
            state[m["id"]] = {"skipped": "Instagram withholds the media file", "cap": cap}
            continue
        try:
            text = build_text(cfg, m.get("caption") or "")
        except ValueError as exc:   # caption rejected by the guard: skip this post, retry on later runs (3 tries)
            state[m["id"]] = {"failed": str(exc)[:300], "cap": cap, "tries": (prev or {}).get("tries", 0) + 1}
            common.write_state(cfg, "facebook_backfill", state)
            failures += 1
            print(f"! skipped {m['id']} ({state[m['id']]['tries']}/3): {exc}", file=sys.stderr)
            continue
        print(f"--- {m['timestamp'][:10]} {m['media_type']} {m['id']} ---\n{text}\n")
        if args.dry_run:
            done += 1
            continue
        slot = slots[done] if slots else None
        try:
            fb_id = publish(cfg, m, text, at=int(slot.timestamp()) if slot else None)
        except Exception as exc:   # Facebook refused (rate limit, outage): not the post's fault; stop and resume next run
            print(f"! Facebook refused, stopping this run and keeping the post for next time: {str(exc)[:200]}", file=sys.stderr)
            # Safety net: if Facebook keeps refusing scheduled uploads and the queue is about to run dry,
            # still get one old post out today, live, so the history keeps moving one a day.
            last = max((v["sched"][:10] for v in state.values() if v.get("sched")), default="")
            runway = (dt.date.fromisoformat(last) - dt.datetime.now(dt.timezone.utc).date()).days if last else 0
            if slot and runway < 7:
                try:
                    fb_id = publish(cfg, m, text)
                    state[m["id"]] = {"fb_id": fb_id, "at": common.now_utc().isoformat(), "cap": cap, "live": True}
                    common.write_state(cfg, "facebook_backfill", state)
                    print(f"queue has {runway} day(s) left: posted live instead: {fb_id}")
                    done += 1
                except Exception as exc2:
                    print(f"! live post refused too: {str(exc2)[:200]}", file=sys.stderr)
            break
        state[m["id"]] = {"fb_id": fb_id, "at": common.now_utc().isoformat(), "cap": cap,
                          **({"sched": slot.isoformat()} if slot else {})}
        seen.add(cap)
        common.write_state(cfg, "facebook_backfill", state)
        print(f"{'scheduled for ' + slot.astimezone(dt.timezone(dt.timedelta(hours=8))).strftime('%a %d %b %H:%M MYT') if slot else 'posted'} on Facebook: {fb_id}")
        done += 1
    if not args.dry_run:
        common.write_state(cfg, "facebook_backfill", state)
    if failures and not done:
        sys.exit(f"nothing posted, {failures} failure(s)")
    print(f"done {done}, skipped {failures}; Instagram posts not yet on Facebook: "
          f"{sum(1 for m in all_posts(cfg) if m['id'] not in state) if not args.dry_run else '?'}")


if __name__ == "__main__":
    main()
