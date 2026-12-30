#!/usr/bin/env python3
"""Post the next item of profiles/<profile>/tiktok_queue.yaml to TikTok (runs in GitHub Actions).

    python tiktok_backlog.py --profile senang-homes --dry-run
    python tiktok_backlog.py --profile senang-homes          # Sun/Mon/Wed/Thu/Sat 20:30 MYT

The queue holds every post published on Instagram/Threads before TikTok was added
(build_tiktok_queue.py): carousels as TikTok photo carousels, everything else as 9:16 videos with
a cover frame and music. Tue/Fri belong to the new animated videos (post_video.py), so this fills
the other five days, oldest post first.

Every item must clear tiktok_guard first (no property prices or instalments, captions cleaned of money
amounts, TikTok Community Guidelines).
An item that fails is recorded as tiktok_skipped with the reasons and never re-checked; the run moves
on to the next item. A post TikTok or Buffer refuses is retried on later days, after the untried ones, up to
3 times (common.platform_done). If the check itself can't run, nothing is posted and the run fails (retried later).
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import yaml
from dotenv import load_dotenv

import common
import make_poster
import platforms
import tiktok_guard

HERE = Path(__file__).resolve().parent
SUPERSEDED = {"kl-2013-vs-2026"}   # older draft of kl-gta-2013-vs-2026: never post both


def ready_carousels() -> list[dict]:
    """Photo carousels with TikTok slides (senang-homes-tiktok-<name>-N.jpg) and a TikTok caption
    (senang-homes-<name>-tiktok.txt), as queue items. Keyed carousel-<name>, the same key the carousel
    workflow records, so a carousel reaches TikTok once whichever job gets there first."""
    P, items = common.POSTERS_DIR, []
    for txt in sorted(P.glob("senang-homes-*-tiktok.txt")):
        name = txt.name[len("senang-homes-"):-len("-tiktok.txt")]
        jpgs = sorted(P.glob(f"senang-homes-tiktok-{name}-[0-9]*.jpg"), key=lambda p: int(p.stem.rsplit("-", 1)[1]))
        if name not in SUPERSEDED and len(jpgs) >= 2:
            items.append({"ref": f"carousel-{name}", "images": [j.name for j in jpgs],
                          "caption": txt.read_text(encoding="utf-8")})
    return items


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--profile", default="senang-homes")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    load_dotenv(HERE / ".env")
    cfg = common.load_config(args.profile)
    queue = yaml.safe_load(common.profile_path(cfg, "tiktok_queue.yaml").read_text(encoding="utf-8")) or []
    queue = [i for i in queue if not i.get("images")]   # owner stopped all carousels, 2026-12-30 (ready_carousels() no longer added)
    state = common.read_state(cfg, "posted")
    history = state.setdefault("listings", {})

    def failures(ref: str) -> int:
        return sum(p["platform"] == "tiktok_failed" for p in history.get(ref, {}).get("posts", []))

    def record(ref: str, platform: str, post_id: str) -> None:
        # Appended without touching last_posted (common.mark_posted would), so a TikTok entry doesn't
        # push the listing out of the Instagram/Threads rotation.
        history.setdefault(ref, {}).setdefault("posts", []).append(
            {"platform": platform, "post_id": post_id, "at": common.now_utc().isoformat()})
        common.write_state(cfg, "posted", state)

    todo = [i for i in queue if not common.platform_done(history.get(i["ref"], {}), "tiktok")]
    for item in sorted(todo, key=lambda i: failures(i["ref"])):   # untried first, so one bad item can't block the queue
        media = [common.POSTERS_DIR / f for f in item.get("images") or [item["file"]]]
        caption = tiktok_guard.clean_caption(item["caption"])   # owner's rule: no money amounts in captions
        try:
            found = tiktok_guard.problems(caption, media)
        except tiktok_guard.CheckError as exc:
            sys.exit(f"Guideline check unavailable, nothing posted: {exc}")
        if found:
            print(f"- {item['ref']}: held back from TikTok\n    " + "\n    ".join(found))
            if not args.dry_run:
                record(item["ref"], "tiktok_skipped", "; ".join(found)[:500])
            continue

        urls = [make_poster.public_url(cfg, m) for m in media]
        print(f"{item['ref']}: cleared\n  " + "\n  ".join(urls) + f"\n---\n{caption}\n")
        if args.dry_run:
            return
        try:
            if item.get("images"):   # carousels go out as TikTok photo carousels
                title = next((line.strip() for line in caption.splitlines() if line.strip()), "")
                post_id = platforms.tiktok_publish_carousel(cfg, caption, urls, title=title)
            else:
                post_id = platforms.tiktok_publish_video(
                    cfg, caption, urls[0], ai_generated=item.get("ai_generated", False))
            platform = "tiktok"
        except Exception as exc:
            # Recorded so the next run tries other items first and gives up on this one after 3 failures.
            platform, post_id = "tiktok_failed", str(exc)[:300]
        record(item["ref"], platform, post_id)
        if platform != "tiktok":
            sys.exit(f"TikTok failed for {item['ref']}: {post_id}")
        print(f"  published to tiktok: {post_id}")
        return
    print("Nothing to post: every queued post is on TikTok or held back by the guideline check.")


if __name__ == "__main__":
    main()
