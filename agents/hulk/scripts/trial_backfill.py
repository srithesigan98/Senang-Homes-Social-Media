#!/usr/bin/env python3
"""Re-post the Instagram reels published before trial reels went in (2026-12-11) as trial reels, so
the old videos get tested on non-followers too (owner's request, 2026-12-11).

Oldest first, --limit per run. Done ones are kept in state/<profile>-trial_backfill.json, so a rerun
never doubles one. Video and cover (the themed cover it first went out with) are copied from
Instagram's CDN into R2, which Meta fetches from. No fallback to a normal reel: if Meta refuses the
trial, the run fails rather than re-posting old reels into followers' feeds.

    python trial_backfill.py --profile senang-homes --limit 3
"""
from __future__ import annotations

import argparse
import tempfile
from pathlib import Path

import requests

import common
import media
import platforms

CUTOFF = "2026-12-11T14:33:09+0000"  # commit 7d57f7d: every reel after this already posts as a trial


def old_reels(user_id: str, token: str) -> list[dict]:
    url = f"{platforms.IG_BASE}/{user_id}/media"
    params = {"fields": "id,caption,media_product_type,timestamp,media_url,thumbnail_url",
              "limit": 100, "access_token": token}
    reels = []
    while url:
        data = platforms._check(requests.get(url, params=params, timeout=30))
        reels += [m for m in data.get("data", []) if m.get("media_product_type") == "REELS" and m["timestamp"] < CUTOFF]
        url, params = data.get("paging", {}).get("next"), None  # the next link carries the params
    return sorted(reels, key=lambda m: m["timestamp"])


def to_r2(cfg: dict, src: str, name: str) -> str:
    path = Path(tempfile.gettempdir()) / name
    with requests.get(src, stream=True, timeout=120) as r:
        r.raise_for_status()
        with path.open("wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
    media.upload(path)
    return f"{cfg['poster']['public_base_url'].rstrip('/')}/{name}"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--profile", required=True)
    ap.add_argument("--limit", type=int, default=3)
    args = ap.parse_args()
    cfg = common.load_config(args.profile)
    done = common.read_state(cfg, "trial_backfill")
    reels = [m for m in old_reels(common.credential(cfg, "ig_user_id"), common.credential(cfg, "ig_access_token")) if m["id"] not in done]
    # Meta withholds media_url for some reels (e.g. licensed audio); skip them or the oldest-first queue stalls.
    todo = [m for m in reels if m.get("media_url")]
    if len(todo) < len(reels):
        print(f"Skipping {len(reels) - len(todo)} old reel(s) Instagram won't hand the video file for.")
    print(f"{len(todo)} old reels not yet re-posted as trials; doing {min(len(todo), args.limit)}.")
    for m in todo[:args.limit]:
        video = to_r2(cfg, m["media_url"], f"trial-{m['id']}.mp4")
        cover = to_r2(cfg, m["thumbnail_url"], f"trial-{m['id']}.jpg") if m.get("thumbnail_url") else None
        new_id = platforms.instagram_publish_reel(cfg, m.get("caption") or "", video, cover_url=cover, trial=True, fallback=False)
        done[m["id"]] = {"trial_id": new_id, "at": common.now_utc().isoformat()}
        common.write_state(cfg, "trial_backfill", done)
        print(f"{m['timestamp'][:10]} reel {m['id']} -> trial {new_id}")


if __name__ == "__main__":
    main()
