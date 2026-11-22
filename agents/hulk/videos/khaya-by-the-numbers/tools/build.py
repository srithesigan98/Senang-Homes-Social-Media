#!/usr/bin/env python3
"""Writes the "Khaya Residences by the numbers" reel (format: profiles/senang-homes/formats/animated-explainer.yaml).

    python tools/align.py && python tools/build.py

One object for the whole film: an ivory fact sheet. A drawn tower elevation (61 floor lines) on the left,
six number rows on the right (floors, land, homes, lifts, view, ground level) and an LRT strip below them.
Frame 0 already shows the tower with "61" and dashes in the other rows (the thumbnail). The floors restack
on "sixty-one", the land strip draws on "acres", the residential band (levels 10-59) rises, the lift core
climbs, the skyline + TNB tower draw on "KL city", the shoplots pop, the LRT line draws station by station,
the AIRBNB ALLOWED stamp lands, and the close recaps. Every number comes from campaigns/khaya.yaml (no
prices: those live in the listings sheet and never go to TikTok). Times are absolute seconds from
assets/vo/*.words.json + LINES, looked up by word with at().
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMP = ROOT / "compositions"
W, H = 1080, 1920
LINES = {"vo01": 0.30, "vo02": 6.15, "vo03": 12.41, "vo04": 16.26, "vo05": 21.86,
         "vo06": 29.19, "vo07": 35.94, "vo08": 42.11, "vo09": 49.06, "vo10": 53.62}
CLOSE = 53.0    # sheet leaves, end card starts
FILM = 60.3

FOREST, IVORY, PEACH, TERRA, ORANGE, BEIGE, MUTED = (
    "#142E2B", "#F3F0E7", "#FFAA78", "#9A3418", "#F87947", "#E5DED0", "#5B6B66")
ORANGE_TEXT = "#B5531C"

WORDS = {vid: json.loads((ROOT / f"assets/vo/{vid}.words.json").read_text()) for vid in LINES}


def at(vid: str, word: str, n: int = 0) -> float:
    """Absolute start of the n-th word in line vid that starts with `word` (case-insensitive, quotes ignored)."""
    hits = [w for w in WORDS[vid] if w["text"].strip('"').lower().startswith(word.lower())]
    return round(LINES[vid] + hits[n]["start"], 2)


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
    const reveal = (sel, t, d = 0.6) => tl.fromTo(sel, { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% -4% -10% 0)", duration: d, ease: "power2.inOut", immediateRender: false }, t);
    const noteIn = (sel, t) => tl.fromTo(sel, { y: -760, rotation: 16 }, { y: 0, rotation: 0, duration: 0.55, ease: "back.out(1.3)" }, t);
    const noteOut = (sel, t) => tl.to(sel, { x: 700, rotation: 25, duration: 0.4, ease: "power3.in" }, t);
    const pulse = (sel, t, s = 1.08) => tl.to(sel, { keyframes: [{ scale: s, duration: 0.14, ease: "power2.out" }, { scale: 1, duration: 0.3, ease: "power2.inOut" }] }, t);
    const count = (sel, from, to, t, d) => tl.fromTo(sel, { textContent: from }, { textContent: to, duration: d, ease: "power2.out", snap: { textContent: 1 }, immediateRender: false }, t);
"""

CSS = FONTS + f"""
.ground {{ position: absolute; inset: 0; background: {FOREST}; }}
.hw {{ display: inline-block; }}
"""


def sp(text: str) -> str:
    return " ".join(f'<span class="hw">{w}</span>' for w in text.split())


