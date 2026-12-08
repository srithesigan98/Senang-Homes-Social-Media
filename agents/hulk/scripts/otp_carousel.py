#!/usr/bin/env python3
"""Builds the Option to Purchase (OTP) carousel from profiles/senang-homes/campaigns/otp-5-percent.yaml:
draws its diagrams into campaigns/otp-5-percent/, renders the 10 slides to
posters/senang-homes-otp-5-percent-<n>.png and the 9:16 TikTok JPEGs beside them.

    python otp_carousel.py
"""
from __future__ import annotations

from pathlib import Path

import yaml
from PIL import Image

import common
import magazine as mg
import mrta_illustrations as mi
from mrta_illustrations import DARK_PANEL, Canvas

NAME = "otp-5-percent"
CAMP = Path(__file__).resolve().parent.parent / f"profiles/senang-homes/campaigns/{NAME}"
mi.OUT = CAMP  # Canvas.save writes here
MUTED = "#B9C4BE"


def vault(c, x0, y0, x1, y1, body, door, ring):
    """A safe: a box with a round dial door."""
    c.rect([x0, y0, x1, y1], body, r=18)
    cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, min(x1 - x0, y1 - y0) * 0.32
    c.circle(cx, cy, r, ring)
    c.circle(cx, cy, r * 0.8, door)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        c.line([cx, cy, cx + dx * r * 0.62, cy + dy * r * 0.62], ring, 5)
    c.circle(cx, cy, r * 0.2, ring)


def arrow(c, x0, y, x1, color, w=8):
    c.line([x0, y, x1 - 18, y], color, w)
    c.poly([x1 - 24, y - 18, x1, y, x1 - 24, y + 18], color)


def cover():
    """Full-bleed cover; the lower half sits under the text gradient, the sticker top right."""
    c = Canvas(1080, 1350, mg.FOREST)
    c.circle(200, 390, 118, mg.ORANGE)
    c.text((200, 390), "5%", mg.SEMI, 92, mg.FOREST, "mm")
    c.text((200, 552), "Option deposit", mg.REG, 28, mg.IVORY, "mm")
    arrow(c, 338, 390, 452, mg.PEACH)
    vault(c, 476, 260, 736, 520, DARK_PANEL, mg.FOREST, mg.IVORY)
    c.text((606, 552), "AUDITED HDA", mg.MED, 26, mg.PEACH, "mm")
    c.save("cover.png")


def flow():
    """Slide 4: permit -> pay into the HDA -> price locked -> SPA or refund."""
    c = Canvas(956, 720, DARK_PANEL)
    steps = [("Developer gets a KPKT permit", "A special AP OTP permit for the project"),
             ("You pay up to 5%", "Into an audited Housing Development Account"),
             ("The price is locked", "Fixed for the whole option period")]
    x, ys = 78, [84, 222, 360]
    c.dashed(x, ys[0], x, 470, MUTED, 3)
    for i, ((title, line), y) in enumerate(zip(steps, ys), 1):
        c.circle(x, y, 34, mg.ORANGE)
        c.text((x, y), str(i), mg.SEMI, 30, mg.FOREST, "mm")
        c.text((140, y - 34), title, mg.SEMI, 36, mg.IVORY)
        c.text((140, y + 14), line, mg.REG, 27, MUTED)
    c.circle(x, 498, 34, mg.ORANGE)
    c.text((x, 498), "4", mg.SEMI, 30, mg.FOREST, "mm")
    c.text((140, 470), "Then one of two things happens", mg.SEMI, 36, mg.IVORY)
    for bx, head, sub, fill, ink in ((140, "Goes ahead", "You sign the SPA", mg.FOREST, mg.IVORY),
                                     (548, "Cancelled", "Full refund + 4% a year", mg.PEACH, mg.FOREST)):
        c.rect([bx, 548, bx + 380, 680], fill, r=14)
        c.text((bx + 30, 572), head.upper(), mg.MED, 22, mg.ORANGE if fill == mg.FOREST else mg.FOREST)
        c.text((bx + 30, 610), sub, mg.SEMI, 32, ink)
    c.save("flow.png")


def refund():
    """Slide 5, inside the arch: the deposit comes back out of the vault with interest."""
    c = Canvas(428, 725, mg.BEIGE)
    vault(c, 104, 150, 324, 350, mg.FOREST, "#1F3F3B", mg.IVORY)
    c.line([214, 380, 214, 452], mg.ORANGE, 8)
    c.poly([196, 446, 214, 476, 232, 446], mg.ORANGE)
    c.circle(150, 580, 92, mg.FOREST)
    c.text((150, 580), "100%", mg.SEMI, 46, mg.IVORY, "mm")
    c.circle(318, 580, 66, mg.ORANGE)
    c.text((318, 580), "+4%", mg.SEMI, 40, mg.FOREST, "mm")
    c.text((150, 694), "your deposit", mg.REG, 24, mg.FOREST, "mm")
    c.text((318, 694), "a year", mg.REG, 24, mg.FOREST, "mm")
    c.save("refund.png")


def tiktok_jpgs(slides: list[Path]) -> list[Path]:
    """TikTok photo carousels go out as 9:16 JPEGs, letterboxed on the brand ground colour."""
    out = []
    for i, png in enumerate(slides, 1):
        canvas = Image.new("RGB", (1080, 1920), "#0E1A16")
        canvas.paste(Image.open(png).convert("RGB"), (0, (1920 - 1350) // 2))
        p = common.POSTERS_DIR / f"senang-homes-tiktok-{NAME}-{i}.jpg"
        canvas.save(p, quality=92)
        out.append(p)
    return out


if __name__ == "__main__":
    cover(), flow(), refund()
    spec = yaml.safe_load((CAMP.parent / f"{NAME}.yaml").read_text(encoding="utf-8"))
    slides = mg.render_carousel(spec["slides"], series=spec["series"], location=spec["location"],
                                out_prefix=common.POSTERS_DIR / f"senang-homes-{NAME}", photo_dir=CAMP)
    assert len(slides) == 10, len(slides)
    print(*slides, *tiktok_jpgs(slides), sep="\n")
