#!/usr/bin/env python3
"""Post the next ready animated video from profiles/<profile>/video_plan.yaml (runs in GitHub Actions).

    python post_video.py --profile senang-homes --dry-run
    python post_video.py --profile senang-homes --yes        # daily cloud workflow

Picks the earliest calendar entry with status "ready" whose date has arrived (Malaysia time) and that
hasn't been posted, plus any earlier video a platform refused (retried there only, up to 3 times).
Reads its project's post.yaml (video URL, topic cover, captions), publishes to the profile's
video_platforms (Threads, Facebook, YouTube Shorts, Instagram Reels and TikTok via Buffer) and marks it "posted" in the plan once no platform is left. Producing the
video (script, render, cover, upload) happens earlier — see formats/animated-explainer.yaml.
"""
from __future__ import annotations

import argparse
import os
import re
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import yaml
from dotenv import load_dotenv

import common
import make_poster
import platforms
import tiktok_guard

HERE = Path(__file__).resolve().parent
MYT = timezone(timedelta(hours=8))


def entry_targets(entry: dict, targets: list[str]) -> list[str]:
    """`trial: true` in the plan = an Instagram trial reel only (owner, 2026-12-24), next to the normal video.
    `instagram: trial` = the day's normal video everywhere, but a trial reel on Instagram."""
    return ["instagram"] if entry.get("trial") else targets


def due_entries(plan: dict, posted: dict, today: str, targets: list[str], slot: str = "") -> list[dict]:
    """Earlier videos still missing somewhere, then the one new video of the day and any new trial reels.
    `after: <slug>` holds an entry until that video is out."""
    state = lambda e: posted.get(f"video-{e['slug']}", {})
    due = sorted((e for month in plan.get("calendar", {}).values() for e in month
                  if e.get("status") == "ready" and str(e["date"]) <= today
                  and ("after" not in e or state({"slug": e["after"]}).get("last_posted"))
                  and ("time" not in e if not slot else f"{e['date']}T{e.get('time')}" == slot)
                  and not all(common.platform_done(state(e), p) for p in entry_targets(e, targets))), key=lambda e: str(e["date"]))
    if slot:
        return due  # a dedicated cloud run handles only this exact slot
    new = [e for e in due if not state(e).get("last_posted")]
    return [e for e in due if state(e).get("last_posted")] + [e for e in new if not e.get("trial")][:1] + [e for e in new if e.get("trial")]


def mark_plan_posted(plan_path: Path, slug: str) -> None:
    text = plan_path.read_text(encoding="utf-8")
    pattern = re.compile(r"(slug: " + re.escape(slug) + r",[^}]*?status: )ready\}", re.S)
    new, n = pattern.subn(r"\1posted}", text, count=1)
    if n:
        plan_path.write_text(new, encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--profile", default="senang-homes")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--yes", action="store_true", help="Publish now (cloud runner). Omit for a preview.")
    args = ap.parse_args()

    if not args.yes:
        args.dry_run = True
    load_dotenv(HERE / ".env")
    cfg = common.load_config(args.profile)
    plan_path = common.profile_path(cfg, "video_plan.yaml")
    plan = yaml.safe_load(plan_path.read_text(encoding="utf-8"))
    posted = common.read_state(cfg, "posted").get("listings", {})
    slot = os.environ.get("VIDEO_SLOT", "")
    if slot and not args.dry_run:
        at = datetime.strptime(slot, "%Y-%m-%dT%H:%M").replace(tzinfo=MYT)
        wait = (at - datetime.now(MYT)).total_seconds()
        if not -900 < wait <= 300:
            sys.exit("Custom video run outside its slot.")
        time.sleep(max(wait, 0))
    today = slot[:10] if slot and args.dry_run else datetime.now(MYT).date().isoformat()
    targets = list(cfg.get("video_platforms") or cfg["schedule"]["platforms"])
    entries = due_entries(plan, posted, today, targets, slot)
    if not entries:
        print(f"No ready video for {slot}." if slot else f"No ready video due on or before {today}.")
        return
    failures = sum(post_entry(cfg, args, plan_path, entry, entry_targets(entry, targets)) for entry in entries)
    if failures:
        sys.exit(f"Finished with {failures} failure(s).")