# ---------------------------------------------------------------- the fact sheet (0 -> CLOSE + 0.6)
# sheet: x 120..960, y 470..1180 (840 x 710); coordinates below are sheet-local.
# tower area: a 300 x 520 box at sheet (30, 84); tower body x 80..220, y 20..470 inside it.
TOP, BOT, TX0, TX1 = 20, 470, 80, 220
FH = (BOT - TOP) / 61                           # one floor
Y59, Y10 = BOT - 59 * FH, BOT - 9 * FH          # top of level 59, bottom of level 10
FLOOR_LINES = "".join(f'<line x1="{TX0}" x2="{TX1}" y1="{BOT - i * FH:.1f}" y2="{BOT - i * FH:.1f}"/>' for i in range(1, 61))
SHOPS = "".join(f'<div class="shop" style="left:{83 + i * 15}px"></div>' for i in range(9))
ROWS = [("r1", "FLOORS", "v1", "61"), ("r2", "LAND", "v2", "—"), ("r3", "HOMES", "v3", "—"),
        ("r4", "LIFTS", "v4", "—"), ("r5", "UNBLOCKED VIEW", "v5", "—"), ("r6", "GROUND LEVEL", "v6", "—")]


def rows() -> str:
    out = []
    for i, (rid, lab, vid, val) in enumerate(ROWS):
        body = (f'<span id="v5t">{val}</span><span class="hl" id="v5hl"></span>') if vid == "v5" else val
        out.append(f'<div class="row" id="{rid}" style="top:{76 + 80 * i}px"><div class="rl">{lab}</div>'
                   f'<div class="rv" id="{vid}">{body}</div></div>')
    return "".join(out)


