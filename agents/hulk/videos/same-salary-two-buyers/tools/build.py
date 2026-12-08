#!/usr/bin/env python3
"""Build the 'Same RM5,000 salary. Two KL buyers.' 9:16 Reel composition.

Usage:
    python tools/build.py
"""
from __future__ import annotations

import json
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMP = ROOT / "compositions"
W, H = 1080, 1920

# Brand & semantic palette (Senang Homes)
FOREST = "#142E2B"
IVORY = "#F3F0E7"
PEACH = "#FFAA78"
ORANGE = "#F87947"
ORANGE_TEXT = "#B5531C"
TERRA = "#9A3418"
MINT = "#8FD9B6"
MINT_DARK = "#145A40"
BEIGE = "#E5DED0"
MUTED = "#5B6B66"

COLORS = {
    "@FOREST@": FOREST,
    "@IVORY@": IVORY,
    "@PEACH@": PEACH,
    "@ORANGE@": ORANGE,
    "@OTEXT@": ORANGE_TEXT,
    "@TERRA@": TERRA,
    "@MINT@": MINT,
    "@MINTD@": MINT_DARK,
    "@BEIGE@": BEIGE,
    "@MUTED@": MUTED,
    "@W@": str(W),
    "@H@": str(H),
}


def R(s: str) -> str:
    for k, v in COLORS.items():
        s = s.replace(k, v)
    return s


def wav_len(vid: str) -> float:
    with wave.open(str(ROOT / f"assets/vo/{vid}.wav")) as w:
        return w.getnframes() / w.getframerate()


IDS = [f"vo{i:02d}" for i in range(1, 7)]
DUR = {v: wav_len(v) for v in IDS}

# Tight, fast vertical pacing (~0.25s gaps)
LINES = {}
t = 0.25
for v in IDS[:5]:
    LINES[v] = round(t, 2)
    t += DUR[v] + 0.25

CLOSE = round(t + 0.55, 2)        # sheet drops away cleanly before end card enters
LINES["vo06"] = round(CLOSE + 0.35, 2)
FILM = round(LINES["vo06"] + DUR["vo06"] + 2.0, 1)

WORDS = {v: json.loads((ROOT / f"assets/vo/{v}.words.json").read_text(encoding="utf-8")) for v in IDS}


def at(vid: str, word: str, n: int = 0) -> float:
    target = word.strip('",.:?!').lower()
    hits = [w for w in WORDS[vid] if w["text"].strip('",.:?!').lower().startswith(target)]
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
    const words = (sel, t, gap = 0.06) => tl.fromTo(sel + " .hw", { opacity: 0, filter: "blur(10px)" },
      { opacity: 1, filter: "blur(0px)", duration: 0.16, ease: "power2.out", stagger: gap }, t);
    const pop = (sel, t, s = 0.06) => tl.fromTo(sel, { opacity: 0, scale: 0.35 },
      { opacity: 1, scale: 1, duration: 0.36, ease: "back.out(2.0)", stagger: s, immediateRender: false }, t);
    const drop = (sel, t) => tl.fromTo(sel, { y: -48, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.38, ease: "back.out(1.3)", immediateRender: false }, t);
    const stamp = (sel, t) => tl.fromTo(sel, { opacity: 0, scale: 1.7, rotation: -22 },
      { opacity: 1, scale: 1, rotation: -8, duration: 0.22, ease: "power4.out", immediateRender: false }, t);
    const reveal = (sel, t, d = 0.42) => tl.fromTo(sel, { clipPath: "inset(-10% 100% -10% 0)" },
      { clipPath: "inset(-10% -4% -10% 0)", duration: d, ease: "power2.inOut" }, t);
    const pulse = (sel, t, s = 1.07) => tl.fromTo(sel, { scale: 1 },
      { keyframes: [{ scale: s, duration: 0.13, ease: "power2.out" }, { scale: 1, duration: 0.28, ease: "power2.inOut" }], immediateRender: false }, t);
    const count = (sel, from, to, t, d) => tl.fromTo(sel, { textContent: from },
      { textContent: to, duration: d, ease: "power2.out", snap: { textContent: 1 }, immediateRender: false }, t);
    const noteIn = (sel, t) => tl.fromTo(sel, { y: -120, rotation: 14, opacity: 0 },
      { y: 0, rotation: 4, opacity: 1, duration: 0.44, ease: "back.out(1.3)" }, t);
