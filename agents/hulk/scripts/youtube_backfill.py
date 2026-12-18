#!/usr/bin/env python3
"""Upload the Instagram reel history to the YouTube channel as Shorts, one a day, newest first.

    python youtube_backfill.py --profile senang-homes --dry-run     # show the next title + description only
    python youtube_backfill.py --profile senang-homes --limit 1     # what the daily workflow runs

Reuses facebook_backfill's caption writer (facts only from the original, invented numbers rejected) and
Instagram reader. Title = the search-phrase first line; description = the body + a footer written in code
(short WhatsApp link + website) + #Shorts. Reels posted since the live mirror started (platforms._mirror_to_youtube)
are skipped; same-caption copies (trial re-posts) are skipped. Done ones are kept in
state/<profile>-youtube_backfill.json. Until Google's API audit passes, YouTube keeps API uploads private.
"""
from __future__ import annotations

import argparse
import re
import sys

from dotenv import load_dotenv

import common
import facebook_backfill as fb
import platforms
from trial_backfill import to_r2

TAGS = ["Shorts", "Kuala Lumpur", "property Malaysia", "condo for sale", "Klang Valley"]


def build(cfg: dict, original: str) -> tuple[str, str]:
    r = fb.rewrite(original)
    lines = r["caption"].strip().splitlines()
    title = re.sub(r"\s+", " ", lines[0]).strip()[:100]
    rest = "\n".join(lines[1:]).strip()
    body, _, tags = rest.rpartition("\n")
    if not tags.strip().startswith("#"):
        body, tags = rest, ""
    desc = f"{body.strip()}\n\n{fb.footer(cfg, r['project'], r['kind'])}\n\n{tags.strip()} #Shorts".strip()
    return title, desc


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--profile", default="senang-homes")
    ap.add_argument("--limit", type=int, default=1)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    load_dotenv()
    cfg = common.load_config(args.profile)
    if not platforms.youtube_configured(cfg):
        sys.exit("YouTube credentials are not set.")
    state = common.read_state(cfg, "youtube_backfill")
    seen = {v.get("cap") for v in state.values() if v.get("cap")}
    done = failures = 0
    for m in fb.ig_posts(cfg):
        if done >= args.limit:
            break
        prev = state.get(m["id"])
        if m["media_type"] != "VIDEO" or (prev and not (prev.get("failed") and prev.get("tries", 1) < 3)):
            continue
        cap = fb.norm(m.get("caption") or "")
        if m["timestamp"] >= fb.MIRROR_LIVE or cap in seen or not m.get("media_url"):
            state[m["id"]] = {"skipped": "mirrored live, a copy, or no file", "cap": cap}
            continue
        try:
            title, desc = build(cfg, m.get("caption") or "")
        except ValueError as exc:   # caption guard rejected it: skip this reel, retry on later runs (3 tries)
            state[m["id"]] = {"failed": str(exc)[:300], "cap": cap, "tries": (prev or {}).get("tries", 0) + 1}
            common.write_state(cfg, "youtube_backfill", state)
            failures += 1
            print(f"! skipped {m['id']}: {exc}", file=sys.stderr)
            continue
        print(f"--- {m['timestamp'][:10]} {m['id']} ---\n{title}\n\n{desc}\n")
        if args.dry_run:
            done += 1
            continue
        try:
            yt_id = platforms.youtube_publish_short(cfg, title, desc, to_r2(cfg, m["media_url"], f"yt-{m['id']}.mp4"), tags=TAGS)
        except Exception as exc:   # YouTube refused (quota, outage): stop, keep this reel for the next run
            print(f"! YouTube refused, stopping: {str(exc)[:250]}", file=sys.stderr)
            break
        state[m["id"]] = {"yt_id": yt_id, "at": common.now_utc().isoformat(), "cap": cap}
        seen.add(cap)
        common.write_state(cfg, "youtube_backfill", state)
        print(f"uploaded to YouTube: {yt_id}")
        done += 1
    if not args.dry_run:
        common.write_state(cfg, "youtube_backfill", state)
    if failures and not done:
        sys.exit(f"nothing uploaded, {failures} failure(s)")
    print(f"done {done}, skipped {failures}")


if __name__ == "__main__":
    main()