def post_entry(cfg: dict, args, plan_path: Path, entry: dict, targets: list[str]) -> int:
    """Publish one video wherever it is still missing. Returns the number of failures."""
    post = yaml.safe_load((HERE.parent / entry["project"] / "post.yaml").read_text(encoding="utf-8"))
    ref = f"video-{entry['slug']}"
    cover = post["cover"]
    if not args.dry_run:
        cover = make_poster.public_url(cfg, common.POSTERS_DIR / cover)
        post["video_url"] = make_poster.public_url(cfg, common.POSTERS_DIR / Path(post["video_url"]).name)
    if not post["video_url"]:
        print("  ! Could not upload the video to R2; nothing posted.")
        return 1
    use_cta = post.get("append_whatsapp_cta", True)
    cta = common.cta_line(cfg, {"title": post.get("cta_title", "a property"), "ref": ""}) if use_cta else ""
    print(f"Video: {entry['title']} ({entry['date']})\n  video {post['video_url']}\n  cover {cover}")

    failures = 0
    state = lambda: common.read_state(cfg, "posted").get("listings", {}).get(ref, {})
    for platform in [p for p in targets if not common.platform_done(state(), p)]:
        fallback = "threads" if platform in ("facebook", "youtube") else "instagram"
        caption = entry.get("trial") and post["captions"].get("trial")   # a trial reel's own wording, else the normal one
        caption = caption or post["captions"].get(platform) or post["captions"].get(fallback) or post["captions"]["instagram"]
        if platform == "tiktok":
            caption = tiktok_guard.clean_caption(caption)   # owner's rule: no money amounts in TikTok captions
        text = caption.rstrip() + ("\n\n" + cta if cta else "")   # Threads over 500 chars is chained as replies
        print(f"--- {platform} ({len(text)} chars) ---\n{text}\n")
        if args.dry_run:
            continue
        try:
            if platform == "threads":
                pid = platforms.threads_publish_video(cfg, text, post["video_url"], mirror=False)
            elif platform == "facebook":
                if not platforms._fb(cfg):
                    raise SystemExit("Facebook Page credentials missing")
                pid = platforms.facebook_publish_video(cfg, platforms.facebook_caption(cfg, text), post["video_url"])
            elif platform == "youtube":
                pid = platforms.youtube_publish_video(cfg, text, post["video_url"])
            elif platform == "tiktok":
                # Owner's rule + TikTok Community Guidelines (tiktok_guard): checked on the committed
                # copy of the video; a CheckError lands in the except below, so nothing goes up unchecked.
                found = tiktok_guard.problems(text, [common.POSTERS_DIR / Path(post["video_url"]).name])
                if found:
                    print("  - tiktok held back by the guideline check:", *found, sep="\n    ")
                    common.mark_not_posted(cfg, ref, platform, "skipped", "; ".join(found))
                    continue
                pid = platforms.tiktok_publish_video(cfg, text, post["video_url"])
            elif platform != "instagram":
                raise SystemExit(f"Unknown video platform {platform}")
            elif entry.get("trial") or entry.get("instagram") == "trial":   # refused = failed: never a normal reel in followers' feeds instead
                pid = platforms.instagram_publish_reel(cfg, text, post["video_url"], cover_url=cover, trial=True, fallback=False)
            else:   # one normal feed reel (owner, 2026-12-21); also_normal_reel in old post.yaml files is ignored
                pid = platforms.instagram_publish_reel(cfg, text, post["video_url"], cover_url=cover)
        except SystemExit as exc:  # common.credential exits before sending. Leave that destination pending.
            failures += 1
            print(f"  ! {platform} not attempted: {exc}")
            continue
        except Exception as exc:
            failures += 1
            if not isinstance(exc, tiktok_guard.CheckError):   # check unavailable: nothing was tried, so no strike
                common.mark_not_posted(cfg, ref, platform, "failed", str(exc))
            print(f"  ! {platform} failed: {str(exc)[:300]}")
            continue
        common.mark_posted(cfg, ref, platform, pid)
        print(f"  published to {platform}: {pid}")
    if not args.dry_run and state().get("last_posted") and all(common.platform_done(state(), p) for p in targets):
        mark_plan_posted(plan_path, entry["slug"])
    return failures


if __name__ == "__main__":
    main()
