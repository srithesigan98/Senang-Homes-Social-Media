#!/usr/bin/env python3
"""Writes the "Off-plan or completed?" reel (format: formats/animated-explainer.yaml, more-motion variant).

    kokoro-venv python tools/align.py && python tools/whisper_align.py && kokoro-venv python tools/build.py

Stage: one ivory fact sheet that swaps nine drawn panels (tower, floor plan, size ruler, ceiling heights, facilities,
skyline, two distance charts, handover timeline). Below it a drawn mascot presents: mouth shapes follow the narration
audio (RMS envelope -> 4 mouth shapes), blinks, head tilt and a pointing arm on every line. A big-number badge sits
beside the mascot. Every number comes from campaigns/oneseputeh.yaml (developer sales kit). No prices, no short stays.
Times are absolute seconds from assets/vo/*.words.json + the wav lengths, looked up by word with at().
"""
from __future__ import annotations

import json
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(sys.argv[0]).resolve().parent.parent   # the project being built: other videos' build_v2.py import this file
COMP = ROOT / "compositions"
W, H = 1080, 1920
GAP = 0.35

FOREST, IVORY, PEACH, TERRA, ORANGE, BEIGE, MUTED = (
    "#142E2B", "#F3F0E7", "#FFAA78", "#9A3418", "#F87947", "#E5DED0", "#5B6B66")
ORANGE_TEXT = "#B5531C"
COLORS = {"@FOREST@": FOREST, "@IVORY@": IVORY, "@PEACH@": PEACH, "@TERRA@": TERRA, "@ORANGE@": ORANGE,
          "@BEIGE@": BEIGE, "@MUTED@": MUTED, "@OTEXT@": ORANGE_TEXT, "@W@": str(W), "@H@": str(H)}


def R(s: str) -> str:
    for k, v in COLORS.items():
        s = s.replace(k, v)
    return s


def wav_len(vid: str) -> float:
    with wave.open(str(ROOT / f"assets/vo/{vid}.wav")) as w:
        return w.getnframes() / w.getframerate()


IDS = [f"vo{i:02d}" for i in range(1, 11)]
DUR = {v: wav_len(v) for v in IDS}
LINES, t = {}, 0.30
for v in IDS:
    LINES[v] = round(t, 2)
    t += DUR[v] + GAP
CLOSE = round(LINES["vo10"] - 0.62, 2)
FILM = round(LINES["vo10"] + DUR["vo10"] + 2.3, 1)
WORDS = {v: json.loads((ROOT / f"assets/vo/{v}.words.json").read_text()) for v in IDS}
END = {v: LINES[v] + DUR[v] for v in IDS}


