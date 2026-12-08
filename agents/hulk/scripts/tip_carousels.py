#!/usr/bin/env python3
"""Builds the buyer-tip carousels in profiles/senang-homes/campaigns/tip-carousels.yaml: draws each
topic's cover and diagram into campaigns/tip-<key>/, renders the slides to
posters/senang-homes-tip-<key>-<n>.png, the 9:16 TikTok JPEGs and the three caption files that
post_carousel_local.py tip-<key> posts. Fails before rendering if any slide text would be cut off.

    python tip_carousels.py                    # every topic
    python tip_carousels.py dsr rental-yield   # just these
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

import yaml
from PIL import Image, ImageDraw

import common
import editorial
import magazine as mg
import mrta_illustrations as mi
from mrta_illustrations import DARK_PANEL, Canvas, house

CAMPS = Path(__file__).resolve().parent.parent / "profiles/senang-homes/campaigns"
MUTED_D, MUTED_L, GRID = "#B9C4BE", "#5B6B66", "#D6CEBE"
F, B, IV, PE, OR, TE = mg.FOREST, mg.BEIGE, mg.IVORY, mg.PEACH, mg.ORANGE, mg.TERRA


# ---------------------------------------------------------------- shared bits
def arrow(c, x0, y, x1, color, w=8):
    c.line([x0, y, x1 - 18, y], color, w)
    c.poly([x1 - 24, y - 18, x1, y, x1 - 24, y + 18], color)


def arc(c, cx, cy, r, a0, a1, color, w):
    c.d.arc(c._p([cx - r, cy - r, cx + r, cy + r]), a0, a1, fill=color, width=w * mi.S)


def dashed_ring(c, cx, cy, r, color, w):
    for a in range(0, 360, 12):
        arc(c, cx, cy, r, a, a + 7, color, w)


def pin(c, cx, cy, kind, bg, ink):
    """Round map marker: + clinic, school (roof), cart (groceries)."""
    c.circle(cx, cy, 30, bg)
    if kind == "clinic":
        c.rect([cx - 5, cy - 16, cx + 5, cy + 16], ink)
        c.rect([cx - 16, cy - 5, cx + 16, cy + 5], ink)
    elif kind == "school":  # mortarboard
        c.poly([cx - 21, cy - 5, cx, cy - 15, cx + 21, cy - 5, cx, cy + 5], ink)
        c.rect([cx - 11, cy - 1, cx + 11, cy + 12], ink, r=3)
        c.line([cx + 16, cy - 4, cx + 16, cy + 12], ink, 3)
    else:
        c.poly([cx - 18, cy - 12, cx + 18, cy - 12, cx + 12, cy + 6, cx - 12, cy + 6], ink)
        c.circle(cx - 8, cy + 13, 4, ink)
        c.circle(cx + 8, cy + 13, 4, ink)


def building(c, x0, y0, x1, y1, body, win, lit=(), cols=3):
    c.rect([x0, y0, x1, y1], body, r=8)
    ww = (x1 - x0) / (cols * 1.6 + 0.6)
    for row, y in enumerate(range(int(y0) + 30, int(y1) - 60, 58)):
        for col in range(cols):
            x = x0 + ww * 0.6 + col * ww * 1.6
            c.rect([x, y, x + ww, y + 32], PE if (row, col) in lit else win, r=3)


# ---------------------------------------------------------------- covers (1080x1350, art above y~650,
# clear of the sticker at the top right)
def cover_airbnb():
    c = Canvas(1080, 1350, F)
    building(c, 130, 230, 400, 650, DARK_PANEL, "#3A5651", lit={(0, 1), (2, 0), (3, 2), (5, 1)})
    c.rect([470, 470, 650, 640], OR, r=20)
    c.line([522, 470, 522, 425, 598, 425, 598, 470], PE, 10)
    for x in (522, 598):
        c.line([x, 486, x, 624], TE, 6)
    for x in (500, 620):
        c.circle(x, 652, 12, IV)
    c.circle(610, 320, 62, PE)
    c.text((610, 322), "?", mg.SEMI, 84, F, "mm")
    return c


def cover_location():
    c = Canvas(1080, 1350, F)
    for y in (300, 480, 620):
        c.line([80, y, 700, y], DARK_PANEL, 14)
    for x in (180, 420, 620):
        c.line([x, 200, x, 680], DARK_PANEL, 14)
    c.line([80, 600, 700, 240], OR, 10)
    dashed_ring(c, 330, 430, 190, PE, 4)
    c.text((330, 214), "10-MIN WALK", mg.MED, 22, PE, "mm")
    house(c, 330, 440, 110, IV, F)
    c.circle(480, 368, 22, IV)
    c.circle(480, 368, 10, OR)
    for (x, y), kind in zip(((215, 330), (240, 565), (455, 540)), ("clinic", "school", "cart")):
        pin(c, x, y, kind, PE, F)
    return c


def cover_costs():
    c = Canvas(1080, 1350, F)
    c.poly([150, 540, 230, 450, 600, 450, 600, 640, 230, 640], IV)
    c.circle(215, 545, 16, F)
    c.text((420, 545), "PRICE", mg.SEMI, 64, F, "mm")
    for y0, x0, fill, label in ((380, 260, OR, "+ legal fees"), (312, 300, PE, "+ stamp duty"),
                                (244, 340, B, "+ moving in")):
        c.rect([x0, y0, 600, y0 + 58], fill, r=8)
        c.text((x0 + 22, y0 + 29), label, mg.SEMI, 28, F, "lm")
    return c


def cover_dsr():
    c = Canvas(1080, 1350, F)
    cx, cy = 360, 560
    for a0, a1, fill in ((180, 255, IV), (255, 310, PE), (310, 360, TE)):
        c.d.pieslice(c._p([cx - 250, cy - 250, cx + 250, cy + 250]), a0, a1, fill=fill)
    c.circle(cx, cy, 170, F)
    t = math.radians(332)
    c.line([cx, cy, cx + 215 * math.cos(t), cy + 215 * math.sin(t)], IV, 10)
    c.circle(cx, cy, 26, IV)
    c.text((cx, cy + 80), "DSR", mg.SEMI, 64, IV, "mm")
    c.text((cx - 210, cy + 34), "LOW", mg.MED, 22, MUTED_D, "mm")
    c.text((cx + 210, cy + 34), "HIGH", mg.MED, 22, MUTED_D, "mm")
    return c


def cover_psf():
    c = Canvas(1080, 1350, F)
    for (x0, y0, x1, y1), ink, label, size in (((110, 400, 320, 610), IV, "A", 70),
                                              ((390, 280, 700, 610), PE, "B", 96)):
        c.rect([x0, y0, x1, y1], ink, r=6)
        c.rect([x0 + 9, y0 + 9, x1 - 9, y1 - 9], F, r=3)
        c.line([x0 + (x1 - x0) * .55, y0, x0 + (x1 - x0) * .55, y0 + (y1 - y0) * .42], ink, 6)
        c.line([x0, y0 + (y1 - y0) * .42, x0 + (x1 - x0) * .3, y0 + (y1 - y0) * .42], ink, 6)
        c.text(((x0 + x1) / 2, (y0 + y1) / 2 + 40), label, mg.SEMI, size, ink, "mm")
    c.text((350, 250), "per sqft?", mg.ITAL, 44, PE, "mm")
    return c


def cover_yield():
    c = Canvas(1080, 1350, F)
    arc(c, 290, 430, 230, 200, 480, PE, 8)
    for a in (290, 335, 20):
        t = math.radians(a)
        x, y = 290 + 230 * math.cos(t), 430 + 230 * math.sin(t)
        c.circle(x, y, 28, OR)
        c.circle(x, y, 17, PE)
    house(c, 290, 450, 250, IV, F)
    c.circle(610, 560, 95, OR)
    c.text((610, 562), "%", mg.SEMI, 110, F, "mm")
    return c


def cover_offplan():
    c = Canvas(1080, 1350, F)
    for x in (110, 170, 230, 290):  # frame under construction
        c.line([x, 380, x, 640], "#5A7570", 6)
    for y in (380, 445, 510, 575, 640):
        c.line([110, y, 290, y], "#5A7570", 6)
    c.rect([110, 510, 290, 640], DARK_PANEL)
    c.line([330, 640, 330, 220], PE, 8)  # crane
    c.line([140, 232, 430, 232], PE, 8)
    c.line([210, 232, 210, 300], PE, 3)
    c.rect([200, 300, 220, 318], PE)
    arrow(c, 400, 470, 500, OR)
    building(c, 520, 300, 700, 640, IV, F, lit={(0, 0), (1, 2), (2, 1), (3, 0), (3, 2)}, cols=3)
    c.circle(585, 240, 30, PE)  # key
    c.circle(585, 240, 13, F)
    c.rect([612, 234, 690, 246], PE)
    c.rect([664, 246, 672, 264], PE)
    c.rect([680, 246, 688, 258], PE)
    c.text((200, 676), "OFF-PLAN", mg.MED, 22, PE, "mm")
    c.text((610, 676), "COMPLETED", mg.MED, 22, PE, "mm")
    return c


# ---------------------------------------------------------------- diagrams (956x720, light slide 3)
def diagram_airbnb():
    c = Canvas(956, 720, B)
    c.text((478, 76), "THREE PLACES TO CHECK", mg.MED, 22, TE, "mm")
    cols = [("House rules", "Ask the management", "if short stays are OK"),
            ("Land title", "Residential or", "commercial land?"),
            ("Guest access", "Cards, registration", "and parking")]
    for i, ((title, a, b), x) in enumerate(zip(cols, (160, 478, 796))):
        c.circle(x, 240, 100, F)
        if i == 0:
            building(c, x - 42, 182, x + 42, 300, IV, F, cols=2)
        elif i == 1:
            c.rect([x - 40, 186, x + 40, 294], IV, r=6)
            for y in (214, 236, 258):
                c.line([x - 24, y, x + 24, y], F, 4)
        else:
            c.rect([x - 56, 204, x + 56, 276], PE, r=10)
            c.rect([x - 38, 222, x - 6, 248], F, r=4)
            c.line([x + 8, 230, x + 38, 230], F, 4)
            c.line([x + 8, 248, x + 30, 248], F, 4)
        c.circle(x + 74, 160, 24, OR)
        c.text((x + 74, 161), str(i + 1), mg.SEMI, 26, F, "mm")
        c.text((x, 395), title, mg.SEMI, 34, F, "mm")
        c.text((x, 445), a, mg.REG, 26, MUTED_L, "mm")
        c.text((x, 481), b, mg.REG, 26, MUTED_L, "mm")
    c.rect([168, 566, 788, 636], F, r=35)
    c.text((478, 601), "Ask before you buy, not after you furnish", mg.SEMI, 28, IV, "mm")
    return c


def diagram_location():
    c = Canvas(956, 720, B)
    for y in (200, 430, 600):
        c.line([0, y, 956, y], GRID, 16)
    for x in (200, 520, 800):
        c.line([x, 60, x, 720], GRID, 16)
    c.line([300, 720, 956, 150], OR, 10)  # rail passes right of the house, clear of every pin
    dashed_ring(c, 420, 390, 230, TE, 4)
    c.text((420, 132), "10-minute walk", mg.SEMI, 30, TE, "mm")
    house(c, 420, 400, 120, F, B)
    c.circle(580, 477, 26, F)
    c.circle(580, 477, 12, IV)
    c.text((618, 502), "Station", mg.SEMI, 26, F, "lm")
    for (x, y), kind, label in (((290, 260), "clinic", "Clinic"), ((270, 480), "school", "School"),
                                ((560, 250), "cart", "Groceries")):
        pin(c, x, y, kind, F, IV)
        c.text((x, y + 54), label, mg.REG, 24, F, "mm")
    c.line([800, 470, 800, 600], TE, 8)  # a crane outside the circle: what's planned nearby
    c.line([750, 478, 900, 478], TE, 8)
    c.line([880, 478, 880, 530], TE, 3)
    c.rect([872, 530, 888, 546], TE)
    c.text((800, 630), "Planned nearby", mg.SEMI, 26, TE, "mm")
    return c


def diagram_costs():
    c = Canvas(956, 720, B)
    x0, x1 = 90, 420
    c.rect([x0, 400, x1, 650], F)
    c.text(((x0 + x1) / 2, 505), "The price", mg.SEMI, 38, IV, "mm")
    c.text(((x0 + x1) / 2, 552), "10% down + your loan", mg.REG, 24, MUTED_D, "mm")
    layers = [(TE, "Legal fees", "SPA and loan agreement"), (OR, "Stamp duty", "Transfer and loan agreement"),
              (PE, "Valuation", "Mostly for subsale loans"), (IV, "Moving in", "Deposits, furniture, renovation"),
              ("#C9C1B1", "Monthly fees", "Maintenance + sinking fund")]
    for i, (fill, title, sub) in enumerate(layers):
        y0 = 340 - i * 62
        c.rect([x0, y0, x1, y0 + 54], fill)
        c.line([x1 + 6, y0 + 27, x1 + 34, y0 + 27], MUTED_L, 2)
        c.text((x1 + 46, y0 + 12), title, mg.SEMI, 26, F, "lm")
        c.text((x1 + 46, y0 + 41), sub, mg.REG, 21, MUTED_L, "lm")
    c.text((x1 + 46, 525), "On top of the price", mg.ITAL, 30, TE, "lm")
    c.text((x1 + 46, 565), "Not to scale", mg.REG, 22, MUTED_L, "lm")
    return c


def diagram_dsr():
    c = Canvas(956, 720, B)
    c.text((478, 96), "YOUR NET MONTHLY INCOME", mg.MED, 22, TE, "mm")
    segs = [(70, 330, OR, F, F, "Existing debts", "car, PTPTN, cards"),
            (330, 590, TE, IV, IV, "New home loan", "its instalment"),
            (590, 886, F, IV, MUTED_D, "Left for living", "everything else")]
    for a, b, fill, ink, sub_ink, title, sub in segs:
        c.rect([a, 140, b, 300], fill)
        c.text(((a + b) / 2, 205), title, mg.SEMI, 28, ink, "mm")
        c.text(((a + b) / 2, 245), sub, mg.REG, 22, sub_ink, "mm")
    c.line([70, 330, 70, 352, 590, 352, 590, 330], F, 4)
    c.line([330, 352, 330, 380], F, 4)
    c.text((330, 430), "Your DSR", mg.SEMI, 48, TE, "mm")
    c.text((330, 482), "is this share of your income", mg.REG, 26, F, "mm")
    c.rect([168, 566, 788, 636], F, r=35)
    c.text((478, 601), "A lower share means better odds", mg.SEMI, 28, IV, "mm")
    return c


def diagram_psf():
    c = Canvas(956, 720, B)
    for (x0, x1), fill, ink, name, rows, hi in (((90, 350), F, IV, "Unit A", ("1.0×", "1.0×", "1.0×"), F),
                                                ((470, 834), OR, F, "Unit B", ("1.2×", "1.4×", "0.86×"), TE)):
        c.rect([x0, 110, x1, 410], fill)
        c.line([x0 + (x1 - x0) * .6, 110, x0 + (x1 - x0) * .6, 250], ink, 4)
        c.line([x0, 250, x0 + (x1 - x0) * .35, 250], ink, 4)
        c.text(((x0 + x1) / 2, 340), name, mg.SEMI, 36, ink, "mm")
        cx = (x0 + x1) / 2
        for i, (label, v) in enumerate(zip(("Price", "Size", "Per sqft"), rows)):
            last = i == 2
            c.text((cx, 450 + i * 42), f"{label} {v}", mg.SEMI if last else mg.REG, 30 if last else 28,
                   hi if last else F, "mm")
    c.rect([168, 586, 788, 650], F, r=32)
    c.text((478, 618), "B costs more, yet 14% less per sqft", mg.SEMI, 28, IV, "mm")
    return c


def diagram_yield():
    c = Canvas(956, 720, B)
    for i in range(12):
        c.rect([60 + i * 30, 150, 82 + i * 30, 240], OR, r=3)
    c.text((236, 282), "12 months of rent", mg.REG, 24, F, "mm")
    c.text((474, 196), "÷", mg.SEMI, 72, F, "mm")
    house(c, 600, 205, 120, F, B)
    c.text((600, 282), "the price", mg.REG, 24, F, "mm")
    c.text((800, 200), "× 100", mg.SEMI, 52, F, "mm")
    c.text((478, 368), "= gross yield %", mg.SEMI, 44, TE, "mm")
    c.dashed(60, 428, 896, 428, "#C9C1B1", 3)
    c.text((478, 474), "EXAMPLE", mg.MED, 22, TE, "mm")
    c.rect([70, 510, 350, 620], F, r=18)
    c.text((210, 548), "0.5%", mg.SEMI, 44, PE, "mm")
    c.text((210, 594), "of the price, monthly", mg.REG, 22, IV, "mm")
    c.text((478, 565), "× 12", mg.SEMI, 44, F, "mm")
    c.rect([606, 510, 886, 620], OR, r=18)
    c.text((746, 548), "6%", mg.SEMI, 54, F, "mm")
    c.text((746, 594), "gross yield a year", mg.REG, 22, F, "mm")
    return c


def diagram_offplan():
    c = Canvas(956, 720, B)
    c.text((60, 82), "OFF-PLAN", mg.MED, 22, TE, "lm")
    c.text((60, 122), "Loan released stage by stage", mg.SEMI, 30, F, "lm")
    for i, h in enumerate((30, 55, 85, 115, 150, 190)):
        x = 60 + i * 139
        c.rect([x + 4, 330 - h, x + 135, 330], OR)
    c.text((60, 366), "Interest only on what's been released", mg.REG, 24, MUTED_L, "lm")
    c.text((896, 366), "Keys", mg.SEMI, 26, TE, "rm")
    c.text((60, 432), "COMPLETED", mg.MED, 22, TE, "lm")
    c.text((60, 472), "Full loan released at once", mg.SEMI, 30, F, "lm")
    c.rect([64, 510, 896, 630], F)
    c.text((480, 570), "Full instalments from the first month", mg.SEMI, 28, IV, "mm")
    return c


ART = {"airbnb-check": (cover_airbnb, diagram_airbnb), "location-checks": (cover_location, diagram_location),
       "hidden-costs": (cover_costs, diagram_costs), "dsr": (cover_dsr, diagram_dsr),
       "price-per-sqft": (cover_psf, diagram_psf), "rental-yield": (cover_yield, diagram_yield),
       "offplan-vs-completed": (cover_offplan, diagram_offplan)}


# ---------------------------------------------------------------- checks + output
def cut_off(slides: list[dict]) -> list[str]:
    """Text magazine.py would silently truncate: list/checklist rows show one line, takeaways two."""
    d = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    fits = lambda s, f, w, n=1: len(editorial.wrap(d, s, f, w)) <= n  # noqa: E731
    bad = []
    for s in slides:
        for it in s.get("items", []):
            if s["layout"] == "list":
                bad += [x for x, f in ((it["title"], mg.font(mg.SEMI, 32)), (it["line"], mg.font(mg.REG, 26)))
                        if not fits(x, f, mg.INNER - 130)]
            elif not fits(it, mg.font(mg.REG, 30), mg.INNER - 60):
                bad.append(it)
        if s.get("takeaway") and not fits(s["takeaway"], mg.font(mg.REG, 26), mg.INNER - 230, 2):
            bad.append(s["takeaway"])
    return bad


def tiktok_jpgs(name: str, slides: list[Path]) -> list[Path]:
    """TikTok photo carousels go out as 9:16 JPEGs, letterboxed on the brand ground colour."""
    out = []
    for i, png in enumerate(slides, 1):
        canvas = Image.new("RGB", (1080, 1920), "#0E1A16")
        canvas.paste(Image.open(png).convert("RGB"), (0, (1920 - 1350) // 2))
        p = common.POSTERS_DIR / f"senang-homes-tiktok-{name}-{i}.jpg"
        canvas.save(p, quality=92)
        out.append(p)
    return out


if __name__ == "__main__":
    spec = yaml.safe_load((CAMPS / "tip-carousels.yaml").read_text(encoding="utf-8"))
    for key in sys.argv[1:] or spec["topics"]:
        topic, name = spec["topics"][key], f"tip-{key}"
        bad = cut_off(topic["slides"])
        assert not bad, f"{key}: would be cut off: {bad}"
        mi.OUT = CAMPS / name  # Canvas.save writes here
        cover, diagram = ART[key]
        cover().save("cover.png")
        diagram().save("diagram.png")
        slides = mg.render_carousel(topic["slides"], series=spec["series"], location=spec["location"],
                                    out_prefix=common.POSTERS_DIR / f"senang-homes-{name}", photo_dir=mi.OUT)
        tiktok_jpgs(name, slides)
        for platform, text in topic["captions"].items():
            (common.POSTERS_DIR / f"senang-homes-{name}-{platform}.txt").write_text(text.strip() + "\n", encoding="utf-8")
        print(f"{key}: {len(slides)} slides")
