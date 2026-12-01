#!/usr/bin/env python3
"""Writes the "Rental yield in one line" reel (format: profiles/senang-homes/formats/animated-explainer.yaml).

    python tools/align.py && python tools/build.py      (align.py needs the kokoro venv python)

One object for the whole film: a yield calculator on an ivory sheet. Price and monthly-rent chips sit under
the formula; a year's rent is 12 month tiles; the readout runs "RM24,000 ÷ RM500,000 × 100" into
"YIELD ??%" (frame 0 = the thumbnail question). The tiles clear and drop back one per month as the voice
builds the year (the sum counts up RM2,000 a tile), the yield counts to 4.8% gross, three tiles turn into
costs (RM6,000 = three months' rent) for 3.6% net, and one tile empties for 3.2%. Built from the DSR reel
(videos/dsr-explained); times are absolute seconds from assets/vo/*.words.json + LINES.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMP = ROOT / "compositions"
W, H, FILM = 1080, 1920, 58.4
LINES = {"vo01": 0.30, "vo02": 6.50, "vo03": 12.60, "vo04": 19.95, "vo05": 26.80,
         "vo06": 33.00, "vo07": 38.40, "vo08": 44.20, "vo09": 51.30}
CLOSE = 50.6    # sheet leaves, end card starts

FOREST, IVORY, PEACH, TERRA, ORANGE, BEIGE, MUTED = (
    "#142E2B", "#F3F0E7", "#FFAA78", "#9A3418", "#F87947", "#E5DED0", "#5B6B66")
ORANGE_TEXT = "#B5531C"
LABEL = "Investment property"

FONTS = """
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-Regular.ttf"); font-weight: 400; }
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-Medium.ttf"); font-weight: 500; }
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-SemiBold.ttf"); font-weight: 600; }
@font-face { font-family: "Gelasio"; src: url("assets/fonts/Gelasio-MediumItalic.ttf"); font-weight: 500; font-style: italic; }
@font-face { font-family: "Caveat"; src: url("assets/fonts/Caveat.ttf"); font-weight: 400 700; }
"""

JS_HELPERS = """
    const tl = gsap.timeline({ paused: true });
    const words = (sel, t, gap = 0.07) => tl.fromTo(sel + " .hw", { opacity: 0, filter: "blur(10px)" },
      { opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power2.out", stagger: gap }, t);
    const sweep = (sel, t, d = 0.45) => tl.fromTo(sel, { scaleX: 0 }, { scaleX: 1, duration: d, ease: "power2.inOut", transformOrigin: "0% 50%" }, t);
    const pop = (sel, t, s = 0.08) => tl.fromTo(sel, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)", stagger: s }, t);
    const reveal = (sel, t, d = 0.6) => tl.fromTo(sel, { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% 0% -10% 0)", duration: d, ease: "power2.inOut" }, t);
    const noteIn = (sel, t) => tl.fromTo(sel, { y: -760, rotation: 16 }, { y: 0, rotation: 0, duration: 0.55, ease: "back.out(1.3)" }, t);
    const noteOut = (sel, t) => tl.to(sel, { x: 700, rotation: 25, duration: 0.4, ease: "power3.in" }, t);
    const pulse = (sel, t, s = 1.08) => tl.to(sel, { keyframes: [{ scale: s, duration: 0.14, ease: "power2.out" }, { scale: 1, duration: 0.3, ease: "power2.inOut" }] }, t);
"""

CSS = FONTS + f"""
.ground {{ position: absolute; inset: 0; background: {FOREST}; }}
.hw {{ display: inline-block; }}
"""


def sp(text: str) -> str:
    return " ".join(f'<span class="hw">{w}</span>' for w in text.split())


def money(n: int) -> str:
    return f"{n:,}"


# ---------------------------------------------------------------- the yield calculator (0 -> CLOSE + 0.6)
# sheet: x 120..960, y 480..1150 (840 x 670); coordinates below are sheet-local.
MONTHS = "JFMAMJJASOND"
TILE_X0, TILE_STEP = 40, 64          # 12 tiles x 56 px + 11 gaps x 8 px = 760 px (x 40..800)
COST_TILES = (9, 10, 11)             # RM6,000 of costs = three months of RM2,000 rent
EMPTY_TILE = 0
DROP0, DROP_GAP = 17.89, 0.07        # "That's RM24,000 a year": the year rebuilds tile by tile


def tiles() -> str:
    return "".join(f'<div class="t" id="t{i}" style="left:{TILE_X0 + i * TILE_STEP}px"><div class="c"></div>'
                   f'<div class="e"></div><span>{m}</span></div>' for i, m in enumerate(MONTHS))


def tile_js() -> str:
    out = []
    for i in range(12):
        t = DROP0 + i * DROP_GAP
        out.append(f'drop("#t{i}", {t:.2f}); tl.set("#rn", {{ textContent: "{money(2000 * (i + 1))}" }}, {t + 0.2:.2f});')
    return "\n    ".join(out)


sel = lambda idx, part: ", ".join(f"#t{i} {part}" for i in idx)

CALC = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    {CSS}
    .sheet-wrap {{ position: absolute; left: 120px; top: 480px; width: 840px; height: 670px; }}
    .sheet {{ position: absolute; inset: 0; background: {IVORY}; color: {FOREST}; box-shadow: 0 24px 48px rgba(0,0,0,.35); }}
    .hdr {{ position: absolute; left: 0; right: 0; top: 24px; text-align: center; font: 600 28px Outfit; letter-spacing: .14em; }}
    .rule {{ position: absolute; left: 40px; right: 40px; height: 0; border-top: 3px dotted #B9B2A3; }}
    .formula {{ position: absolute; left: 0; right: 0; top: 92px; text-align: center; font: 600 40px Outfit; white-space: nowrap; }}
    .formula .f {{ display: inline-block; opacity: .18; margin: 0 7px; }}
    .formula .op {{ color: {ORANGE_TEXT}; }}
    .chip {{ position: absolute; top: 162px; width: 360px; height: 100px; background: {PEACH}; color: {FOREST};
             border-radius: 3px; text-align: center; padding-top: 10px; }}
    .chip .l {{ font: 600 28px Outfit; letter-spacing: .12em; }}
    .chip .v {{ position: relative; display: inline-block; font: 600 46px Outfit; }}
    .hl {{ position: absolute; left: -10px; right: -10px; top: 6px; bottom: 0; background: #FFD84D; opacity: .55; mix-blend-mode: multiply; }}
    .t {{ position: absolute; top: 290px; width: 56px; height: 96px; background: {FOREST}; border-radius: 4px; overflow: hidden; }}
    .t .c {{ position: absolute; inset: 0; background: {ORANGE}; opacity: 0; }}
    .t .e {{ position: absolute; inset: 0; background: {IVORY}; border: 3px dashed {FOREST}; border-radius: 4px; opacity: 0; }}
    .t span {{ position: absolute; left: 0; right: 0; top: 30px; text-align: center; font: 600 30px Outfit; color: {IVORY}; }}
    .cb {{ position: absolute; left: {TILE_X0 + COST_TILES[0] * TILE_STEP}px; top: 394px; width: {3 * TILE_STEP - 8}px; height: 6px; background: {ORANGE}; }}
    .cl {{ position: absolute; right: 40px; top: 406px; font: 600 28px Outfit; letter-spacing: .08em; color: {ORANGE_TEXT}; opacity: 0; }}
    .el {{ position: absolute; left: 40px; top: 406px; font: 600 28px Outfit; letter-spacing: .08em; color: {MUTED}; opacity: 0; }}
    .ro1 {{ position: absolute; left: 40px; right: 40px; top: 456px; text-align: center; font: 600 34px Outfit; color: {MUTED}; }}
    .ro1 b {{ color: {FOREST}; font-weight: 600; }}
    .ro2 {{ position: absolute; left: 40px; right: 40px; top: 508px; text-align: center; font: 600 60px/1 Outfit; }}
    .ro2 .k {{ position: relative; display: inline-block; }}
    .ro2 .num {{ display: inline-block; min-width: 96px; text-align: right; color: {ORANGE_TEXT}; }}
    .ul {{ position: absolute; left: 0; right: 0; bottom: -8px; height: 6px; background: {ORANGE}; }}
    .kind {{ position: absolute; left: 40px; top: 516px; padding: 0 14px; height: 42px; line-height: 40px; border-radius: 21px;
             background: {ORANGE}; color: {FOREST}; font: 600 28px Outfit; letter-spacing: .06em; opacity: 0; }}
    .tick {{ position: absolute; left: 720px; top: 506px; width: 60px; height: 60px; border-radius: 30px; background: {ORANGE};
             color: {FOREST}; font: 600 38px/60px Outfit; text-align: center; opacity: 0; }}
    .nl {{ position: absolute; left: 40px; right: 40px; top: 604px; text-align: center; font: 500 30px Outfit; color: {FOREST};
           clip-path: inset(-10% 100% -10% 0); }}
    .note-wrap {{ position: absolute; left: 640px; width: 340px; }}
    .note {{ position: absolute; inset: 0; background: {PEACH}; transform: rotate(4deg); padding: 14px 20px;
            box-shadow: 0 10px 18px rgba(0,0,0,.25); font: 600 38px/1.0 Caveat; color: {FOREST}; }}
    .note .ln {{ display: block; position: relative; width: fit-content; }}
    .note .sul {{ position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: {TERRA}; border-radius: 2px; }}
  </style>
  <div id="root" data-composition-id="calc" data-width="{W}" data-height="{H}">
    <div class="ground"></div>
    <div class="sheet-wrap" id="s-paper"><div class="sheet">
      <div class="hdr">RENTAL YIELD · ILLUSTRATION</div>
      <div class="rule" style="top:74px"></div>
      <div class="formula"><span class="f" id="f1">Year's rent</span><span class="f op" id="f2">÷</span><span class="f" id="f3">price</span><span class="f" id="f4"><span class="op">×</span> 100</span><span class="f op" id="f5">=</span><span class="f" id="f6">yield</span></div>
      <div class="chip" id="cp" style="left:40px"><div class="l">PRICE</div><div class="v">RM500,000<span class="hl" id="hp"></span></div></div>
      <div class="chip" id="cr" style="left:440px"><div class="l">MONTHLY RENT</div><div class="v">RM2,000<span class="hl" id="hr"></span></div></div>
      {tiles()}
      <div class="cb" id="cb"></div><div class="cl" id="cl">COSTS</div><div class="el" id="el">EMPTY</div>
      <div class="ro1" id="ro1"><b>RM<span id="rn">24,000</span></b> ÷ <b>RM500,000</b> × 100</div>
      <div class="kind" id="kind">GROSS</div>
      <div class="ro2" id="ro2"><span class="k">YIELD <span class="num" id="pn">??</span>%<span class="ul" id="ro-ul"></span></span></div>
      <div class="tick" id="tick">✓</div>
      <div class="nl" id="nl">Net: (rent − costs) ÷ price × 100</div>
    </div></div>
    <div class="clip" id="n1c" data-start="26.80" data-duration="6.40" data-track-index="0"><div class="note-wrap" id="n1" style="top:236px;height:262px" data-layout-allow-occlusion><div class="note">
      <span class="ln">Owners pay:</span><span class="ln" id="n1-a">maintenance</span><span class="ln" id="n1-b">+ sinking fund</span><span class="ln" id="n1-c">assessment</span><span class="ln" id="n1-d">+ quit rent</span><span class="ln" id="n1-e">repairs</span></div></div></div>
    <div class="clip" id="n2c" data-start="44.20" data-duration="6.30" data-track-index="0"><div class="note-wrap" id="n2" style="top:250px;height:224px" data-layout-allow-occlusion><div class="note" style="font-size:42px">
      <span class="ln">Compare by</span><span class="ln" id="n2-b">net yield<span class="sul" id="n2-ul"></span></span><span class="ln" id="n2-c">real rents,</span><span class="ln" id="n2-d">not asking</span></div></div></div>
  </div>
  <script>
    {JS_HELPERS}
    const pv = {{ v: 0 }};
    const pn = document.getElementById("pn");
    const pct = (from, to, t, d) => tl.fromTo(pv, {{ v: from }}, {{ v: to, duration: d, ease: "power2.out", immediateRender: false,
      onUpdate: () => {{ pn.textContent = pv.v === 0 ? "??" : pv.v.toFixed(1); }} }}, t);
    const drop = (s, t) => tl.fromTo(s, {{ y: -70, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.4, ease: "back.out(1.2)", immediateRender: false }}, t);
    const lit = (s, t) => tl.to(s, {{ opacity: 1, duration: 0.25 }}, t);

    // hook (frame 0 = thumbnail: full year of tiles, "YIELD ??%")
    pulse("#cr", 0.32, 1.06);                                      // "RM2,000 a month"
    pop("#tick", 1.79); tl.to("#tick", {{ opacity: 0, duration: 0.2 }}, 2.6);   // "sounds good"
    pulse("#cp", 3.41, 1.05);                                      // "the home"
    pulse("#ro2", 3.91, 1.1);                                      // "really earning you?"
    sweep("#ro-ul", 5.29, 0.4);                                    // "One line tells you"
    // formula
    lit("#f6, #f5", 6.54);                                         // "Rental yield"
    lit("#f1", 8.15); tl.to(".t", {{ keyframes: [{{ y: -10, duration: 0.12 }}, {{ y: 0, duration: 0.2 }}], stagger: 0.03 }}, 8.15);  // "a year's rent"
    lit("#f2", 8.79); pop("#f2", 8.79);                            // "divide"
    lit("#f3", 9.62); pulse("#cp", 9.62, 1.05);                    // "the price you paid"
    lit("#f4", 10.86); pop("#f4", 10.86);                          // "times one hundred"
    // illustration: the year clears, then rebuilds one month at a time
    tl.to(".t", {{ y: -70, opacity: 0, duration: 0.35, ease: "power2.in", stagger: {{ each: 0.04, from: "end" }} }}, 12.62);
    tl.set("#rn", {{ textContent: "0" }}, 12.9);
    sweep("#hp", 13.98, 0.5);                                      // "a RM500,000 condo"
    sweep("#hr", 16.11, 0.5);                                      // "rented at RM2,000 a month"
    {tile_js()}
    pulse("#ro1", 19.01, 1.06);                                    // "a year"
    // gross
    pulse("#ro1", 19.98, 1.06);                                    // "RM24,000"
    pulse("#cp", 21.66, 1.05);                                     // "divided by RM500,000"
    pct(0, 4.8, 23.27, 0.9); pulse("#ro2", 23.27, 1.08);           // "4.8%"
    pop("#kind", 25.41);                                           // "That's the gross yield"
    // costs: the note lists what owners pay
    noteIn("#n1", 26.84);                                          // "But owners pay costs too"
    reveal("#n1-a", 28.62, 0.45); reveal("#n1-b", 29.41, 0.5);     // "maintenance and sinking fund"
    reveal("#n1-c", 30.31, 0.45); reveal("#n1-d", 31.07, 0.45);    // "assessment and quit rent"
    reveal("#n1-e", 31.88, 0.4);                                   // "and repairs"
    noteOut("#n1", 32.75);
    // net: RM6,000 of costs = three months' rent
    tl.to("{sel(COST_TILES, '.c')}", {{ opacity: 1, duration: 0.25, stagger: 0.12 }}, 33.29);   // "Here, RM6,000"
    tl.to("{sel(COST_TILES, 'span')}", {{ color: "{FOREST}", duration: 0.25, stagger: 0.12 }}, 33.29);
    sweep("#cb", 33.6, 0.45); pop("#cl", 34.17);                   // "a year"
    reveal("#nl", 34.78, 0.7);                                     // "Take it off"
    tl.set("#rn", {{ textContent: "18,000" }}, 35.19); pulse("#ro1", 35.19, 1.06);
    tl.set("#kind", {{ textContent: "NET" }}, 35.92); pulse("#kind", 35.92, 1.15);   // "the net yield"
    pct(4.8, 3.6, 36.56, 0.6); pulse("#ro2", 36.56, 1.08);         // "3.6%"
    // one empty month
    tl.to("#t{EMPTY_TILE} .e", {{ opacity: 1, duration: 0.3 }}, 38.79);   // "Leave it empty"
    tl.to("#t{EMPTY_TILE} span", {{ color: "{MUTED}", duration: 0.3 }}, 38.79);
    pop("#el", 39.28);                                             // "for one month"
    tl.set("#rn", {{ textContent: "16,000" }}, 40.63); pulse("#ro1", 40.63, 1.06);   // "you lose RM2,000 more"
    pct(3.6, 3.2, 42.16, 0.5); pulse("#ro2", 42.16, 1.08);         // "now 3.2%"
    // compare by net yield, on real rents
    noteIn("#n2", 44.22);                                          // "So compare homes"
    reveal("#n2-b", 45.39, 0.45); pulse("#kind", 45.39, 1.15);     // "by net yield"
    sweep("#n2-ul", 45.62, 0.45); pop("#tick", 45.62);
    reveal("#n2-c", 46.99, 0.5);                                   // "use the rent similar units really get"
    reveal("#n2-d", 48.92, 0.5);                                   // "not the asking rent"
    noteOut("#n2", 49.95);
    // close: the sheet drops away
    tl.to("#s-paper", {{ y: 2000, rotation: 9, duration: 0.45, ease: "power3.in" }}, {CLOSE});
    window.__timelines["calc"] = tl;
  </script>
</template>
"""

# ---------------------------------------------------------------- headlines (one clip per beat)
HEADS = [  # (start, end, line a, line b) — short where a note sits on the right
    (0.0, 6.5, "RM2,000 rent?", "what it earns"),
    (6.5, 12.6, "Rental yield", "in one line"),
    (12.6, 19.95, "One condo", "one year of rent"),
    (19.95, 26.8, "Gross yield", "before costs"),
    (26.8, 33.0, "Owners pay", "costs too"),
    (33.0, 38.4, "Net yield", "after costs"),
    (38.4, 44.2, "One month empty", "and it drops"),
    (44.2, CLOSE, "Compare", "by net yield"),
]


def heads_file() -> str:
    groups, js = [], []
    for i, (s, e, a, b) in enumerate(HEADS):
        groups.append(f'<div class="hg clip" id="h{i}" data-start="{s}" data-duration="{e - s:.2f}" data-track-index="0">'
                      f'<div class="label">{LABEL}</div><div class="a">{sp(a)}</div><div class="b">{sp(b)}</div></div>')
        if i:  # frame 0 is the thumbnail: the first headline is already on screen
            js.append(f'words("#h{i}", {s + 0.05:.2f});')
    return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .hw {{ display: inline-block; }}
    .hg {{ position: absolute; left: 75px; top: 205px; width: 930px; }}
    .label {{ font: 500 28px Outfit; letter-spacing: .16em; color: {PEACH}; text-transform: uppercase; }}
    .a {{ margin-top: 12px; font: 600 84px/1 Outfit; letter-spacing: -0.01em; color: {IVORY}; }}
    .b {{ font: italic 500 72px/1.15 Gelasio; color: {PEACH}; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="heads" data-width="{W}" data-height="{H}">
    {''.join(groups)}
  </div>
  <script>
    {JS_HELPERS}
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["heads"] = tl;
  </script>
</template>
"""


# ---------------------------------------------------------------- end card (CLOSE -> FILM, local time)
def close_file() -> str:
    t = lambda abs_t: f"{abs_t - CLOSE:.2f}"
    return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; }}
    {CSS}
    .label {{ position: absolute; left: 75px; top: 205px; font: 500 28px Outfit; letter-spacing: .16em; color: {PEACH}; text-transform: uppercase; }}
    .head {{ position: absolute; left: 75px; top: 257px; width: 930px; }}
    .a {{ font: 600 84px/1 Outfit; letter-spacing: -0.01em; color: {IVORY}; }}
    .b {{ font: italic 500 72px/1.15 Gelasio; color: {PEACH}; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="close" data-width="{W}" data-height="{H}">
    <div class="label">{LABEL}</div>
    <div class="head" id="c-head"><div class="a">{sp("Know the net yield")}</div><div class="b">{sp("before you buy")}</div></div>
    <div id="c-list" style="position:absolute;left:75px;top:520px;font:500 40px/1.5 Outfit;color:{IVORY}">
      <div class="li">Year's rent ÷ price × 100</div><div class="li">Take off the yearly costs</div><div class="li">Allow for empty months</div><div class="li">Use real rents, not asking</div></div>
    <div id="c-cta" style="position:absolute;left:75px;top:860px;width:760px;height:130px;background:{ORANGE};display:flex;align-items:center;padding-left:40px;font:600 62px Outfit;color:{FOREST}"><span id="c-ctat" style="display:inline-block">Comment "YIELD"</span></div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:62px;top:1030px;width:500px;height:100px" alt="Senang Homes"/>
  </div>
  <script>
    {JS_HELPERS}
    words("#c-head", 0.3);
    tl.fromTo("#c-list .li", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out", stagger: 0.15 }}, 0.6);
    reveal("#c-cta", {t(51.32)}, 0.45);                            // "Comment"
    tl.fromTo("#c-ctat", {{ scale: 1 }}, {{ keyframes: [{{ scale: 1.1, duration: 0.12, ease: "power2.out" }}, {{ scale: 1, duration: 0.3, ease: "power2.inOut" }}] }}, {t(51.80)});  // "YIELD"
    tl.fromTo("#c-logo", {{ opacity: 0, x: -70 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }}, {t(53.2)});
    window.__timelines["close"] = tl;
  </script>
</template>
"""


# ---------------------------------------------------------------- captions
def caption_groups():
    groups = []
    for vid, s in LINES.items():
        words = json.loads((ROOT / f"assets/vo/{vid}.words.json").read_text())
        cur = []
        for i, w in enumerate(words):
            text = w["text"]
            cur.append((text, s + w["start"], s + w["end"]))
            nxt = words[i + 1] if i + 1 < len(words) else None
            pause = nxt is not None and nxt["start"] - w["end"] >= 0.15
            if text[-1] in ".?!:," and len(cur) >= 2 or len(cur) == 5 or pause or nxt is None:
                if len(cur) == 1 and groups and groups[-1][2][-1][2] > s:
                    prev = groups.pop(); cur = prev[2] + cur
                groups.append((cur[0][1], cur[-1][2], cur))
                cur = []
    return groups


def captions_file() -> str:
    groups = caption_groups()
    html, js = [], []
    for gi, (gs, ge, words) in enumerate(groups):
        end = max(ge + 0.15, gs + 0.6)
        if gi + 1 < len(groups):
            end = min(end, groups[gi + 1][0])
        spans = "".join(f'<span class="w" id="cw{gi}-{wi}">{t}</span> ' for wi, (t, _, _) in enumerate(words))
        html.append(f'<div class="g clip" id="cg{gi}" data-start="{gs:.2f}" data-duration="{end - gs:.2f}" data-track-index="0">{spans.strip()}</div>')
        for wi, (_, ws, _) in enumerate(words):
            js.append(f'tl.set("#cw{gi}-{wi}", {{ color: "{PEACH}" }}, {ws:.2f}); tl.set("#cw{gi}-{wi}", {{ color: "{IVORY}" }}, {min(end, words[wi + 1][1] if wi + 1 < len(words) else end):.2f});')
    return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .g {{ position: absolute; left: 90px; right: 90px; top: 1205px; text-align: center; font: 600 54px/1.15 Outfit; color: {IVORY}; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="{W}" data-height="{H}">
    {chr(10).join('    ' + h for h in html)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
"""


# ---------------------------------------------------------------- sound (no music bed: HeyGen catalog sign-in unavailable)
SFX = [  # (absolute start, file, volume, duration)
    (1.79, "pop", 0.22, 0.4), (8.79, "click-soft", 0.28, 0.36), (10.86, "pop", 0.22, 0.4),
    (12.62, "whoosh-short", 0.22, 0.57), (DROP0, "typing", 0.16, 0.85), (23.27, "impact-bass-1", 0.28, 1.2),
    (25.41, "pop", 0.22, 0.4), (26.84, "whoosh-short", 0.22, 0.57), (32.75, "whoosh-short", 0.18, 0.57),
    (33.29, "whoosh", 0.22, 0.57), (36.56, "typing", 0.14, 0.45), (38.79, "whoosh-short", 0.2, 0.57),
    (42.16, "impact-bass-2", 0.26, 1.2), (44.22, "whoosh-short", 0.22, 0.57), (45.62, "pop", 0.25, 0.4),
    (CLOSE, "whoosh", 0.25, 0.57), (51.80, "impact-bass-2", 0.28, 1.5),
]


def index_file() -> str:
    hosts = [
        f'      <div id="calc" data-composition-id="calc" data-composition-src="compositions/calc.html" data-start="0" data-duration="{CLOSE + 0.6:.2f}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>',
        f'      <div id="heads" data-composition-id="heads" data-composition-src="compositions/heads.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="2" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:3"></div>',
        f'      <div id="close" data-composition-id="close" data-composition-src="compositions/close.html" data-start="{CLOSE}" data-duration="{FILM - CLOSE:.2f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:2"></div>',
        f'      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{FILM}" data-track-index="4" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:5"></div>',
    ]
    audio = [f'      <audio id="{vid}" class="clip" src="assets/vo/{vid}.wav" data-start="{s}" data-track-index="{10 + i}" data-volume="1"></audio>'
             for i, (vid, s) in enumerate(LINES.items())]
    for i, (t, name, vol, dur) in enumerate(SFX):
        ms = ' data-media-start="0.44"' if name == "typing" else ""
        audio.append(f'      <audio id="sfx{i:02d}" class="clip" src="assets/sfx/{name}.mp3" data-start="{t:.2f}" data-duration="{dur}"{ms} data-track-index="{30 + i}" data-volume="{vol}"></audio>')
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: {FOREST}; }}
      #root {{ position: relative; width: 100%; height: 100%; background: {FOREST}; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="{W}" data-height="{H}">
{chr(10).join(hosts)}
{chr(10).join(audio)}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""


if __name__ == "__main__":
    COMP.mkdir(exist_ok=True)
    (COMP / "calc.html").write_text(CALC, encoding="utf-8")
    (COMP / "heads.html").write_text(heads_file(), encoding="utf-8")
    (COMP / "close.html").write_text(close_file(), encoding="utf-8")
    (COMP / "captions.html").write_text(captions_file(), encoding="utf-8")
    (ROOT / "index.html").write_text(index_file(), encoding="utf-8")
    print(f"wrote calc/heads/close/captions ({len(caption_groups())} caption groups), {len(SFX)} sfx, index.html")