"""


def sp(text: str) -> str:
    return " ".join(f'<span class="hw">{w}</span>' for w in text.split())


def stage_file() -> str:
    # Exact keyframe timestamps from Kokoro alignment
    t_v1_two = at("vo01", "two")
    t_v1_app = at("vo01", "approved")
    t_v2_condo = at("vo02", "illustrative")
    t_v2_mth = at("vo02", "RM2,130")
    t_v3_start = LINES["vo03"]
    t_v3_car = at("vo03", "RM1,100")
    t_v3_card = at("vo03", "RM350")
    t_v3_debt = at("vo03", "Total")
    t_v3_pct = at("vo03", "72%")
    t_v3_rej = at("vo03", "Rejected")
    t_v4_start = LINES["vo04"]
    t_v4_car = at("vo04", "RM550")
    t_v4_nocard = at("vo04", "no")
    t_v4_pct = at("vo04", "54%")
    t_v4_app = at("vo04", "Approved")
    t_v5_start = LINES["vo05"]
    t_v5_debt = at("vo05", "existing")

    # Stick-figure SVG helper (stroke-only clean human figures)
    def person_svg(col: str, id_prefix: str) -> str:
        return f"""<svg id="{id_prefix}-fig" viewBox="0 0 80 110" width="52" height="72">
          <circle cx="40" cy="22" r="14" fill="none" stroke="{col}" stroke-width="5"/>
          <path d="M40 36 V72 M18 52 L40 44 L62 52 M40 72 L24 104 M40 72 L56 104" fill="none" stroke="{col}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>"""

    # KL condo vector badge
    condo_svg = """<svg viewBox="0 0 90 90" width="58" height="58">
      <rect x="18" y="14" width="38" height="66" rx="3" fill="@FOREST@" />
      <rect x="52" y="30" width="22" height="50" rx="2" fill="@ORANGE@" />
      <rect x="25" y="24" width="8" height="8" fill="@IVORY@" />
      <rect x="40" y="24" width="8" height="8" fill="@IVORY@" />
      <rect x="25" y="40" width="8" height="8" fill="@IVORY@" />
      <rect x="40" y="40" width="8" height="8" fill="@IVORY@" />
      <rect x="25" y="56" width="8" height="8" fill="@IVORY@" />
      <rect x="40" y="56" width="8" height="8" fill="@IVORY@" />
      <rect x="58" y="40" width="9" height="8" fill="@FOREST@" />
      <rect x="58" y="54" width="9" height="8" fill="@FOREST@" />
      <line x1="8" y1="80" x2="82" y2="80" stroke="@FOREST@" stroke-width="4" stroke-linecap="round"/>
    </svg>"""

    html = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    {FONTS}
    .ground {{ position: absolute; inset: 0; background: var(--color-ground, @FOREST@); }}
    .sheet-wrap {{ position: absolute; left: 120px; top: 472px; width: 740px; height: 598px; }}
    .sheet {{ position: absolute; inset: 0; background: @IVORY@; color: @FOREST@;
              box-shadow: 0 24px 48px rgba(0,0,0,0.35); border-radius: 4px; }}

    /* Top bar: condo & salary (all inside x: 120..860) */
    .topbar {{ position: absolute; left: 24px; right: 24px; top: 12px; height: 82px; display: flex; align-items: center; justify-content: space-between; }}
    .condo-box {{ display: flex; align-items: center; gap: 12px; }}
    .condo-meta .ct {{ font: 600 28px/1.1 Outfit; color: @FOREST@; }}
    .condo-meta .cs {{ font: 500 28px/1.15 Outfit; color: @MUTED@; margin-top: 2px; }}
    .sal-pill {{ background: @PEACH@; color: @FOREST@; padding: 8px 16px; border-radius: 4px; text-align: right; }}
    .sal-pill .sl {{ font: 600 28px/1 Outfit; letter-spacing: 0.06em; }}
    .sal-pill .sv {{ font: 600 34px/1.15 Outfit; }}
    .rule {{ position: absolute; left: 24px; right: 24px; top: 102px; height: 0; border-top: 3px dotted #B9B2A3; }}

    /* Two columns (col width = 332px; gap = 28px; total = 692px) */
    .vrule {{ position: absolute; left: 369px; top: 114px; width: 0; height: 430px; border-left: 3px dotted #B9B2A3; }}
    .col {{ position: absolute; top: 112px; width: 332px; height: 432px; }}
    #col-a {{ left: 24px; }}
    #col-b {{ left: 384px; }}

    .who {{ display: flex; align-items: center; gap: 10px; height: 68px; }}
    .who-tag {{ font: 600 28px/1.1 Outfit; color: @FOREST@; }}
    .who-sub {{ font: 500 28px/1.1 Outfit; color: @MUTED@; margin-top: 2px; }}

    /* Commitment stack */
    .stack {{ position: absolute; left: 0; right: 0; top: 74px; height: 152px; }}
    .blk {{ position: absolute; left: 0; right: 0; height: 46px; border-radius: 4px; padding: 0 12px;
            display: flex; align-items: center; justify-content: space-between; font: 600 28px Outfit; }}
    .blk.car-a {{ top: 0px; background: @ORANGE@; color: @FOREST@; }}
    .blk.card-a {{ top: 52px; background: #FFD0B8; color: @FOREST@; border: 2px solid @ORANGE@; }}
    .blk.home {{ top: 104px; background: @FOREST@; color: @IVORY@; }}
    .blk.car-b {{ top: 0px; background: @MINT@; color: @FOREST@; }}
    .blk.card-b {{ top: 52px; background: @BEIGE@; color: @MUTED@; border: 3px dashed @MINTD@; }}

    /* DSR readout + bar + dedicated verdict row (zero overlap) */
    .tot {{ position: absolute; left: 0; right: 0; top: 236px; font: 500 28px/1.15 Outfit; color: @MUTED@; }}
    .tot b {{ color: @FOREST@; font-weight: 600; }}
    .dsr-row {{ position: absolute; left: 0; right: 0; top: 272px; display: flex; align-items: baseline; gap: 10px; }}
    .dsr-num {{ font: 600 54px/1 Outfit; letter-spacing: -0.02em; }}
    .dsr-lbl {{ font: 600 28px Outfit; color: @MUTED@; }}
    #dsr-a {{ color: @TERRA@; }}
    #dsr-b {{ color: @MINTD@; }}

    .meter {{ position: absolute; left: 0; right: 0; top: 336px; height: 18px; background: @BEIGE@; border-radius: 4px; overflow: hidden; }}
    .mfill {{ position: absolute; left: 0; top: 0; bottom: 0; width: 100%; transform-origin: 0% 50%; border-radius: 4px; }}
    #mfill-a {{ background: @ORANGE@; }}
    #mfill-b {{ background: @MINTD@; }}

    /* Verdict stamps in dedicated bottom slot of each column */
    .stamp {{ position: absolute; left: 0; top: 366px; padding: 7px 16px; border-radius: 6px; font: 600 28px/1.1 Outfit;
              letter-spacing: 0.05em; transform: rotate(-3deg); display: inline-block; }}
    #st-a {{ border: 4px solid @TERRA@; color: @TERRA@; background: @IVORY@; }}
    #st-b {{ border: 4px solid @MINTD@; color: @MINTD@; background: #E3F6EE; }}

    .foot {{ position: absolute; left: 24px; bottom: 12px; text-align: left;
             font: 500 28px Outfit; letter-spacing: 0.02em; color: @MUTED@; }}

    /* Sticky note for rule beat: sits cleanly above Buyer B, clear of heads and col-b */
    .note-wrap {{ position: absolute; left: 522px; top: 432px; width: 330px; height: 132px; z-index: 6; opacity: 0; }}
    .note {{ position: absolute; inset: 0; background: @PEACH@; color: @FOREST@; padding: 8px 16px;
             box-shadow: 0 12px 24px rgba(0,0,0,0.28); font: 600 31px/1.28 Caveat; }}
  </style>
  <div id="root" data-composition-id="stage" data-width="@W@" data-height="@H@">
    <div class="ground"></div>
    <div class="sheet-wrap" id="s-paper">
      <div class="sheet">
        <div class="topbar">
          <div class="condo-box" id="condo-box">
            {condo_svg}
            <div class="condo-meta">
              <div class="ct">KL Condo · RM550K</div>
              <div class="cs" id="condo-mth">~RM2,130/mo loan</div>
            </div>
          </div>
          <div class="sal-pill" id="sal-pill" data-layout-allow-occlusion data-layout-allow-overlap>
            <div class="sl" data-layout-allow-occlusion data-layout-allow-overlap>NET PAY</div>
            <div class="sv" data-layout-allow-occlusion data-layout-allow-overlap>RM5,000</div>
          </div>
        </div>
        <div class="rule"></div>
        <div class="vrule"></div>

        <!-- BUYER A -->
        <div class="col" id="col-a">
          <div class="who">
            {person_svg(ORANGE_TEXT, "a")}
            <div>
              <div class="who-tag">Buyer A</div>
              <div class="who-sub">Big car + card</div>
            </div>
          </div>
          <div class="stack">
            <div class="blk car-a" id="a-car"><span>Car loan</span><span>RM1,100</span></div>
            <div class="blk card-a" id="a-card"><span>Credit card</span><span>RM350</span></div>
            <div class="blk home" id="a-home"><span>Condo loan</span><span>RM2,130</span></div>
          </div>
          <div class="tot" id="tot-a">Debts: <b>RM<span id="ta-n">3,580</span>/mo</b></div>
          <div class="dsr-row"><span class="dsr-num" id="dsr-a"><span id="pa-n">72</span>%</span><span class="dsr-lbl">DSR</span></div>
          <div class="meter"><div class="mfill" id="mfill-a"></div></div>
          <div class="stamp" id="st-a">✗ REJECTED</div>
        </div>

        <!-- BUYER B -->
        <div class="col" id="col-b">
          <div class="who">
            {person_svg(MINT_DARK, "b")}
            <div>
              <div class="who-tag">Buyer B</div>
              <div class="who-sub">Lean debt</div>
            </div>
          </div>
          <div class="stack">
            <div class="blk car-b" id="b-car"><span>Car loan</span><span>RM550</span></div>
            <div class="blk card-b" id="b-card"><span>Card debt</span><span>RM0 ✓</span></div>
            <div class="blk home" id="b-home"><span>Condo loan</span><span>RM2,130</span></div>
          </div>
          <div class="tot" id="tot-b">Debts: <b>RM<span id="tb-n">2,680</span>/mo</b></div>
          <div class="dsr-row"><span class="dsr-num" id="dsr-b"><span id="pb-n">54</span>%</span><span class="dsr-lbl">DSR</span></div>
          <div class="meter"><div class="mfill" id="mfill-b"></div></div>
          <div class="stamp" id="st-b">✓ APPROVED</div>
        </div>

        <div class="foot">ILLUSTRATION · GUIDE ONLY</div>
      </div>
    </div>

    <div class="clip" id="rule-note" data-start="{t_v5_debt:.2f}" data-duration="{CLOSE - t_v5_debt:.2f}" data-track-index="0" style="position:absolute;inset:0;pointer-events:none;">
      <div class="note-wrap" id="n-wrap" data-layout-allow-occlusion data-layout-allow-overlap>
        <div class="note">Same RM5,000 pay.<br/>Existing debt<br/>decides the keys.</div>
      </div>
    </div>
  </div>
  <script>
    {JS_HELPERS}
    // Frame 0 holds the complete hook comparison already visible (72% X vs 54% ✓)
    gsap.set("#mfill-a", {{ scaleX: 0.72 }});
    gsap.set("#mfill-b", {{ scaleX: 0.54 }});

    // Beat 1: Hook pulses
    pulse("#sal-pill", {at("vo01", "RM5,000")}, 1.07);
    pulse("#col-a", {t_v1_two}, 1.03);
    pulse("#st-b", {t_v1_app}, 1.12);

    // Beat 2: Condo stake — highlight condo + reset both stacks cleanly to 43% (condo only)
    pulse("#condo-box", {t_v2_condo}, 1.06);
    pulse("#condo-mth", {t_v2_mth}, 1.1);
    tl.to("#a-car, #a-card, #b-car, #b-card, #st-a, #st-b", {{ opacity: 0, duration: 0.25 }}, {t_v2_condo});
    tl.to("#mfill-a, #mfill-b", {{ scaleX: 0.43, duration: 0.35, ease: "power2.out" }}, {t_v2_condo});
    tl.set("#pa-n", {{ textContent: "43" }}, {t_v2_condo + 0.1});
    tl.set("#pb-n", {{ textContent: "43" }}, {t_v2_condo + 0.1});
    tl.set("#ta-n", {{ textContent: "2,130" }}, {t_v2_condo + 0.1});
    tl.set("#tb-n", {{ textContent: "2,130" }}, {t_v2_condo + 0.1});

    // Beat 3: Buyer A breakdown — sync DSR % & bar incrementally with every debt dropped
    tl.to("#col-b", {{ opacity: 0.68, duration: 0.3 }}, {t_v3_start});
    drop("#a-car", {t_v3_car});
    tl.set("#ta-n", {{ textContent: "3,230" }}, {t_v3_car + 0.1});
    count("#pa-n", 43, 65, {t_v3_car}, 0.35);
    tl.to("#mfill-a", {{ scaleX: 0.65, duration: 0.35, ease: "power2.out" }}, {t_v3_car + 0.05});
    drop("#a-card", {t_v3_card});
    tl.set("#ta-n", {{ textContent: "3,580" }}, {t_v3_card + 0.1});
    count("#pa-n", 65, 72, {t_v3_card}, 0.35);
    tl.to("#mfill-a", {{ scaleX: 0.72, duration: 0.35, ease: "power2.out" }}, {t_v3_card + 0.05});
    pulse("#tot-a", {t_v3_debt}, 1.07);
    pulse("#dsr-a", {t_v3_pct}, 1.12);
    stamp("#st-a", {t_v3_rej});

    // Beat 4: Buyer B breakdown — sync DSR % & bar immediately when car drops
    tl.to("#col-a", {{ opacity: 0.68, duration: 0.3 }}, {t_v4_start});
    tl.to("#col-b", {{ opacity: 1, duration: 0.3 }}, {t_v4_start});
    drop("#b-car", {t_v4_car});
    tl.set("#tb-n", {{ textContent: "2,680" }}, {t_v4_car + 0.1});
    count("#pb-n", 43, 54, {t_v4_car}, 0.4);
    tl.to("#mfill-b", {{ scaleX: 0.54, duration: 0.4, ease: "power2.out" }}, {t_v4_car + 0.05});
    pop("#b-card", {t_v4_nocard});
    pulse("#dsr-b", {t_v4_pct}, 1.12);
    stamp("#st-b", {t_v4_app});

    // Beat 5: Contrast both back at 100% + sticky note
    tl.to("#col-a, #col-b", {{ opacity: 1, duration: 0.25 }}, {t_v5_start});
    noteIn("#n-wrap", {t_v5_debt});

    // Exit vertically before end card cuts in (no right-rail smear)
    tl.to("#s-paper, #n-wrap", {{ y: 1500, rotation: 6, duration: 0.36, ease: "power3.in" }}, {CLOSE - 0.38:.2f});

    window.__timelines["stage"] = tl;
  </script>
</template>
"""
    return R(html)


def heads_file() -> str:
    heads = [
        (0.0, LINES["vo02"], "HOME LOANS · ILLUSTRATION", "Same RM5,000 salary.", "only one gets approved"),
        (LINES["vo02"], LINES["vo03"], "ILLUSTRATIVE CONDO", "RM550,000 home", "about RM2,130 a month"),
        (LINES["vo03"], LINES["vo04"], "BUYER A · 72% DSR", "Car + card debt", "pushes past the limit"),
        (LINES["vo04"], LINES["vo05"], "BUYER B · 54% DSR", "Smaller car loan", "keeps the keys open"),
        (LINES["vo05"], CLOSE, "THE DIFFERENCE", "Same pay, same price.", "debt decides it"),
    ]
    groups, js = [], []
    for i, (s, e, lbl, a, b) in enumerate(heads):
        groups.append(
            f'<div class="hg clip" id="h{i}" data-start="{s:.2f}" data-duration="{e - s:.2f}" data-track-index="0">'
            f'<div class="label">{lbl}</div><div class="a">{sp(a)}</div><div class="b">{sp(b)}</div></div>'
        )
        if i > 0:
            js.append(f'words("#h{i}", {s + 0.04:.2f});')
    html = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .hw {{ display: inline-block; }}
    .hg {{ position: absolute; left: 120px; top: 292px; width: 740px; }}
    .label {{ font: 500 28px Outfit; letter-spacing: .12em; color: @PEACH@; text-transform: uppercase; }}
    .a {{ margin-top: 6px; font: 600 60px/1.05 Outfit; letter-spacing: -0.01em; color: @IVORY@; }}
    .b {{ font: italic 500 50px/1.12 Gelasio; color: @PEACH@; margin-top: 4px; }}
  </style>
  <div id="root" data-composition-id="heads" data-width="@W@" data-height="@H@">
    {''.join(groups)}
  </div>
  <script>
    {JS_HELPERS}
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["heads"] = tl;
  </script>
</template>
"""
    return R(html)


def close_file() -> str:
    t_comment = round(at("vo06", "Comment") - CLOSE, 2)
    t_budget = round(at("vo06", "BUDGET") - CLOSE, 2)
    t_logo = round(t_budget + 0.55, 2)
    html = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; }}
    {FONTS}
    .ground {{ position: absolute; inset: 0; background: var(--color-ground, @FOREST@); }}
    .hw {{ display: inline-block; }}
    .label {{ position: absolute; left: 120px; top: 292px; font: 500 28px Outfit; letter-spacing: .12em; color: @PEACH@; text-transform: uppercase; }}
    .head {{ position: absolute; left: 120px; top: 340px; width: 740px; }}
    .a {{ font: 600 64px/1.04 Outfit; letter-spacing: -0.01em; color: @IVORY@; }}
    .b {{ font: italic 500 52px/1.12 Gelasio; color: @PEACH@; margin-top: 6px; }}
    .bullets {{ position: absolute; left: 120px; top: 545px; width: 740px; font: 500 32px/1.55 Outfit; color: @IVORY@; }}
    .li-bad {{ color: @ORANGE@; }}
    .li-good {{ color: @MINT@; }}
    .cta-box {{ position: absolute; left: 120px; top: 765px; width: 740px; height: 146px; background: @ORANGE@;
                border-radius: 6px; padding: 18px 28px; display: flex; flex-direction: column; justify-content: center;
                clip-path: inset(-10% 100% -10% 0); }}
    .cta-main {{ font: 600 52px/1.05 Outfit; color: @FOREST@; }}
    .cta-sub {{ font: 500 28px/1.2 Outfit; color: @FOREST@; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="close" data-width="@W@" data-height="@H@">
    <div class="ground"></div>
    <div class="label">CHECK BEFORE YOU BOOK</div>
    <div class="head" id="c-head">
      <div class="a">Same RM5,000 pay.</div>
      <div class="b">{sp("Debt decides the keys.")}</div>
    </div>
    <div class="bullets">
      <div class="li li-bad">✗ High car + card debt cuts loans</div>
      <div class="li li-good">✓ Lean commitments keep options open</div>
      <div class="li">Illustration only · Banks assess differently</div>
    </div>
    <div class="cta-box" id="c-cta">
      <div class="cta-main" id="c-ctat">Comment "BUDGET"</div>
      <div class="cta-sub">Get KL condos that fit your salary</div>
    </div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:120px;top:955px;width:420px;height:84px;opacity:0" alt="Senang Homes"/>
  </div>
  <script>
    {JS_HELPERS}
    words("#c-head .b", 0.04);
    tl.fromTo(".bullets .li", {{ opacity: 0, x: -24 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: "expo.out", stagger: 0.14 }}, 0.2);
    reveal("#c-cta", {max(0.18, t_comment):.2f}, 0.38);
    pulse("#c-ctat", {max(0.55, t_budget):.2f}, 1.07);
    tl.fromTo("#c-logo", {{ opacity: 0, x: -36 }}, {{ opacity: 1, x: 0, duration: 0.45, ease: "expo.out" }}, {max(0.75, t_logo):.2f});
    window.__timelines["close"] = tl;
  </script>
</template>
"""
    return R(html)


def caption_groups():
    groups = []
    for vid in IDS:
        s = LINES[vid]
        words = WORDS[vid]
        cur = []
        for i, w in enumerate(words):
            text = w["text"]
            cur.append((text, s + w["start"], s + w["end"]))
            nxt = words[i + 1] if i + 1 < len(words) else None
            pause = nxt is not None and nxt["start"] - w["end"] >= 0.15
            if (text[-1] in ".?!:," and len(cur) >= 2) or len(cur) == 4 or pause or nxt is None:
                if len(cur) == 1 and groups and groups[-1][2][-1][2] > s:
                    prev = groups.pop()
                    cur = prev[2] + cur
                groups.append((cur[0][1], cur[-1][2], cur))
                cur = []
    return groups


def captions_file() -> str:
    groups = caption_groups()
    html, js = [], []
    for gi, (gs, ge, words) in enumerate(groups):
        end = max(ge + 0.14, gs + 0.55)
        if gi + 1 < len(groups):
            end = min(end, groups[gi + 1][0])
        spans = "".join(f'<span class="w" id="cw{gi}-{wi}">{t}</span> ' for wi, (t, _, _) in enumerate(words))
        html.append(f'<div class="g clip" id="cg{gi}" data-start="{gs:.2f}" data-duration="{end - gs:.2f}" data-track-index="0">{spans.strip()}</div>')
        for wi, (_, ws, _) in enumerate(words):
            next_ws = words[wi + 1][1] if wi + 1 < len(words) else end
            js.append(f'tl.set("#cw{gi}-{wi}", {{ color: "{PEACH}" }}, {ws:.2f});')
            js.append(f'tl.set("#cw{gi}-{wi}", {{ color: "{IVORY}" }}, {min(end, next_ws):.2f});')
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .g {{ position: absolute; left: 120px; width: 740px; top: 1098px; text-align: center; font: 600 44px/1.16 Outfit; color: @IVORY@; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="@W@" data-height="@H@">
    {chr(10).join('    ' + h for h in html)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
""")


def index_file() -> str:
    sfx = [
        (at("vo01", "approved"), "pop", 0.24, 0.40),
        (at("vo02", "illustrative"), "click-soft", 0.26, 0.36),
        (at("vo02", "RM2,130"), "pop", 0.22, 0.40),
        (LINES["vo03"], "whoosh-short", 0.20, 0.57),
        (at("vo03", "RM1,100"), "click-soft", 0.24, 0.36),
        (at("vo03", "RM350"), "click-soft", 0.24, 0.36),
        (at("vo03", "Rejected"), "impact-bass-1", 0.30, 1.20),
        (LINES["vo04"], "whoosh-short", 0.20, 0.57),
        (at("vo04", "RM550"), "click-soft", 0.24, 0.36),
        (at("vo04", "Approved"), "pop", 0.28, 0.40),
        (at("vo05", "existing"), "whoosh-short", 0.20, 0.57),
        (CLOSE, "whoosh", 0.24, 0.57),
        (at("vo06", '"BUDGET"'), "impact-bass-2", 0.28, 1.50),
    ]
    hosts = [
        f'      <div id="stage" data-composition-id="stage" data-composition-src="compositions/stage.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>',
        f'      <div id="heads" data-composition-id="heads" data-composition-src="compositions/heads.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="2" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:3"></div>',
        f'      <div id="close" data-composition-id="close" data-composition-src="compositions/close.html" data-start="{CLOSE:.2f}" data-duration="{FILM - CLOSE:.2f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:2"></div>',
        f'      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{FILM}" data-track-index="4" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:5"></div>',
    ]
    audio = [
        f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.13" data-fade-in="0.25" data-fade-out="2.0"></audio>'
    ]
    for i, vid in enumerate(IDS):
        audio.append(f'      <audio id="{vid}" class="clip" src="assets/vo/{vid}.wav" data-start="{LINES[vid]:.2f}" data-track-index="{10 + i}" data-volume="1"></audio>')
    for i, (t, name, vol, dur) in enumerate(sfx):
        audio.append(f'      <audio id="sfx{i:02d}" class="clip" src="assets/sfx/{name}.mp3" data-start="{t:.2f}" data-duration="{dur:.2f}" data-track-index="{30 + i}" data-volume="{vol}"></audio>')

    vars_json = json.dumps([
        {"id": "color-ground", "type": "color", "label": "Background", "default": FOREST},
        {"id": "color-ink", "type": "color", "label": "Text", "default": IVORY},
        {"id": "color-accent", "type": "color", "label": "Accent", "default": ORANGE},
        {"id": "font-display", "type": "string", "label": "Display font", "default": "Outfit"},
    ])
    return f"""<!doctype html>
<html lang="en" data-composition-variables='{vars_json}'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root {{
        --color-ground: {FOREST};
        --color-ink: {IVORY};
        --color-accent: {ORANGE};
        --font-display: "Outfit", sans-serif;
      }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: var(--color-ground); }}
      #root {{ position: relative; width: 100%; height: 100%; background: var(--color-ground); }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="{W}" data-height="{H}">
{chr(10).join(hosts)}
{chr(10).join(audio)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""


if __name__ == "__main__":
    COMP.mkdir(exist_ok=True)
    (COMP / "stage.html").write_text(stage_file(), encoding="utf-8")
    (COMP / "heads.html").write_text(heads_file(), encoding="utf-8")
    (COMP / "close.html").write_text(close_file(), encoding="utf-8")
    (COMP / "captions.html").write_text(captions_file(), encoding="utf-8")
    (ROOT / "index.html").write_text(index_file(), encoding="utf-8")
    print(f"Built same-salary-two-buyers: FILM={FILM}s, CLOSE={CLOSE}s, captions={len(caption_groups())}")
