#!/usr/bin/env python3
"""Wide branding cover poster for Senang Homes on Threads (1200x630 link-preview & 1920x1080 16:9).

Matches the Senang Homes house style (forest green #142E2B, warm ivory #F3F0E7, peach italic
#FFAA78, antique gold #B28B53, and coral-orange #F87947 accent) using the official logo pack
and bundled Outfit + Gelasio fonts. Renders at 2x supersampling for crisp edges.

    python threads_cover.py --all
    python threads_cover.py --size 1200x630 --out posters/senang-homes-threads-cover-1200x630.png
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

import editorial

HERE = Path(__file__).resolve().parent
FONTS = editorial.FONTS
SEMI = FONTS / "Outfit-SemiBold.ttf"
MED = FONTS / "Outfit-Medium.ttf"
REG = FONTS / "Outfit-Regular.ttf"
ITAL = FONTS / "Gelasio-MediumItalic.ttf"

DEFAULT_PHOTO = HERE.parent / "profiles" / "senang-homes" / "photos" / "aetas-seputeh.jpg"

FOREST = "#142E2B"
FOREST_DEEP = (6, 16, 14, 130)
IVORY = "#F3F0E7"
PEACH = "#FFAA78"
GOLD = "#B28B53"
GOLD_LIGHT = "#DFBE89"
SAGE = "#C2CDC7"
MUTED = "#8FA39B"
ORANGE = "#F87947"

PRESETS = {
    "1200x630": (1200, 630),
    "16x9": (1920, 1080),
}


def _arch_mask(w: int, h: int) -> Image.Image:
    """Architectural arch mask: semicircular crown + straight vertical walls."""
    mask = Image.new("L", (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([0, 0, w, w], fill=255)
    md.rectangle([0, w // 2, w, h], fill=255)
    return mask


def _draw_seamless_arch_border(
    img: Image.Image,
    box: tuple[int, int, int, int],
    color: str,
    thickness: int,
) -> None:
    """Draws a uniform-width architectural arch outline via outer-minus-inner masks."""
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    outer = _arch_mask(w, h)
    inner = _arch_mask(w - 2 * thickness, h - 2 * thickness)
    inner_padded = Image.new("L", (w, h), 0)
    inner_padded.paste(inner, (thickness, thickness))

    ring = ImageChops.subtract(outer, inner_padded)
    solid = Image.new("RGBA", (w, h), color)
    img.paste(solid, (x0, y0), ring)


def _split_lines(
    draw: ImageDraw.ImageDraw,
    text: str,
    font,
    max_w: int,
) -> list[str]:
    """Splits on explicit newlines first, then wraps each paragraph cleanly."""
    lines: list[str] = []
    for part in text.split("\n"):
        lines.extend(editorial.wrap(draw, part, font, max_w))
    return lines


def _fit_headline(
    draw: ImageDraw.ImageDraw,
    head: str,
    ital: str,
    max_w: int,
    hi: int,
    lo: int,
    max_lines: int = 3,
) -> tuple[list[str], list[str], int]:
    """Finds the largest headline font size in [lo, hi] that fits within max_lines."""
    for size in range(hi, lo - 1, -2):
        a = _split_lines(draw, head, editorial.font(SEMI, size), max_w) if head else []
        b = _split_lines(draw, ital, editorial.font(ITAL, int(size * 0.96)), max_w) if ital else []
        if len(a) + len(b) <= max_lines:
            return a, b, size
    f_a = editorial.font(SEMI, lo)
    f_b = editorial.font(ITAL, int(lo * 0.96))
    return _split_lines(draw, head, f_a, max_w), _split_lines(draw, ital, f_b, max_w), lo


def make_threads_cover(
    out_path: Path,
    *,
    width: int = 1200,
    height: int = 630,
    photo_path: Path = DEFAULT_PHOTO,
    eyebrow: str = "THREADS · KUALA LUMPUR PROPERTY",
    headline: str = "Real KL homes,",
    italic: str = "no surprises\nafter you sign.",
    subcopy: str = "Nett prices, loan & yield math,\nand 360° home tours before you view.",
    badge: str = "NUMBERS FIRST",
    domain: str = "senanghomes.com",
    footer_tag: str = "CLEAR FACTS · REAL HOMES",
    centering: tuple[float, float] = (0.42, 0.44),
) -> Path:
    """Render a wide Senang Homes branding cover poster at 2x supersampling."""
    ss = 2
    w, h = width * ss, height * ss
    s = w / 2400.0  # normalized to 1200px design grid at 2x

    img = Image.new("RGBA", (w, h), FOREST)
    d = ImageDraw.Draw(img)

    mx = round(128 * s)
    my = round(108 * s * (height / (width * 0.525)))

    # Right architectural arch frame geometry.
    arch_w = round(896 * s)
    arch_x1 = w - mx
    arch_x0 = arch_x1 - arch_w
    arch_y0 = my + round(10 * s)
    arch_y1 = h - my
    arch_h = arch_y1 - arch_y0

    # Left editorial column geometry (generous gutter before the arch).
    col_x0 = mx
    col_x1 = arch_x0 - round(136 * s)
    col_w = col_x1 - col_x0

    # 1. Official horizontal reverse logo (trimmed to exact artwork bounds).
    mark = editorial.logo("horizontal", dark=True, height=round(88 * s))
    img.paste(mark, (col_x0, my), mark)

    # 2. Footer strip with subtle antique gold hairline rule and optically aligned baselines.
    footer_base_y = h - my - round(6 * s)
    rule_y = footer_base_y - round(62 * s)
    d.line([(col_x0, rule_y), (col_x1, rule_y)], fill=GOLD, width=max(2, round(2 * s)))

    domain_f = editorial.font(SEMI, round(38 * s))
    d.text((col_x0, footer_base_y), domain, font=domain_f, fill=GOLD_LIGHT, anchor="ls")

    ft_f = editorial.font(MED, round(24 * s))
    ft_w = editorial.spaced_width(d, footer_tag, ft_f, 0.14)
    # Measure cap-baseline offset so tracked uppercase aligns with `senanghomes.com`.
    ft_ascent = ft_f.getmetrics()[0]
    editorial.spaced(d, (col_x1 - ft_w, footer_base_y - ft_ascent), footer_tag, ft_f, MUTED, 0.14)

    # 3. Hero text block vertically balanced between logo and footer rule.
    band_top = my + mark.height + round(44 * s)
    band_bot = rule_y - round(32 * s)

    eye_f = editorial.font(MED, round(27 * s))
    a_lines, b_lines, h_size = _fit_headline(
        d, headline, italic, col_w, hi=round(118 * s), lo=round(76 * s), max_lines=3
    )
    h_font = editorial.font(SEMI, h_size)
    i_font = editorial.font(ITAL, int(h_size * 0.96))
    sub_f = editorial.font(REG, round(39 * s))
    sub_lines = _split_lines(d, subcopy, sub_f, col_w)

    lh_a = int(h_size * 1.12)
    lh_b = int(h_size * 1.08)
    lh_sub = round(54 * s)
    eye_gap = round(34 * s)
    sub_gap = round(38 * s)

    block_h = (
        eye_f.size
        + eye_gap
        + len(a_lines) * lh_a
        + len(b_lines) * lh_b
        + (sub_gap + len(sub_lines) * lh_sub if sub_lines else 0)
    )
    y = band_top + max(0, (band_bot - band_top - block_h) // 2) - round(6 * s)

    editorial.spaced(d, (col_x0, y), eyebrow.upper(), eye_f, PEACH, 0.16)
    y += eye_f.size + eye_gap

    for line in a_lines:
        d.text((col_x0, y), line, font=h_font, fill=IVORY)
        y += lh_a
    for line in b_lines:
        d.text((col_x0, y), line, font=i_font, fill=PEACH)
        y += lh_b

    if sub_lines:
        y += sub_gap
        for line in sub_lines:
            d.text((col_x0, y), line, font=sub_f, fill=SAGE)
            y += lh_sub

    # 4. Arch photo showcase + soft ambient shadow + seamless concentric antique gold frame.
    shadow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow_layer)
    sh_dy = round(14 * s)
    sd.ellipse([arch_x0, arch_y0 + sh_dy, arch_x1, arch_y0 + arch_w + sh_dy], fill=FOREST_DEEP)
    sd.rectangle([arch_x0, arch_y0 + arch_w // 2 + sh_dy, arch_x1, arch_y1 + sh_dy], fill=FOREST_DEEP)
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(round(22 * s)))
    img = Image.alpha_composite(img, shadow_layer)

    photo = editorial.load_photo(str(photo_path))
    if photo is not None:
        fitted = ImageOps.fit(photo, (arch_w, arch_h), Image.LANCZOS, centering=centering).convert("RGBA")
        vig = Image.new("RGBA", (arch_w, arch_h), (0, 0, 0, 0))
        vd = ImageDraw.Draw(vig)
        fade_h = round(130 * s)
        for row in range(fade_h):
            alpha = int(85 * (row / fade_h))
            vd.line([(0, arch_h - fade_h + row), (arch_w, arch_h - fade_h + row)], fill=(20, 46, 43, alpha))
        fitted = Image.alpha_composite(fitted, vig)
        img.paste(fitted, (arch_x0, arch_y0), _arch_mask(arch_w, arch_h))

    pad = round(18 * s)
    _draw_seamless_arch_border(
        img,
        (arch_x0 - pad, arch_y0 - pad, arch_x1 + pad, arch_y1 + pad),
        GOLD,
        thickness=max(2, round(3 * s)),
    )
    d = ImageDraw.Draw(img)

    # 5. Signature coral-orange architectural tag anchoring the lower-left corner of the arch.
    if badge:
        bf = editorial.font(SEMI, round(27 * s))
        bw = editorial.spaced_width(d, badge.upper(), bf, 0.14)
        px_pad = round(38 * s)
        tag_w = round(bw + 2 * px_pad)
        tag_h = round(68 * s)
        tag_x0 = arch_x0 - round(38 * s)
        tag_y1 = arch_y1 - round(42 * s)
        tag_y0 = tag_y1 - tag_h
        d.rectangle([tag_x0, tag_y0, tag_x0 + tag_w, tag_y1], fill=ORANGE)
        editorial.spaced(
            d,
            (tag_x0 + px_pad, tag_y0 + (tag_h - bf.size) // 2 - round(3 * s)),
            badge.upper(),
            bf,
            FOREST,
            0.14,
        )

    final = img.convert("RGB").resize((width, height), Image.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(out_path, "PNG", optimize=True)
    return out_path


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--size", choices=sorted(PRESETS), default="1200x630")
    ap.add_argument("--all", action="store_true", help="Render both 1200x630 and 16x9 (1920x1080) variants.")
    ap.add_argument("--photo", type=Path, default=DEFAULT_PHOTO)
    ap.add_argument("--eyebrow", default="THREADS · KUALA LUMPUR PROPERTY")
    ap.add_argument("--headline", default="Real KL homes,")
    ap.add_argument("--italic", default="no surprises\nafter you sign.")
    ap.add_argument("--subcopy", default="Nett prices, loan & yield math,\nand 360° home tours before you view.")
    ap.add_argument("--badge", default="NUMBERS FIRST")
    ap.add_argument("--domain", default="senanghomes.com")
    ap.add_argument("--footer-tag", default="CLEAR FACTS · REAL HOMES")
    ap.add_argument("--out", type=Path, default=None)
    args = ap.parse_args()

    targets = list(PRESETS) if args.all else [args.size]
    for key in targets:
        w, h = PRESETS[key]
        out = args.out if (args.out and not args.all) else HERE / "posters" / f"senang-homes-threads-cover-{key}.png"
        print(
            make_threads_cover(
                out,
                width=w,
                height=h,
                photo_path=args.photo,
                eyebrow=args.eyebrow,
                headline=args.headline,
                italic=args.italic,
                subcopy=args.subcopy,
                badge=args.badge,
                domain=args.domain,
                footer_tag=args.footer_tag,
            )
        )


if __name__ == "__main__":
    main()