def at(vid: str, word: str, n: int = 0) -> float:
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
    const pulse = (sel, t, s = 1.08) => tl.to(sel, { keyframes: [{ scale: s, duration: 0.14, ease: "power2.out" }, { scale: 1, duration: 0.3, ease: "power2.inOut" }] }, t);
    const count = (sel, from, to, t, d) => tl.fromTo(sel, { textContent: from }, { textContent: to, duration: d, ease: "power2.out", snap: { textContent: 1 }, immediateRender: false }, t);
    const grow = (sel, t, d = 0.8, axis = "scaleY", origin = "50% 100%") => tl.fromTo(sel, { [axis]: 0 }, { [axis]: 1, duration: d, ease: "power3.out", transformOrigin: origin, immediateRender: false }, t);
    const draw = (sel, t, d = 0.9) => tl.fromTo(sel, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut", immediateRender: false }, t);
"""

CSS = FONTS + ".ground { position: absolute; inset: 0; background: @FOREST@; } .hw { display: inline-block; }"


def sp(text: str) -> str:
    return " ".join(f'<span class="hw">{w}</span>' for w in text.split())


# ---------------------------------------------------------------- panels (sheet-local, 760 x 600 content area)
def floor_lines(x0, x1, top, bot, n):
    fh = (bot - top) / n
    return "".join(f'<line x1="{x0}" x2="{x1}" y1="{bot - i * fh:.1f}" y2="{bot - i * fh:.1f}"/>' for i in range(1, n))


WIN = "".join(f'<rect x="{512 + c * 46}" y="{116 + r * 64}" width="30" height="40" fill="{ORANGE}"/>' for r in range(6) for c in range(4))
STAIRS = "".join(
    f'<div class="stp{" hot" if i == 3 else ""}" id="p2s{i}" style="left:{30 + i * 180}px;height:{120 + i * 110}px">{t}</div>'
    for i, t in enumerate(["SIGN", "FRAME", "FINISH", "KEYS"]))
SEGS = "".join(f'<div class="seg" id="p3s{i}" style="bottom:{i * 25}%"></div>' for i in range(4))
COINS = "".join(f'<div class="coin" style="left:{60 + i * 135}px"></div>' for i in range(5))

PANELS = f"""
<div class="panel" id="p1">
  <svg class="full" viewBox="0 0 760 600"><line x1="20" x2="740" y1="520" y2="520" stroke="@FOREST@" stroke-width="5"/>
    <g id="p1L"><rect x="70" y="170" width="200" height="350" fill="none" stroke="@FOREST@" stroke-width="6" stroke-dasharray="14 10"/>
      <g stroke="@FOREST@" stroke-opacity=".35" stroke-width="2">{floor_lines(70, 270, 170, 520, 7)}</g>
      <g stroke="@FOREST@" stroke-width="6" fill="none"><line x1="300" x2="300" y1="520" y2="90"/><line x1="170" x2="340" y1="90" y2="90"/><line x1="200" x2="200" y1="90" y2="150"/></g></g>
    <g id="p1R"><rect x="500" y="90" width="200" height="430" fill="@FOREST@"/>{WIN}</g></svg>
  <div class="cap" id="p1c1" style="left:70px;top:545px">OFF-PLAN</div><div class="cap" id="p1c2" style="left:500px;top:545px">COMPLETED</div>
</div>
<div class="panel" id="p2">{STAIRS}<div class="cap" id="p2c" style="left:30px;top:550px">PAY AS IT BUILDS</div></div>
<div class="panel" id="p3">
  <div class="vault">{SEGS}</div><div class="cap" style="left:60px;top:520px">LOAN RELEASED</div>
  <div class="chip" id="p3c1" style="left:340px;top:150px">INTEREST</div><div class="tag" id="p3c2" style="left:340px;top:250px">ON RELEASED ONLY</div>
</div>
<div class="panel" id="p4">
  <div class="tline" id="p4l"></div><div class="seg2" id="p4seg"></div>
  <div class="flag" id="p4f1" style="left:50px;top:190px">LOAN STARTS</div><div class="chip" id="p4f2" style="left:590px;top:180px">KEYS</div>
  <div class="cap" id="p4cap" style="left:130px;top:340px">YOU PAY INTEREST</div>
  <div class="tag" id="p4tag" style="left:60px;top:440px">DIBS<span class="strike" id="p4st"></span></div><div class="cap" id="p4c2" style="left:250px;top:450px">SCRAPPED 2014</div>
</div>
<div class="panel" id="p5">
  <div class="row" id="p5r1" style="top:50px">THE VIEW<i>✓</i></div><div class="row" id="p5r2" style="top:200px">THE FINISHING<i>✓</i></div><div class="row" id="p5r3" style="top:350px">THE SURROUNDINGS<i>✓</i></div>
</div>
<div class="panel" id="p6">
  <div class="cap" style="left:40px;top:140px">LOAN DRAWN</div><div class="trk"><div class="fillb" id="p6f"></div></div>
  <div class="chip" id="p6c1" style="left:40px;top:380px">NO STAGE BILLING</div><div class="chip" id="p6c2" style="left:40px;top:470px">NO WAITING</div>
</div>
<div class="panel" id="p7">
  <div class="cap" id="p7c" style="left:40px;top:120px">PAYMENTS SPREAD OVER THE BUILD</div>
  <div class="tline" id="p7l" style="top:290px"></div>{COINS}
  <div class="flag" id="p7f" style="left:400px;top:400px">KEYS: YEARS AWAY</div>
</div>
<div class="panel" id="p8">
  <div class="row big" id="p8r1" style="top:80px">HOUSING LICENCE<i>✓</i></div><div class="row big" id="p8r2" style="top:290px">TRACK RECORD<i>✓</i></div>
</div>
<div class="panel" id="p9">
  <div class="card" id="p9a" style="top:50px"><small>NEED KEYS SOON?</small>COMPLETED</div>
  <div class="card hot" id="p9b" style="top:300px"><small>TIME TO BUILD SAVINGS?</small>OFF-PLAN<em>with a developer you trust</em></div>
</div>
"""

SHEET_CSS = """
    .sheet-wrap { position: absolute; left: 120px; top: 470px; width: 840px; height: 710px; }
    .sheet { position: absolute; inset: 0; background: @IVORY@; color: @FOREST@; box-shadow: 0 24px 48px rgba(0,0,0,.35); overflow: hidden; }
    .hdr { position: absolute; left: 0; right: 0; top: 16px; text-align: center; font: 600 28px Outfit; letter-spacing: .14em; }
    .rule { position: absolute; left: 40px; right: 40px; top: 58px; height: 0; border-top: 3px dotted #B9B2A3; }
    .panel { position: absolute; left: 40px; top: 90px; width: 760px; height: 600px; opacity: 0; }
    #p1 { opacity: 1; }
    .full { position: absolute; inset: 0; width: 760px; height: 600px; overflow: visible; }
    .cap { position: absolute; font: 500 28px Outfit; letter-spacing: .12em; color: @MUTED@; white-space: nowrap; }
    .tag { position: absolute; padding: 8px 18px; border: 5px solid @OTEXT@; border-radius: 8px; color: @OTEXT@; font: 600 34px Outfit; letter-spacing: .06em; white-space: nowrap; }
    .chip { position: absolute; padding: 10px 24px; background: @FOREST@; color: @IVORY@; border-radius: 40px; font: 600 34px Outfit; white-space: nowrap; }
    .flag { position: absolute; padding: 8px 18px; background: @OTEXT@; color: @IVORY@; font: 600 28px Outfit; letter-spacing: .06em; white-space: nowrap; }
    .stp { position: absolute; bottom: 60px; width: 170px; background: @FOREST@; color: @IVORY@; font: 600 34px Outfit; text-align: center; padding-top: 16px; transform-origin: 50% 100%; }
    .stp.hot { background: @ORANGE@; color: @FOREST@; }
    .vault { position: absolute; left: 60px; top: 40px; width: 230px; height: 460px; border: 6px solid @FOREST@; }
    .seg { position: absolute; left: 0; right: 0; height: 25%; background: @ORANGE@; border-top: 4px solid @FOREST@; transform-origin: 50% 100%; }
    .tline { position: absolute; left: 40px; top: 260px; width: 700px; height: 8px; background: @FOREST@; transform-origin: 0 50%; }
    .seg2 { position: absolute; left: 100px; top: 244px; width: 520px; height: 40px; background: @ORANGE@; opacity: .9; transform-origin: 0 50%; }
    .strike { position: absolute; left: -8px; right: -8px; top: 50%; height: 6px; background: @TERRA@; transform-origin: 0 50%; }
    .row { position: absolute; left: 40px; width: 680px; height: 110px; border: 6px solid @FOREST@; display: flex; align-items: center; padding-left: 32px; font: 600 46px Outfit; letter-spacing: .04em; }
    .row.big { height: 150px; font-size: 52px; }
    .row i { position: absolute; right: 28px; font-style: normal; color: @OTEXT@; font-size: 64px; }
    .trk { position: absolute; left: 40px; top: 210px; width: 680px; height: 90px; border: 6px solid @FOREST@; }
    .fillb { position: absolute; inset: 0; background: @ORANGE@; transform-origin: 0 50%; }
    .coin { position: absolute; top: 255px; width: 70px; height: 70px; border-radius: 35px; background: @ORANGE@; border: 5px solid @FOREST@; }
    .card { position: absolute; left: 40px; width: 680px; height: 220px; background: @FOREST@; color: @IVORY@; padding: 28px 36px; font: 600 70px/1.1 Outfit; }
    .card.hot { background: @ORANGE@; color: @FOREST@; }
    .card small { display: block; font: 500 28px Outfit; letter-spacing: .14em; color: @PEACH@; margin-bottom: 8px; }
    .card.hot small { color: @FOREST@; }
    .card em { display: block; font: italic 500 34px Gelasio; margin-top: 4px; }
"""


def title_file() -> str:
    sc = [("p1", 0.0), ("p2", LINES["vo02"]), ("p3", LINES["vo03"]), ("p4", LINES["vo04"]), ("p5", LINES["vo05"]),
          ("p6", LINES["vo06"]), ("p7", LINES["vo07"]), ("p8", LINES["vo08"]), ("p9", LINES["vo09"])]
    J = []
    for i, (pid, s) in enumerate(sc):
        d = (sc[i + 1][1] if i + 1 < len(sc) else CLOSE) - s
        J.append(f'tl.fromTo("#s-paper", {{ scale: 1, rotation: {(-0.6, 0.5)[i % 2]} }}, {{ scale: 1.035, rotation: {(0.5, -0.6)[i % 2]}, duration: {d:.2f}, ease: "none", immediateRender: false }}, {s:.2f});')
        if i:
            prev = sc[i - 1][0]
            J.append(f'tl.to("#{prev}", {{ opacity: 0, x: -140, scale: 1.05, duration: 0.35, ease: "power2.in" }}, {s - 0.02:.2f});')
            J.append(f'tl.fromTo("#{pid}", {{ opacity: 0, x: 160, scale: 0.92 }}, {{ opacity: 1, x: 0, scale: 1, duration: 0.55, ease: "expo.out", immediateRender: false }}, {s + 0.12:.2f});')
    J.append(f'tl.to("#p9", {{ opacity: 0, duration: 0.2 }}, {CLOSE});')
    wipe = lambda sel, t, d=1.0: f'tl.fromTo("{sel}", {{ clipPath: "inset(100% 0 0 0)" }}, {{ clipPath: "inset(0% 0 0 0)", duration: {d}, ease: "power2.out" }}, {t});'
    sx = lambda sel, t, d=0.7: f'tl.fromTo("{sel}", {{ scaleX: 0 }}, {{ scaleX: 1, duration: {d}, ease: "power2.inOut" }}, {t});'
    sy = lambda sel, t, d=0.6: f'tl.fromTo("{sel}", {{ scaleY: 0 }}, {{ scaleY: 1, duration: {d}, ease: "back.out(1.4)" }}, {t});'
    J += [f'pulse("#s-paper", {at("vo01", "Off-plan")}, 1.03);', f'pulse("#hdr", {at("vo01", "Same")}, 1.08);',
          wipe("#p1L", at("vo01", "Off-plan"), 1.1), wipe("#p1R", at("vo01", "completed"), 1.1),
          f'pop("#p1c1", {at("vo01", "Off-plan")}); pop("#p1c2", {at("vo01", "completed")});']
    for i in range(4):
        J.append(sy(f"#p2s{i}", round(at("vo02", "sign") + i * 0.85, 2), 0.6))
    J.append(f'pop("#p2c", {at("vo02", "stages")});')
    for i in range(4):
        J.append(sy(f"#p3s{i}", round(at("vo03", "releases") + i * 0.9, 2), 0.5))
    J += [f'pop("#p3c1", {at("vo03", "interest")}); pop("#p3c2", {at("vo03", "only")});']
    J += [sx("#p4l", at("vo04", "So"), 0.7), f'pop("#p4f1", {at("vo04", "start")});',
          sx("#p4seg", at("vo04", "start"), 1.3), f'pop("#p4cap", {at("vo04", "paying")});',
          f'pop("#p4f2", {at("vo04", "keys")});', f'pop("#p4tag", {at("vo04", "old")});',
          sx("#p4st", at("vo04", "scrapped"), 0.35), f'pop("#p4c2", {at("vo04", "scrapped")});']
    J += [f'pop("#p5r1", {at("vo05", "view")}); pop("#p5r2", {at("vo05", "finishing")}); pop("#p5r3", {at("vo05", "surroundings")});']
    J += [sx("#p6f", at("vo06", "drawn"), 0.5), f'pop("#p6c1", {at("vo06", "stage")}); pop("#p6c2", {at("vo06", "waiting")});']
    J += [sx("#p7l", at("vo07", "spreads"), 0.6), f'pop(".coin", {at("vo07", "payments")}, 0.45);',
          f'pop("#p7c", {at("vo07", "spreads")}); pop("#p7f", {at("vo07", "years")});']
    J += [f'pop("#p8r1", {at("vo08", "licence")}); pop("#p8r2", {at("vo08", "record")});']
    J += [f'pop("#p9a", {at("vo09", "Go")}); pop("#p9b", {at("vo09", "Have")});']
    J.append(f'tl.to("#s-paper", {{ y: 2000, rotation: 9, duration: 0.45, ease: "power3.in" }}, {CLOSE});')
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    {CSS}
    {SHEET_CSS}
  </style>
  <div id="root" data-composition-id="title" data-width="@W@" data-height="@H@">
    <div class="ground"></div>
    <div class="sheet-wrap" id="s-paper"><div class="sheet">
      <div class="hdr" id="hdr">OFF-PLAN VS COMPLETED</div><div class="rule"></div>
      {PANELS}
    </div></div>
  </div>
  <script>
    {JS_HELPERS}
    {chr(10).join("    " + j for j in J)}
    window.__timelines["title"] = tl;
  </script>
</template>
""")


# ---------------------------------------------------------------- mascot + number badge (bottom third)
def mouth_events():
    """RMS envelope of each line -> mouth shape 0..3 (closed, small, mid, wide), min dwell 80 ms."""
    ev = []
    for vid in IDS:
        with wave.open(str(ROOT / f"assets/vo/{vid}.wav")) as w:
            sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
            raw = np.frombuffer(w.readframes(n), dtype=np.int16 if sw == 2 else np.int32).astype(np.float32)
        if ch > 1:
            raw = raw.reshape(-1, ch).mean(1)
        hop = int(sr * 0.04)
        rms = np.array([np.sqrt(np.mean(raw[i:i + hop] ** 2)) for i in range(0, len(raw) - hop, hop)])
        top = np.percentile(rms, 95) or 1.0
        lv = np.clip(rms / top, 0, 1.2)
        shape = np.where(lv < 0.10, 0, np.where(lv < 0.32, 1, np.where(lv < 0.62, 2, 3)))
        last, held = -1, 0
        for i, s in enumerate(shape):
            if s != last and (held >= 2 or last == -1):
                ev.append((round(LINES[vid] + i * 0.04, 2), int(s))); last, held = s, 0
            held += 1
        ev.append((round(END[vid], 2), 0))
    return ev


BADGES = [
    ("vo01", "TWO WAYS TO BUY", "2", 150), ("vo02", "OFF-PLAN: YOU PAY IN", "Stages", 120),
    ("vo03", "LOAN INTEREST ON", "Released only", 64), ("vo04", "DEVELOPER-PAID INTEREST", "Scrapped 2014", 70),
    ("vo05", "SEE BEFORE YOU BUY", "Real home", 90), ("vo06", "COMPLETED LOAN", "One go", 140),
    ("vo07", "OFF-PLAN KEYS", "Years away", 90), ("vo08", "CHECK THE", "Licence", 120),
    ("vo09", "DECIDE BY", "Timing", 130),
]

MASCOT_SVG = """
<svg id="mas" viewBox="0 0 400 540" width="400" height="540" style="position:absolute;left:40px;top:1380px;overflow:visible">
  <g id="mbody">
    <g id="marm"><line x1="338" y1="420" x2="338" y2="540" stroke="@ORANGE@" stroke-width="44" stroke-linecap="round"/><circle cx="338" cy="548" r="26" fill="@PEACH@"/></g>
    <path d="M30 540 V440 Q30 372 110 356 L290 356 Q370 372 370 440 V540 Z" fill="@ORANGE@"/>
    <path d="M150 356 L200 410 L250 356 Z" fill="@IVORY@"/>
    <rect x="170" y="296" width="60" height="70" rx="22" fill="#E58E5E"/>
    <g id="mhead">
      <ellipse cx="200" cy="190" rx="98" ry="108" fill="@PEACH@" stroke="@IVORY@" stroke-width="6"/>
      <path d="M100 170 Q100 70 200 66 Q300 70 300 170 Q270 120 200 118 Q130 120 100 170 Z" fill="#7A3E1D"/>
      <circle cx="150" cy="224" r="16" fill="@TERRA@" opacity=".22"/><circle cx="250" cy="224" r="16" fill="@TERRA@" opacity=".22"/>
      <path d="M140 160 Q160 148 178 158" stroke="#7A3E1D" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M222 158 Q240 148 260 160" stroke="#7A3E1D" stroke-width="7" fill="none" stroke-linecap="round"/>
      <g id="meyes"><ellipse cx="160" cy="190" rx="13" ry="16" fill="@FOREST@"/><ellipse cx="240" cy="190" rx="13" ry="16" fill="@FOREST@"/>
        <circle cx="164" cy="184" r="4.5" fill="@IVORY@"/><circle cx="244" cy="184" r="4.5" fill="@IVORY@"/></g>
      <path d="M198 200 Q190 222 202 226" stroke="#E58E5E" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g id="mm0"><path d="M176 252 Q200 262 224 252" stroke="@FOREST@" stroke-width="6" fill="none" stroke-linecap="round"/></g>
      <g id="mm1"><ellipse cx="200" cy="254" rx="16" ry="7" fill="@FOREST@"/></g>
      <g id="mm2"><ellipse cx="200" cy="256" rx="22" ry="13" fill="@FOREST@"/><ellipse cx="200" cy="263" rx="12" ry="5" fill="@TERRA@"/></g>
      <g id="mm3"><ellipse cx="200" cy="260" rx="26" ry="22" fill="@FOREST@"/><ellipse cx="200" cy="272" rx="15" ry="8" fill="@TERRA@"/><rect x="182" y="240" width="36" height="8" rx="3" fill="@IVORY@"/></g>
    </g>
  </g>
</svg>
"""


def mascot_file() -> str:
    J = ['gsap.set("#mm1, #mm2, #mm3", { opacity: 0 });', 'gsap.set("#marm", { svgOrigin: "338 420", rotation: 0 });',
         'gsap.set("#mhead", { svgOrigin: "200 300" }); gsap.set("#meyes", { svgOrigin: "200 190" });',
         'gsap.set("#mbody", { svgOrigin: "200 540" });']
    prev = 0
    for t_, s in mouth_events():
        if s != prev:
            J.append(f'tl.set("#mm{prev}", {{ opacity: 0 }}, {t_}); tl.set("#mm{s}", {{ opacity: 1 }}, {t_});')
            prev = s
    J.append(f'tl.to("#mbody", {{ scaleY: 1.012, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: {int(FILM / 1.1)} }}, 0);')
    b = 1.6
    while b < FILM - 0.3:
        J.append(f'tl.to("#meyes", {{ scaleY: 0.1, duration: 0.07, yoyo: true, repeat: 1 }}, {b:.2f});')
        b += 3.1 if int(b) % 2 else 2.7
    tilts = [-5, 4, -4, 5, -4, 4, -5, 4, -3, 0]
    for i, vid in enumerate(IDS):
        s, e = LINES[vid], END[vid]
        J.append(f'tl.to("#mhead", {{ rotation: {tilts[i]}, y: -6, duration: 0.35, ease: "power2.out" }}, {s:.2f}); tl.to("#mhead", {{ rotation: {-tilts[i] // 2}, y: 0, duration: {max(e - s - 0.4, 0.3):.2f}, ease: "sine.inOut" }}, {s + 0.35:.2f});')
        if i < 9:
            J.append(f'tl.to("#marm", {{ rotation: -165, duration: 0.45, ease: "back.out(1.5)" }}, {s + 0.1:.2f}); tl.to("#marm", {{ rotation: -150, duration: {max(e - s - 0.9, 0.3):.2f}, ease: "sine.inOut" }}, {s + 0.55:.2f}); tl.to("#marm", {{ rotation: 0, duration: 0.35, ease: "power2.in" }}, {e - 0.3:.2f});')
    J.append(f'tl.to("#mas", {{ y: 80, scale: 0.9, duration: 0.5, ease: "power2.in", transformOrigin: "50% 100%" }}, {CLOSE});')
    badges, bj = [], []
    for i, (vid, lab, txt, fs) in enumerate(BADGES):
        s = 0.0 if i == 0 else LINES[vid]
        e = LINES[IDS[i + 1]] if i + 1 < 9 else CLOSE
        badges.append(f'<div class="bd" id="b{i}"><div class="bl">{lab}</div><div class="bv" style="font-size:{fs}px">{txt}</div></div>')
        frm = 'opacity: 1, y: 0, scale: 1' if i == 0 else 'opacity: 0, y: 40, scale: 0.8'
        bj.append(f'tl.fromTo("#b{i}", {{ {frm} }}, {{ opacity: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.8)", immediateRender: false }}, {s + 0.2:.2f}); tl.to("#b{i}", {{ opacity: 0, y: -30, duration: 0.25 }}, {e - 0.05:.2f});')
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .bd {{ position: absolute; left: 470px; top: 1440px; width: 540px; opacity: 0; }}
    #b0 {{ opacity: 1; }}
    .bl {{ font: 500 28px Outfit; letter-spacing: .14em; color: @PEACH@; }}
    .bv {{ font-family: Outfit; font-weight: 600; line-height: 1.1; color: @IVORY@; letter-spacing: -0.02em; white-space: nowrap; }}
  </style>
  <div id="root" data-composition-id="mascot" data-width="@W@" data-height="@H@">
    {MASCOT_SVG}
    {''.join(badges)}
  </div>
  <script>
    {JS_HELPERS}
    {chr(10).join("    " + j for j in J + bj)}
    window.__timelines["mascot"] = tl;
  </script>
</template>
""")


# ---------------------------------------------------------------- headlines
HEADS = [
    (0.0, LINES["vo02"], "Off-plan", "or completed?"),
    (LINES["vo02"], LINES["vo03"], "Off-plan", "pay in stages"),
    (LINES["vo03"], LINES["vo04"], "Loan released", "in stages too"),
    (LINES["vo04"], LINES["vo05"], "Interest starts", "before your keys"),
    (LINES["vo05"], LINES["vo06"], "Completed", "see the real home"),
    (LINES["vo06"], LINES["vo07"], "Completed", "loan in one go"),
    (LINES["vo07"], LINES["vo08"], "Off-plan", "keys are years away"),
    (LINES["vo08"], LINES["vo09"], "Check the", "developer"),
    (LINES["vo09"], CLOSE, "Which suits", "your timing?"),
]
HEAD_LABEL = "Off-plan vs completed · Malaysia"


def heads_file() -> str:
    groups, js = [], []
    for i, (s, e, a, b) in enumerate(HEADS):
        groups.append(f'<div class="hg clip" id="h{i}" data-start="{s}" data-duration="{e - s:.2f}" data-track-index="0">'
                      f'<div class="label">{HEAD_LABEL}</div><div class="a">{sp(a)}</div><div class="b">{sp(b)}</div></div>')
        if i:
            js.append(f'words("#h{i}", {s + 0.05:.2f});')
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .hw {{ display: inline-block; }}
    .hg {{ position: absolute; left: 75px; top: 205px; width: 930px; }}
    .label {{ font: 500 28px Outfit; letter-spacing: .16em; color: @PEACH@; text-transform: uppercase; }}
    .a {{ margin-top: 12px; font: 600 84px/1 Outfit; letter-spacing: -0.01em; color: @IVORY@; }}
    .b {{ font: italic 500 72px/1.15 Gelasio; color: @PEACH@; margin-top: 6px; }}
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
""")