TITLE = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    {CSS}
    .sheet-wrap {{ position: absolute; left: 120px; top: 470px; width: 840px; height: 710px; }}
    .sheet {{ position: absolute; inset: 0; background: {IVORY}; color: {FOREST}; box-shadow: 0 24px 48px rgba(0,0,0,.35); }}
    .hdr {{ position: absolute; left: 0; right: 0; top: 16px; text-align: center; font: 600 28px Outfit; letter-spacing: .14em; }}
    .rule {{ position: absolute; left: 40px; right: 40px; height: 0; border-top: 3px dotted #B9B2A3; }}
    .tower {{ position: absolute; left: 30px; top: 84px; width: 300px; height: 520px; }}
    .lay {{ position: absolute; inset: 0; }}
    .lay svg {{ position: absolute; inset: 0; overflow: visible; }}
    .band {{ position: absolute; left: {TX0 + 2}px; top: {Y59:.1f}px; width: {TX1 - TX0 - 4}px; height: {Y10 - Y59:.1f}px; background: {ORANGE}; opacity: .9; transform-origin: 50% 100%; }}
    .core {{ position: absolute; left: 132px; top: {TOP}px; width: 36px; height: {BOT - TOP}px; background: {FOREST}; transform-origin: 50% 100%; }}
    .coren {{ position: absolute; left: 132px; width: 36px; top: 220px; opacity: 0; text-align: center; font: 600 28px Outfit; color: {IVORY}; }}
    .shop {{ position: absolute; top: {BOT - 16}px; width: 12px; height: 14px; background: {FOREST}; }}
    .lv {{ position: absolute; left: 228px; font: 600 28px Outfit; color: {ORANGE_TEXT}; }}
    .acres {{ position: absolute; left: 0; width: 300px; top: {BOT + 14}px; text-align: center; font: 600 28px Outfit; color: {ORANGE_TEXT}; }}
    .row {{ position: absolute; left: 360px; width: 440px; height: 72px; }}
    .rl {{ font: 500 28px/1 Outfit; letter-spacing: .12em; color: {MUTED}; }}
    .rv {{ position: relative; margin-top: 2px; font: 600 38px/1.1 Outfit; color: {FOREST}; white-space: nowrap; width: fit-content; }}
    #v6 {{ font-size: 33px; }}
    .hl {{ position: absolute; left: -6px; right: -6px; top: 6px; bottom: 0; background: #FFD84D; opacity: .55; mix-blend-mode: multiply; transform: scaleX(0); }}
    .lrt-l {{ position: absolute; left: 360px; top: 572px; font: 500 28px Outfit; letter-spacing: .12em; color: {MUTED}; white-space: nowrap; }}
    .lrt-line {{ position: absolute; left: 392px; top: 629px; width: 376px; height: 6px; background: {FOREST}; transform-origin: 0% 50%; }}
    .dot {{ position: absolute; top: 620px; width: 24px; height: 24px; border-radius: 12px; background: {ORANGE}; border: 4px solid {FOREST}; }}
    .stn {{ position: absolute; top: 654px; font: 600 28px Outfit; color: {FOREST}; white-space: nowrap; }}
    .stamp {{ position: absolute; left: 34px; top: 640px; padding: 4px 12px; border: 5px solid {ORANGE_TEXT}; border-radius: 8px; color: {ORANGE_TEXT};
              font: 600 28px Outfit; letter-spacing: .06em; white-space: nowrap; transform: rotate(-8deg); opacity: 0; }}
    .tick {{ position: absolute; width: 56px; height: 56px; border-radius: 28px; background: {ORANGE}; color: {FOREST};
             font: 600 36px/56px Outfit; text-align: center; opacity: 0; }}
    .note-wrap {{ position: absolute; left: 624px; top: 256px; width: 340px; height: 214px; }}
    .note {{ position: absolute; inset: 0; background: {PEACH}; transform: rotate(4deg); padding: 14px 20px;
            box-shadow: 0 10px 18px rgba(0,0,0,.25); font: 600 40px/1.08 Caveat; color: {FOREST}; }}
    .note .ln {{ display: block; position: relative; width: fit-content; white-space: nowrap; }}
    .note .sul {{ position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: {TERRA}; border-radius: 2px; }}
  </style>
  <div id="root" data-composition-id="title" data-width="{W}" data-height="{H}">
    <div class="ground"></div>
    <div class="sheet-wrap" id="s-paper"><div class="sheet">
      <div class="hdr" id="hdr">THE BUILDING · BY THE NUMBERS</div>
      <div class="rule" style="top:58px"></div>
      <div class="tower" id="tower">
        <div class="lay" id="land"><svg viewBox="0 0 300 520"><rect x="4" y="{BOT + 1}" width="292" height="9" fill="{BEIGE}"/>
          <line id="landl" x1="4" x2="296" y1="{BOT}" y2="{BOT}" stroke="{FOREST}" stroke-width="4" pathLength="1" stroke-dasharray="1 1"/></svg></div>
        <div class="band" id="band"></div>
        <div class="lay" id="floors"><svg viewBox="0 0 300 520"><g stroke="{FOREST}" stroke-opacity=".28" stroke-width="1.5">{FLOOR_LINES}</g></svg></div>
        <div class="core" id="core"></div><div class="coren" id="coren">10</div>
        <div class="lay" id="shell"><svg viewBox="0 0 300 520"><rect x="{TX0}" y="{TOP}" width="{TX1 - TX0}" height="{BOT - TOP}" fill="none" stroke="{FOREST}" stroke-width="5"/>
          <line x1="150" x2="150" y1="{TOP}" y2="{TOP - 16}" stroke="{FOREST}" stroke-width="4"/></svg></div>
        <div class="lay" id="sky"><svg viewBox="0 0 300 520">
          <path id="skyl" d="M4 {BOT} V400 H22 V372 H34 V418 H50 V388 H64 V{BOT}" fill="none" stroke="{FOREST}" stroke-width="4" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
          <path id="tnb" d="M40 372 V300 M40 300 V286 M32 340 H48" fill="none" stroke="{ORANGE_TEXT}" stroke-width="5" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg></div>
        {SHOPS}
        <div class="lv" id="l59" style="top:{Y59 - 18:.0f}px">L59</div>
        <div class="lv" id="l10" style="top:{Y10 - 18:.0f}px">L10</div>
        <div class="acres" id="acres">3.88 acres</div>
      </div>
      {rows()}
      <div class="lrt-l" id="lrtl">LRT · KELANA JAYA LINE</div>
      <div class="lrt-line" id="lrt"></div>
      <div class="dot" id="d1" style="left:380px"></div><div class="dot" id="d2" style="left:756px"></div>
      <div class="stn" id="s1" style="left:360px">Abdullah Hukum</div>
      <div class="stn" id="s2" style="right:40px">Kerinchi</div>
      <div class="stamp" id="stamp">AIRBNB ALLOWED</div>
      <div class="tick" id="k1" style="left:744px;top:244px">✓</div>
      <div class="tick" id="k2" style="left:744px;top:404px">✓</div>
    </div></div>
    <div class="clip" id="n1c" data-start="{at('vo07', 'commercial') - 0.1:.2f}" data-duration="{LINES['vo08'] - at('vo07', 'commercial') + 0.4:.2f}" data-track-index="0"><div class="note-wrap" id="n1" data-layout-allow-occlusion><div class="note" data-layout-allow-overlap>
      <span class="ln">Commercial (HTA)</span><span class="ln" id="n1-b">Type C &amp; Type D</span><span class="ln" id="n1-c">suit short stays<span class="sul" id="n1-ul"></span></span></div></div></div>
    <div class="clip" id="n2c" data-start="{LINES['vo08']:.2f}" data-duration="{LINES['vo09'] - LINES['vo08'] + 0.4:.2f}" data-track-index="0"><div class="note-wrap" id="n2" data-layout-allow-occlusion><div class="note" data-layout-allow-overlap>
      <span class="ln">Near Pantai</span><span class="ln" id="n2-a">Hospital</span><span class="ln" id="n2-b">Landscape by</span><span class="ln" id="n2-c">Land Art<span class="sul" id="n2-ul"></span></span></div></div></div>
  </div>
  <script>
    {JS_HELPERS}
    const swap = (sel, text, t, d = 0.45) => {{ tl.set(sel, {{ textContent: text, color: "{FOREST}" }}, t); reveal(sel, t, d); }};
    const up = (sel, t, d = 0.8) => tl.fromTo(sel, {{ scaleY: 0 }}, {{ scaleY: 1, duration: d, ease: "power2.inOut", immediateRender: false }}, t);
    const draw = (sel, t, d = 0.9) => tl.fromTo(sel, {{ strokeDashoffset: 1 }}, {{ strokeDashoffset: 0, duration: d, ease: "power2.inOut", immediateRender: false }}, t);

    // frame 0 rest state = thumbnail: tower outline + 61 floor lines + "61", dashes in the other rows
    gsap.set("#v2, #v3, #v4, #v5t, #v6", {{ color: "#8A8478" }});
    gsap.set("#core", {{ scaleY: 0 }});   // the band is up at frame 0 (thumbnail), then rebuilds
    gsap.set("#landl", {{ strokeDashoffset: 1 }});
    gsap.set(".shop, #acres, #d1, #d2, #s1, #s2, #lrtl", {{ opacity: 0 }});
    gsap.set("#lrt", {{ scaleX: 0 }});
    // hook
    pulse("#s-paper", {at('vo01', 'Khaya')}, 1.03);                      // "Khaya Residences"
    pulse("#hdr", {at('vo01', 'numbers')}, 1.08);                        // "by the numbers"
    pulse("#shell", {at('vo01', 'tower')}, 1.04);                        // "the tower"
    tl.set("#v1", {{ textContent: 0 }}, {at('vo01', 'tower')});
    tl.to("#band", {{ scaleY: 0, duration: 0.3, ease: "power2.in" }}, {at('vo01', 'First')});
    tl.fromTo("#floors", {{ clipPath: "inset(100% 0 0 0)" }}, {{ clipPath: "inset(0% 0 0 0)", duration: 0.9, ease: "power2.out", immediateRender: false }}, {at('vo01', '61')});
    count("#v1", 0, 61, {at('vo01', '61')}, 0.9);                        // "sixty-one floors"
    pulse("#v1", {at('vo01', 'floors') + 0.1:.2f}, 1.15);
    // land and homes
    draw("#landl", {at('vo02', 'sits')}, 0.7);                           // "It sits on"
    tl.to("#acres", {{ opacity: 1, duration: 0.01 }}, {at('vo02', '3.88')}); reveal("#acres", {at('vo02', '3.88')}, 0.45);
    swap("#v2", "3.88 acres", {at('vo02', '3.88')});                     // "3.88 acres"
    up("#band", {at('vo02', 'homes')}, 1.6);                             // "the homes run from level 10 to 59"
    tl.to("#l59, #l10", {{ opacity: 0, duration: 0.2 }}, {at('vo01', 'First')});
    tl.to("#l10", {{ opacity: 1, duration: 0.2 }}, {at('vo02', '10')});
    swap("#v3", "Level 10", {at('vo02', '10')}, 0.35);
    tl.to("#l59", {{ opacity: 1, duration: 0.2 }}, {at('vo02', '59')});
    swap("#v3", "Level 10 to 59", {at('vo02', '59')}, 0.45);
    pulse("#l59", {at('vo02', '59') + 0.3:.2f}, 1.2);
    // lifts
    pulse("#tower", {at('vo03', 'Getting')}, 1.03);                      // "Getting around inside"
    up("#core", {at('vo03', 'inside')}, 0.8);
    tl.to("#coren", {{ opacity: 1, duration: 0.01 }}, {at('vo03', '10')}); count("#coren", 0, 10, {at('vo03', '10')}, 0.5);                     // "ten lifts"
    swap("#v4", "10 in total", {at('vo03', '10')});
    pulse("#v4", {at('vo03', 'total')}, 1.12);                           // "in total"
    pulse("#core", {at('vo03', 'tower')}, 1.06);
    // view
    swap("#v5t", "90% of units", {at('vo04', '90')});                    // "90% of units"
    sweep("#v5hl", {at('vo04', 'unblocked')}, 0.5);                      // "unblocked view"
    draw("#skyl", {at('vo04', 'KL')}, 0.8);                              // "KL city"
    draw("#tnb", {at('vo04', 'TNB')}, 0.6);                              // "the TNB tower"
    pulse("#v5", {at('vo04', 'tower')}, 1.08);
    // ground level
    pulse("#land", {at('vo05', 'ground')}, 1.04);                        // "At ground level"
    pop(".shop", {at('vo05', '9')}, 0.05);                               // "nine shoplots"
    swap("#v6", "9 shoplots", {at('vo05', '9')});
    swap("#v6", "9 shoplots · 18,000 sqft", {at('vo05', '18,000')}, 0.6); // "18,000 square feet"
    pulse(".shop", {at('vo05', 'Anytime')}, 1.4);                        // "Anytime Fitness"
    pulse("#v6", {at('vo05', 'grocery')}, 1.08);                         // "a grocery store"
    // LRT
    tl.to("#lrtl", {{ opacity: 1, duration: 0.01 }}, {at('vo06', 'LRT')}); reveal("#lrtl", {at('vo06', 'LRT')}, 0.5);   // "LRT stations"
    pop("#d1", {at('vo06', 'Abdullah')});                                // "Abdullah Hukum"
    tl.to("#s1", {{ opacity: 1, duration: 0.01 }}, {at('vo06', 'Abdullah')}); reveal("#s1", {at('vo06', 'Abdullah')}, 0.5);
    sweep("#lrt", {at('vo06', 'and')}, 0.5);
    pop("#d2", {at('vo06', 'Kerinchi')});                                // "Kerinchi"
    tl.to("#s2", {{ opacity: 1, duration: 0.01 }}, {at('vo06', 'Kerinchi')}); reveal("#s2", {at('vo06', 'Kerinchi')}, 0.5);
    pulse("#lrtl", {at('vo06', 'Kelana')}, 1.08);                        // "Kelana Jaya Line"
    pulse("#lrt", {at('vo06', 'Line')}, 1.1);
    // commercial title, Airbnb
    noteIn("#n1", {at('vo07', 'commercial') - 0.1:.2f});                 // "a commercial title"
    tl.fromTo("#stamp", {{ opacity: 0, scale: 1.8, rotation: -26 }}, {{ opacity: 1, scale: 1, rotation: -8, duration: 0.2, ease: "power4.out" }}, {at('vo07', 'allowed')});   // "Airbnb is allowed"
    tl.to("#s-paper", {{ keyframes: [{{ x: -6, duration: 0.033 }}, {{ x: 5, duration: 0.033 }}, {{ x: 0, duration: 0.033 }}] }}, {at('vo07', 'allowed') + 0.2:.2f});
    reveal("#n1-b", {at('vo07', 'Type')}, 0.45);                         // "Type C and Type D"
    reveal("#n1-c", {at('vo07', 'suit')}, 0.45);                         // "suit short stays"
    sweep("#n1-ul", {at('vo07', 'short')}, 0.5);
    noteOut("#n1", {LINES['vo08'] - 0.2:.2f});
    // Pantai Hospital, Land Art
    noteIn("#n2", {at('vo08', 'It')});                                   // "near Pantai Hospital"
    reveal("#n2-a", {at('vo08', 'Hospital')}, 0.4);
    reveal("#n2-b", {at('vo08', 'landscaped')}, 0.45);                   // "landscaped by"
    reveal("#n2-c", {at('vo08', 'Land', 1)}, 0.4);                          // "Land Art"
    sweep("#n2-ul", {at('vo08', 'TRX')}, 0.5);                           // "as TRX"
    pulse("#land", {at('vo08', 'landscape', 1)}, 1.04);
    noteOut("#n2", {LINES['vo09'] - 0.2:.2f});
    // floor and facing
    pulse("#band", {at('vo09', 'floor')}, 1.05);                         // "the floor"
    pop("#k1", {at('vo09', 'floor')});
    pop("#k2", {at('vo09', 'facing')});                                  // "and the facing"
    pulse("#v5", {at('vo09', 'both')}, 1.1);                             // "ask for both"
    pulse("#v3", {at('vo09', 'both') + 0.15:.2f}, 1.1);
    // close: the sheet drops away
    tl.to("#s-paper", {{ y: 2000, rotation: 9, duration: 0.45, ease: "power3.in" }}, {CLOSE});
    window.__timelines["title"] = tl;
  </script>
</template>
"""

# ---------------------------------------------------------------- headlines (one clip per beat)
HEADS = [  # (start, end, line a, line b)
    (0.0, LINES["vo02"], "Khaya Residences", "by the numbers"),
    (LINES["vo02"], LINES["vo03"], "Homes from", "level 10 to 59"),
    (LINES["vo03"], LINES["vo04"], "10 lifts", "in total"),
    (LINES["vo04"], LINES["vo05"], "90% of units", "unblocked views"),
    (LINES["vo05"], LINES["vo06"], "Downstairs", "daily needs"),
    (LINES["vo06"], LINES["vo07"], "Two stations", "one LRT line"),
    (LINES["vo07"], LINES["vo08"], "Airbnb", "is allowed"),
    (LINES["vo08"], LINES["vo09"], "Near Pantai", "Hospital"),
    (LINES["vo09"], CLOSE, "Ask for both:", "floor &amp; facing"),
]
HEAD_LABEL = "Khaya Residences · Bangsar"


def heads_file() -> str:
    groups, js = [], []
    for i, (s, e, a, b) in enumerate(HEADS):
        groups.append(f'<div class="hg clip" id="h{i}" data-start="{s}" data-duration="{e - s:.2f}" data-track-index="0">'
                      f'<div class="label">{HEAD_LABEL}</div><div class="a">{sp(a)}</div><div class="b">{sp(b)}</div></div>')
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
    <div class="label">{HEAD_LABEL}</div>
    <div class="head" id="c-head"><div class="a">{sp("Khaya")}</div><div class="b">{sp("at a glance")}</div></div>
    <div id="c-list" style="position:absolute;left:75px;top:520px;font:500 40px/1.5 Outfit;color:{IVORY}">
      <div class="li">61 floors on 3.88 acres, 10 lifts</div><div class="li">90% of units: unblocked views</div><div class="li">Abdullah Hukum &amp; Kerinchi LRT</div><div class="li">Airbnb allowed: Type C &amp; Type D</div></div>
    <div id="c-cta" style="position:absolute;left:75px;top:860px;width:760px;height:130px;background:{ORANGE};display:flex;align-items:center;padding-left:40px;font:600 62px Outfit;color:{FOREST}"><span id="c-ctat" style="display:inline-block">Comment "KHAYA"</span></div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:62px;top:1030px;width:500px;height:100px" alt="Senang Homes"/>
  </div>
  <script>
    {JS_HELPERS}
    words("#c-head", 0.3);
    tl.fromTo("#c-list .li", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out", stagger: 0.15 }}, 0.6);
    reveal("#c-cta", {t(at('vo10', 'Comment'))}, 0.45);                  // "Comment"
    tl.fromTo("#c-ctat", {{ scale: 1 }}, {{ keyframes: [{{ scale: 1.1, duration: 0.12, ease: "power2.out" }}, {{ scale: 1, duration: 0.3, ease: "power2.inOut" }}] }}, {t(at('vo10', 'KHAYA'))});
    tl.fromTo("#c-logo", {{ opacity: 0, x: -70 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }}, {t(at('vo10', 'units') + 0.4)});
    window.__timelines["close"] = tl;
  </script>
</template>
"""


# ---------------------------------------------------------------- captions
def caption_groups():
    groups = []
    for vid, s in LINES.items():
        words = WORDS[vid]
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
    (at('vo01', '61'), "typing", 0.14, 0.45), (at('vo02', 'sits'), "whoosh-short", 0.2, 0.57),
    (at('vo02', '3.88'), "click-soft", 0.24, 0.36), (at('vo02', 'homes'), "whoosh", 0.18, 0.57),
    (at('vo02', '59'), "pop", 0.22, 0.4), (at('vo03', 'inside'), "whoosh-short", 0.2, 0.57),
    (at('vo03', '10'), "typing", 0.14, 0.45), (at('vo04', '90'), "click-soft", 0.24, 0.36),
    (at('vo04', 'KL'), "whoosh-short", 0.2, 0.57), (at('vo05', '9'), "pop", 0.22, 0.4),
    (at('vo05', '18,000'), "typing", 0.14, 0.45), (at('vo06', 'Abdullah'), "pop", 0.22, 0.4),
    (at('vo06', 'Kerinchi'), "pop", 0.22, 0.4), (at('vo07', 'commercial') - 0.1, "whoosh-short", 0.22, 0.57),
    (at('vo07', 'allowed'), "impact-bass-1", 0.3, 1.2), (at('vo08', 'It'), "whoosh-short", 0.22, 0.57),
    (at('vo09', 'floor'), "pop", 0.22, 0.4), (at('vo09', 'facing'), "pop", 0.24, 0.4),
    (CLOSE, "whoosh", 0.25, 0.57), (at('vo10', 'KHAYA'), "impact-bass-2", 0.28, 1.5),
]


def index_file() -> str:
    hosts = [
        f'      <div id="title" data-composition-id="title" data-composition-src="compositions/title.html" data-start="0" data-duration="{CLOSE + 0.6:.2f}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>',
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
    (COMP / "title.html").write_text(TITLE, encoding="utf-8")
    (COMP / "heads.html").write_text(heads_file(), encoding="utf-8")
    (COMP / "close.html").write_text(close_file(), encoding="utf-8")
    (COMP / "captions.html").write_text(captions_file(), encoding="utf-8")
    (ROOT / "index.html").write_text(index_file(), encoding="utf-8")
    print(f"wrote title/heads/close/captions ({len(caption_groups())} caption groups), {len(SFX)} sfx, index.html")
