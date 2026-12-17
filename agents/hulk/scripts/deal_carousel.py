#!/usr/bin/env python3
"""Renders a project-deal promo carousel (the Friday slot) from profiles/senang-homes/campaigns/<name>.yaml
to posters/senang-homes-<name>-<n>.png, plus the Threads and Instagram caption files (with the WhatsApp
line) that the carousel workflow posts. No TikTok files: deals show prices, which never go to TikTok.

    python deal_carousel.py deal-the-lantern-bangsar
"""
from __future__ import annotations

import sys

import yaml

import common
import magazine as mg

CAMPS = common.AGENT_DIR / "profiles/senang-homes/campaigns"


def build(name: str) -> list:
    spec = yaml.safe_load((CAMPS / f"{name}.yaml").read_text(encoding="utf-8"))
    for old in common.POSTERS_DIR.glob(f"senang-homes-{name}-[0-9]*.png"):   # a shorter rebuild leaves no stale slide
        old.unlink()
    slides = mg.render_carousel(spec["slides"], series=spec["series"], location=spec["location"],
                                out_prefix=common.POSTERS_DIR / f"senang-homes-{name}", photo_dir=CAMPS / name)
    cta = common.cta_line(common.load_config("senang-homes"), {"title": spec["project"], "ref": ""})
    for platform in ("threads", "instagram"):
        text = spec["captions"][platform].rstrip() + "\n\n" + cta + "\n"
        (common.POSTERS_DIR / f"senang-homes-{name}-{platform}.txt").write_text(text, encoding="utf-8")
    return slides


if __name__ == "__main__":
    for n in sys.argv[1:]:
        print(*build(n), sep="\n")