# ---------------------------------------------------------------- end card
def close_file() -> str:
    tt = lambda a: f"{a - CLOSE:.2f}"
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; }}
    {CSS}
    .label {{ position: absolute; left: 75px; top: 205px; font: 500 28px Outfit; letter-spacing: .16em; color: @PEACH@; text-transform: uppercase; }}
    .head {{ position: absolute; left: 75px; top: 257px; width: 930px; }}
    .a {{ font: 600 84px/1 Outfit; letter-spacing: -0.01em; color: @IVORY@; }}
    .b {{ font: italic 500 72px/1.15 Gelasio; color: @PEACH@; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="close" data-width="@W@" data-height="@H@">
    <div class="label">{HEAD_LABEL}</div>
    <div class="head" id="c-head"><div class="a">{sp("Off-plan or")}</div><div class="b">{sp("completed?")}</div></div>
    <div id="c-list" style="position:absolute;left:75px;top:520px;font:500 40px/1.5 Outfit;color:@IVORY@">
      <div class="li">Off-plan: pay in stages, keys come later</div><div class="li">Completed: see it, loan in one go</div><div class="li">Check the licence and track record</div><div class="li">Pick what fits your timing</div></div>
    <div id="c-cta" style="position:absolute;left:75px;top:860px;width:800px;height:130px;background:@ORANGE@;display:flex;align-items:center;padding-left:40px;font:600 62px Outfit;color:@FOREST@"><span id="c-ctat" style="display:inline-block">Comment "HOME"</span></div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:62px;top:1030px;width:500px;height:100px" alt="Senang Homes"/>
  </div>
  <script>
    {JS_HELPERS}
    words("#c-head", 0.3);
    tl.fromTo("#c-list .li", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out", stagger: 0.15 }}, 0.6);
    reveal("#c-cta", {tt(at('vo10', 'Comment'))}, 0.45);
    tl.fromTo("#c-ctat", {{ scale: 1 }}, {{ keyframes: [{{ scale: 1.1, duration: 0.12, ease: "power2.out" }}, {{ scale: 1, duration: 0.3, ease: "power2.inOut" }}] }}, {tt(at('vo10', 'HOME'))});
    tl.fromTo("#c-logo", {{ opacity: 0, x: -70 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }}, {tt(at('vo10', 'both') + 0.4)});
    window.__timelines["close"] = tl;
  </script>
</template>
""")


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
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .g {{ position: absolute; left: 90px; right: 90px; top: 1205px; text-align: center; font: 600 54px/1.15 Outfit; color: @IVORY@; }}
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


# ---------------------------------------------------------------- sound
def sfx():
    out = [(LINES[v] - 0.02, "whoosh-short", 0.2, 0.57) for v in IDS[1:9]]
    out += [(at("vo01", "Off-plan"), "pop", 0.22, 0.4), (at("vo01", "completed"), "pop", 0.22, 0.4),
            (at("vo02", "sign"), "click-soft", 0.24, 0.36), (at("vo02", "stages"), "click-soft", 0.24, 0.36),
            (at("vo03", "releases"), "click-soft", 0.24, 0.36), (at("vo03", "only"), "pop", 0.22, 0.4),
            (at("vo04", "start"), "whoosh", 0.18, 0.57), (at("vo04", "scrapped"), "impact-bass-1", 0.26, 1.2),
            (at("vo05", "view"), "pop", 0.2, 0.4), (at("vo05", "finishing"), "pop", 0.2, 0.4), (at("vo05", "surroundings"), "pop", 0.2, 0.4),
            (at("vo06", "drawn"), "whoosh", 0.18, 0.57), (at("vo07", "payments"), "click-soft", 0.24, 0.36),
            (at("vo07", "years"), "impact-bass-1", 0.24, 1.2), (at("vo08", "licence"), "pop", 0.22, 0.4), (at("vo08", "record"), "pop", 0.22, 0.4),
            (at("vo09", "Go"), "pop", 0.22, 0.4), (at("vo09", "Off-plan"), "pop", 0.22, 0.4),
            (CLOSE, "whoosh", 0.25, 0.57), (at("vo10", "HOME"), "impact-bass-2", 0.28, 1.5)]
    return sorted(out)


def index_file() -> str:
    hosts = [
        f'      <div id="title" data-composition-id="title" data-composition-src="compositions/title.html" data-start="0" data-duration="{CLOSE + 0.6:.2f}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>',
        f'      <div id="heads" data-composition-id="heads" data-composition-src="compositions/heads.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="2" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:3"></div>',
        f'      <div id="mascot" data-composition-id="mascot" data-composition-src="compositions/mascot.html" data-start="0" data-duration="{CLOSE + 0.6:.2f}" data-track-index="5" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:4"></div>',
        f'      <div id="close" data-composition-id="close" data-composition-src="compositions/close.html" data-start="{CLOSE}" data-duration="{FILM - CLOSE:.2f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:2"></div>',
        f'      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{FILM}" data-track-index="4" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:5"></div>',
    ]
    audio = [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{s}" data-track-index="{10 + i}" data-volume="1"></audio>'
             for i, (v, s) in enumerate(LINES.items())]
    for i, (t_, name, vol, dur) in enumerate(sfx()):
        ms = ' data-media-start="0.44"' if name == "typing" else ""
        audio.append(f'      <audio id="sfx{i:02d}" class="clip" src="assets/sfx/{name}.mp3" data-start="{t_:.2f}" data-duration="{dur}"{ms} data-track-index="{30 + i}" data-volume="{vol}"></audio>')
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
    (COMP / "title.html").write_text(title_file(), encoding="utf-8")
    (COMP / "mascot.html").write_text(mascot_file(), encoding="utf-8")
    (COMP / "heads.html").write_text(heads_file(), encoding="utf-8")
    (COMP / "close.html").write_text(close_file(), encoding="utf-8")
    (COMP / "captions.html").write_text(captions_file(), encoding="utf-8")
    (ROOT / "index.html").write_text(index_file(), encoding="utf-8")
    print(f"film {FILM}s, close at {CLOSE}s, {len(caption_groups())} caption groups, {len(sfx())} sfx, {len(mouth_events())} mouth events")
