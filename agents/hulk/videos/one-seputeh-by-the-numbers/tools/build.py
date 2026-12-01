#!/usr/bin/env python3
"""Writes the "One Seputeh Residence by the numbers" reel (format: formats/animated-explainer.yaml, more-motion variant).

    kokoro-venv python tools/align.py && python tools/whisper_align.py && kokoro-venv python tools/build.py

Stage: one ivory fact sheet that swaps nine drawn panels (tower, floor plan, size ruler, ceiling heights, facilities,
skyline, two distance charts, handover timeline). Below it a drawn mascot presents: mouth shapes follow the narration
audio (RMS envelope -> 4 mouth shapes), blinks, head tilt and a pointing arm on every line. A big-number badge sits
beside the mascot. Every number comes from campaigns/oneseputeh.yaml (developer sales kit). No prices, no short stays.
Times are absolute seconds from assets/vo/*.words.json + the wav lengths, looked up by word with at().
"""
from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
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
def tower_lines(x0, x1, top, bot, n):
    fh = (bot - top) / n
    return "".join(f'<line x1="{x0}" x2="{x1}" y1="{bot - i * fh:.1f}" y2="{bot - i * fh:.1f}"/>' for i in range(1, n))


UNITS = "".join(
    f'<div class="unit" style="left:{20 + c * 112}px;top:{r * 230 + 10}px"></div>' for r in range(2) for c in range(5))
LIFTS = "".join(f'<div class="lift" style="left:{150 + i * 60}px"></div>' for i in range(6))
SKY = "".join(f'<rect x="{x}" y="{540 - h}" width="{w}" height="{h}" fill="{BEIGE}"/>'
              for x, w, h in [(10, 50, 120), (250, 40, 170), (300, 55, 110), (370, 45, 210), (440, 50, 150), (640, 50, 140), (700, 45, 100)])

PANELS = f"""
<div class="panel" id="p1">
  <svg class="full" viewBox="0 0 760 600"><line id="p1land" x1="20" x2="740" y1="560" y2="560" stroke="@FOREST@" stroke-width="5"/>
    <g id="p1floors" stroke="@FOREST@" stroke-opacity=".3" stroke-width="1.5">{tower_lines(90, 250, 60, 560, 50)}</g>
    <rect id="p1shell" x="90" y="60" width="160" height="500" fill="none" stroke="@FOREST@" stroke-width="6"/>
    <line x1="170" x2="170" y1="60" y2="30" stroke="@FOREST@" stroke-width="5"/></svg>
  <div class="bignum" id="p1n" style="left:300px;top:130px">383</div>
  <div class="cap" style="left:304px;top:310px">HOMES IN ONE TOWER</div>
  <div class="tag" id="p1tag" style="left:304px;top:390px">FREEHOLD · SEPUTEH, KL</div>
</div>
<div class="panel" id="p2">
  <div class="plan" id="p2plan"><div class="corr"></div>{UNITS}{LIFTS}</div>
  <div class="cap" id="p2c1" style="left:60px;top:520px">10 HOMES A FLOOR</div>
  <div class="cap" id="p2c2" style="left:470px;top:520px">6 LIFTS</div>
</div>
<div class="panel" id="p3">
  <div class="ruler" id="p3r"></div>
  <div class="tk" style="left:40px">600</div><div class="tk" style="left:380px">800</div><div class="tk" style="left:720px">1,000</div>
  <div class="rng" id="p3rng" style="left:125px;width:476px"></div>
  <div class="mk" id="p3a" style="left:125px"><b>650</b>sqft</div><div class="mk" id="p3b" style="left:601px"><b>930</b>sqft</div>
  <div class="chip" id="p3c1" style="left:60px;top:430px">2 BEDROOMS</div><div class="chip" id="p3c2" style="left:400px;top:430px">3 BEDROOMS</div>
</div>
<div class="panel" id="p4">
  <div class="bar" id="p4a" style="left:150px;height:241px"></div><div class="bar hot" id="p4b" style="left:440px;height:441px"></div>
  <div class="dash" id="p4d" style="left:150px;width:440px;top:{560 - 241}px"></div>
  <div class="cap" style="left:90px;top:575px">3.45 m typical</div><div class="cap" id="p4l" style="left:400px;top:575px">6.3 m · level 48</div>
  <div class="dots" id="p4dots">{"".join('<i></i>' for _ in range(5))}</div>
</div>
<div class="panel" id="p5">
  <svg class="full" viewBox="0 0 760 600"><line x1="20" x2="740" y1="560" y2="560" stroke="@FOREST@" stroke-width="5"/>
    <g stroke="@FOREST@" stroke-opacity=".3" stroke-width="1.5">{tower_lines(90, 210, 40, 560, 50)}</g>
    <rect id="p5b9" x="90" y="{560 - 9 * 10.4:.1f}" width="120" height="10.4" fill="@ORANGE@"/>
    <rect id="p5b50" x="90" y="40" width="120" height="10.4" fill="@ORANGE@"/>
    <rect x="90" y="40" width="120" height="520" fill="none" stroke="@FOREST@" stroke-width="6"/></svg>
  <div class="lv" id="p5l50" style="left:226px;top:20px">L50</div><div class="lv" id="p5l9" style="left:226px;top:{560 - 9 * 10.4 - 20:.0f}px">L9</div>
  <div class="bignum" id="p5n" style="left:360px;top:60px">23</div><div class="cap" style="left:364px;top:225px">FACILITIES</div>
  <div class="chip" id="p5c1" style="left:364px;top:300px">Infinity pool</div>
  <div class="chip" id="p5c2" style="left:364px;top:380px">Sky gym</div>
  <div class="chip" id="p5c3" style="left:364px;top:460px">Sky lounge</div>
</div>
<div class="panel" id="p6">
  <svg class="full" viewBox="0 0 760 600"><line x1="10" x2="750" y1="540" y2="540" stroke="@FOREST@" stroke-width="5"/>{SKY}
    <rect x="110" y="210" width="60" height="330" fill="@FOREST@"/>
    <path id="p6m" d="M560 540 V170 L575 110 L590 170 V540 Z" fill="@ORANGE@" stroke="@FOREST@" stroke-width="5"/>
    <line x1="575" x2="575" y1="110" y2="50" stroke="@FOREST@" stroke-width="5"/>
    <path id="p6sight" d="M170 235 L560 150" fill="none" stroke="@OTEXT@" stroke-width="5" pathLength="1" stroke-dasharray="1 1"/></svg>
  <div class="cap" style="left:70px;top:560px">ONE SEPUTEH</div><div class="cap" id="p6c" style="left:450px;top:560px">MERDEKA 118</div>
  <div class="small" style="left:20px;top:10px">Schematic, not to scale</div>
</div>
<div class="panel" id="p7">
  <div class="rowl" style="top:40px">MID VALLEY CITY</div><div class="hb" id="p7a" style="top:90px;width:140px"></div><div class="hv" id="p7av" style="top:84px;left:170px">2 km</div>
  <div class="rowl" style="top:220px">KL SENTRAL</div><div class="hb" id="p7b" style="top:270px;width:175px"></div><div class="hv" id="p7bv" style="top:264px;left:205px">2.5 km</div>
  <div class="rowl" style="top:400px">KLCC</div><div class="hb hot" id="p7c" style="top:450px;width:490px"></div><div class="hv" id="p7cv" style="top:444px;left:520px">7 km</div>
</div>
<div class="panel" id="p8">
  <div class="rowl" style="top:80px">THEAN HOU TEMPLE</div><div class="hb" id="p8a" style="top:130px;width:480px"></div><div class="hv" id="p8av" style="top:124px;left:510px">600 m</div>
  <div class="rowl" style="top:300px">TUN SAMBANTHAN MONORAIL</div><div class="hb hot" id="p8b" style="top:350px;width:680px"></div><div class="hv" id="p8bv" style="top:410px;left:560px">850 m</div>
</div>
<div class="panel" id="p9">
  <div class="tline" id="p9l"></div>
  <div class="tk" style="left:50px;top:300px">2026</div><div class="tk" style="left:190px;top:300px">2027</div><div class="tk" style="left:330px;top:300px">2028</div>
  <div class="tk" style="left:470px;top:300px">2029</div><div class="tk" style="left:610px;top:300px">2030</div>
  <div class="rng" id="p9w" style="left:585px;width:70px;top:244px;height:44px"></div>
  <div class="flag" id="p9f" style="left:330px;top:150px">HANDOVER, EXPECTED</div>
  <div class="chip" id="p9c" style="left:60px;top:440px">ASK FOR THE LATEST PROGRESS ✓</div>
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
    .bignum { position: absolute; font: 600 150px/1 Outfit; color: @FOREST@; letter-spacing: -0.02em; }
    .cap { position: absolute; font: 500 28px Outfit; letter-spacing: .12em; color: @MUTED@; white-space: nowrap; }
    .small { position: absolute; font: 500 28px Outfit; color: @MUTED@; }
    .tag { position: absolute; padding: 8px 18px; border: 5px solid @OTEXT@; border-radius: 8px; color: @OTEXT@; font: 600 28px Outfit; letter-spacing: .06em; white-space: nowrap; }
    .plan { position: absolute; left: 60px; top: 60px; width: 600px; height: 450px; border: 6px solid @FOREST@; }
    .corr { position: absolute; left: 0; right: 0; top: 190px; height: 70px; background: @BEIGE@; }
    .unit { position: absolute; width: 100px; height: 170px; background: @ORANGE@; opacity: .9; border: 3px solid @FOREST@; }
    .lift { position: absolute; top: 210px; width: 30px; height: 30px; border-radius: 15px; background: @FOREST@; }
    .ruler { position: absolute; left: 40px; top: 190px; width: 680px; height: 6px; background: @FOREST@; }
    .tk { position: absolute; top: 120px; font: 500 28px Outfit; color: @MUTED@; transform: translateX(-30%); }
    .rng { position: absolute; top: 178px; height: 30px; background: @ORANGE@; opacity: .85; transform-origin: 0 50%; }
    .mk { position: absolute; top: 230px; transform: translateX(-50%); text-align: center; font: 500 28px/1.1 Outfit; color: @OTEXT@; }
    .mk b { display: block; font: 600 64px/1 Outfit; color: @FOREST@; }
    .chip { position: absolute; padding: 10px 24px; background: @FOREST@; color: @IVORY@; border-radius: 40px; font: 600 34px Outfit; white-space: nowrap; }
    .bar { position: absolute; width: 150px; bottom: 40px; background: @FOREST@; transform-origin: 50% 100%; }
    .bar.hot { background: @ORANGE@; }
    .dash { position: absolute; height: 0; border-top: 4px dashed @OTEXT@; }
    .dots { position: absolute; left: 440px; top: 10px; width: 150px; display: flex; gap: 8px; }
    .dots i { width: 22px; height: 22px; border-radius: 11px; background: @OTEXT@; display: block; }
    .lv { position: absolute; font: 600 28px Outfit; color: @OTEXT@; }
    .rowl { position: absolute; left: 0; font: 500 28px Outfit; letter-spacing: .12em; color: @MUTED@; white-space: nowrap; }
    .hb { position: absolute; left: 0; height: 56px; background: @FOREST@; transform-origin: 0 50%; }
    .hb.hot { background: @ORANGE@; }
    .hv { position: absolute; font: 600 52px Outfit; color: @FOREST@; white-space: nowrap; }
    .tline { position: absolute; left: 40px; top: 260px; width: 700px; height: 8px; background: @FOREST@; transform-origin: 0 50%; }
    .flag { position: absolute; padding: 8px 18px; background: @OTEXT@; color: @IVORY@; font: 600 28px Outfit; letter-spacing: .06em; white-space: nowrap; }
"""


def title_file() -> str:
    sc = [("p1", 0.0), ("p2", LINES["vo02"]), ("p3", LINES["vo03"]), ("p4", LINES["vo04"]), ("p5", LINES["vo05"]),
          ("p6", LINES["vo06"]), ("p7", LINES["vo07"]), ("p8", LINES["vo08"]), ("p9", LINES["vo09"])]
    J = []
    J.append('gsap.set(".unit, .lift, .dots i, .chip, .mk, .rng, .hb, .hv, .bar, .dash, .tline, .flag, #p5b9, #p5b50, .lv, #p1tag, .tk", { opacity: 0 });')
    J.append('gsap.set("#p6sight", { strokeDashoffset: 1 }); gsap.set("#p6m", { opacity: 0 });')
    J.append('gsap.set("#p3r", { scaleX: 0, transformOrigin: "0 50%" });')
    for i, (pid, s) in enumerate(sc):
        d = (sc[i + 1][1] if i + 1 < len(sc) else CLOSE) - s
        J.append(f'tl.fromTo("#s-paper", {{ scale: 1, rotation: {(-0.6, 0.5)[i % 2]} }}, {{ scale: 1.035, rotation: {(0.5, -0.6)[i % 2]}, duration: {d:.2f}, ease: "none", immediateRender: false }}, {s:.2f});')
        if i:
            prev = sc[i - 1][0]
            J.append(f'tl.to("#{prev}", {{ opacity: 0, x: -140, scale: 1.05, duration: 0.35, ease: "power2.in" }}, {s - 0.02:.2f});')
            J.append(f'tl.fromTo("#{pid}", {{ opacity: 0, x: 160, scale: 0.92 }}, {{ opacity: 1, x: 0, scale: 1, duration: 0.55, ease: "expo.out", immediateRender: false }}, {s + 0.12:.2f});')
    J.append(f'tl.to("#p9", {{ opacity: 0, duration: 0.2 }}, {CLOSE});')
    J += [f'pulse("#s-paper", {at("vo01", "One")}, 1.03);', f'pulse("#hdr", {at("vo01", "numbers")}, 1.08);',
          f'tl.set("#p1n", {{ textContent: 0 }}, {at("vo01", "First")});',
          f'tl.fromTo("#p1floors", {{ clipPath: "inset(100% 0 0 0)" }}, {{ clipPath: "inset(0% 0 0 0)", duration: 1.0, ease: "power2.out", immediateRender: false }}, {at("vo01", "First")});',
          f'count("#p1n", 0, 383, {at("vo01", "383")}, 1.1); pulse("#p1n", {at("vo01", "homes") + 0.1:.2f}, 1.1);',
          f'tl.to("#p1tag", {{ opacity: 1, duration: 0.01 }}, {at("vo01", "freehold")}); tl.fromTo("#p1tag", {{ scale: 1.8, rotation: -20 }}, {{ scale: 1, rotation: -4, duration: 0.25, ease: "power4.out", immediateRender: false }}, {at("vo01", "freehold")});']
    J += [f'pop(".unit", {at("vo02", "10")}, 0.07);', f'pop(".lift", {at("vo02", "6")}, 0.09);',
          f'tl.to("#p2c1, #p2c2", {{ opacity: 1, duration: 0.01 }}, {at("vo02", "10")}); pulse("#p2c1", {at("vo02", "10")}, 1.1); pulse("#p2c2", {at("vo02", "6")}, 1.1);']
    J += [f'tl.to("#p3r", {{ scaleX: 1, duration: 0.6, ease: "power2.inOut" }}, {at("vo03", "homes")});',
          f'tl.to("#p3 .tk", {{ opacity: 1, duration: 0.3 }}, {at("vo03", "homes")});',
          f'pop("#p3a", {at("vo03", "650")}); tl.fromTo("#p3rng", {{ scaleX: 0 }}, {{ scaleX: 1, opacity: .85, duration: 1.0, ease: "power2.inOut", immediateRender: false }}, {at("vo03", "650")});',
          f'pop("#p3b", {at("vo03", "930")});', f'pop("#p3c1", {at("vo03", "2")}); pop("#p3c2", {at("vo03", "3")});']
    J += [f'tl.to("#p4a, #p4b, #p4d", {{ opacity: 1, duration: 0.01 }}, {at("vo04", "Up")});',
          f'grow("#p4a", {at("vo04", "Up")}, 0.8);', f'grow("#p4b", {at("vo04", "5")}, 1.1);',
          f'pop("#p4dots i", {at("vo04", "5")}, 0.12);',
          f'tl.fromTo("#p4d", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.6, ease: "power2.out", transformOrigin: "0 50%", immediateRender: false }}, {at("vo04", "That")});',
          f'pulse("#p4b", {at("vo04", "double")}, 1.05);']
    J += [f'tl.to("#p5b9, #p5b50, #p5l9, #p5l50", {{ opacity: 1, duration: 0.2 }}, {at("vo05", "level")});',
          f'count("#p5n", 0, 23, {at("vo05", "23")}, 0.8); pulse("#p5n", {at("vo05", "facilities") + 0.1:.2f}, 1.12);',
          f'pop("#p5c1", {at("vo05", "infinity")}); pop("#p5c2", {at("vo05", "sky")}); pop("#p5c3", {at("vo05", "sky", 1)});']
    J += [f'tl.to("#p6m", {{ opacity: 1, duration: 0.01 }}, {at("vo06", "toward")}); grow("#p6m", {at("vo06", "toward")}, 0.9);',
          f'draw("#p6sight", {at("vo06", "look")}, 1.0); pulse("#p6c", {at("vo06", "118")}, 1.15);']
    J += [f'tl.to("#p7 .hb, #p7 .hv", {{ opacity: 1, duration: 0.01 }}, {at("vo07", "Getting")});',
          f'grow("#p7a", {at("vo07", "Mid")}, 0.7, "scaleX", "0% 50%"); tl.fromTo("#p7av", {{ x: -30 }}, {{ x: 0, duration: 0.4, immediateRender: false }}, {at("vo07", "2") + 0.3:.2f});',
          f'grow("#p7b", {at("vo07", "Sentral")}, 0.7, "scaleX", "0% 50%"); tl.fromTo("#p7bv", {{ x: -30 }}, {{ x: 0, duration: 0.4, immediateRender: false }}, {at("vo07", "2.5") + 0.3:.2f});',
          f'grow("#p7c", {at("vo07", "7") - 0.9:.2f}, 1.1, "scaleX", "0% 50%"); tl.fromTo("#p7cv", {{ x: -30 }}, {{ x: 0, duration: 0.4, immediateRender: false }}, {at("vo07", "7") + 0.1:.2f});']
    J += [f'tl.to("#p8 .hb, #p8 .hv", {{ opacity: 1, duration: 0.01 }}, {at("vo08", "Closer")});',
          f'grow("#p8a", {at("vo08", "Thean")}, 0.9, "scaleX", "0% 50%"); tl.fromTo("#p8av", {{ x: -30 }}, {{ x: 0, duration: 0.4, immediateRender: false }}, {at("vo08", "600") + 0.2:.2f});',
          f'grow("#p8b", {at("vo08", "Tun")}, 1.1, "scaleX", "0% 50%"); tl.fromTo("#p8bv", {{ x: -30 }}, {{ x: 0, duration: 0.4, immediateRender: false }}, {at("vo08", "850") + 0.2:.2f});']
    J += [f'tl.to("#p9l, #p9f", {{ opacity: 1, duration: 0.01 }}, {at("vo09", "Handover")});',
          f'tl.fromTo("#p9l", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.9, ease: "power2.inOut", immediateRender: false }}, {at("vo09", "Handover")});',
          f'tl.to("#p9 .tk", {{ opacity: 1, duration: 0.3 }}, {at("vo09", "expected")});',
          f'tl.to("#p9w", {{ opacity: .9, duration: 0.01 }}, {at("vo09", "2029")}); tl.fromTo("#p9w", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.6, ease: "back.out(1.6)", immediateRender: false }}, {at("vo09", "2029")});',
          f'tl.fromTo("#p9f", {{ y: -60 }}, {{ y: 0, duration: 0.5, ease: "back.out(1.4)", immediateRender: false }}, {at("vo09", "2029")});',
          f'pop("#p9c", {at("vo09", "ask")});']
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
      <div class="hdr" id="hdr">THE TOWER · BY THE NUMBERS</div><div class="rule"></div>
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
    ("vo01", "HOMES · ONE TOWER", "383", 150), ("vo02", "HOMES : LIFTS PER FLOOR", "10 : 6", 130),
    ("vo03", "SQUARE FEET", "650–930", 104), ("vo04", "LEVEL 48 CEILING", "6.3 m", 140),
    ("vo05", "FACILITIES", "23", 150), ("vo06", "VIEWS TOWARD", "Merdeka 118", 70),
    ("vo07", "MID VALLEY CITY", "2 km", 140), ("vo08", "THEAN HOU TEMPLE", "600 m", 140),
    ("vo09", "HANDOVER, EXPECTED", "2029/30", 104),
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
    (0.0, LINES["vo02"], "One Seputeh", "by the numbers"),
    (LINES["vo02"], LINES["vo03"], "10 homes a floor", "6 lifts"),
    (LINES["vo03"], LINES["vo04"], "650 to 930 sqft", "2 and 3 bedrooms"),
    (LINES["vo04"], LINES["vo05"], "Level 48", "five penthouses"),
    (LINES["vo05"], LINES["vo06"], "23 facilities", "levels 9 and 50"),
    (LINES["vo06"], LINES["vo07"], "Views toward", "Merdeka 118"),
    (LINES["vo07"], LINES["vo08"], "Close to", "the city"),
    (LINES["vo08"], LINES["vo09"], "Closer still", "600 m to Thean Hou"),
    (LINES["vo09"], CLOSE, "Handover", "around end 2029"),
]
HEAD_LABEL = "One Seputeh Residence · Seputeh"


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
    <div class="head" id="c-head"><div class="a">{sp("One Seputeh")}</div><div class="b">{sp("at a glance")}</div></div>
    <div id="c-list" style="position:absolute;left:75px;top:520px;font:500 40px/1.5 Outfit;color:@IVORY@">
      <div class="li">Freehold · 383 homes · one tower</div><div class="li">10 homes and 6 lifts a floor</div><div class="li">23 facilities, levels 9 &amp; 50</div><div class="li">Handover expected around end 2029</div></div>
    <div id="c-cta" style="position:absolute;left:75px;top:860px;width:800px;height:130px;background:@ORANGE@;display:flex;align-items:center;padding-left:40px;font:600 62px Outfit;color:@FOREST@"><span id="c-ctat" style="display:inline-block">Comment "SEPUTEH"</span></div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:62px;top:1030px;width:500px;height:100px" alt="Senang Homes"/>
  </div>
  <script>
    {JS_HELPERS}
    words("#c-head", 0.3);
    tl.fromTo("#c-list .li", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out", stagger: 0.15 }}, 0.6);
    reveal("#c-cta", {tt(at('vo10', 'Comment'))}, 0.45);
    tl.fromTo("#c-ctat", {{ scale: 1 }}, {{ keyframes: [{{ scale: 1.1, duration: 0.12, ease: "power2.out" }}, {{ scale: 1, duration: 0.3, ease: "power2.inOut" }}] }}, {tt(at('vo10', 'SEPUTEH'))});
    tl.fromTo("#c-logo", {{ opacity: 0, x: -70 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }}, {tt(at('vo10', 'units') + 0.4)});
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
    out += [(at("vo01", "383"), "typing", 0.14, 0.45), (at("vo01", "freehold"), "impact-bass-1", 0.28, 1.2),
            (at("vo02", "10"), "pop", 0.22, 0.4), (at("vo02", "6"), "pop", 0.22, 0.4),
            (at("vo03", "650"), "click-soft", 0.24, 0.36), (at("vo03", "930"), "click-soft", 0.24, 0.36),
            (at("vo04", "5"), "pop", 0.22, 0.4), (at("vo05", "23"), "typing", 0.14, 0.45),
            (at("vo05", "infinity"), "pop", 0.2, 0.4), (at("vo05", "sky"), "pop", 0.2, 0.4), (at("vo05", "sky", 1), "pop", 0.2, 0.4),
            (at("vo06", "look"), "whoosh", 0.18, 0.57), (at("vo07", "Mid"), "click-soft", 0.24, 0.36),
            (at("vo07", "7"), "click-soft", 0.24, 0.36), (at("vo08", "Tun"), "click-soft", 0.24, 0.36),
            (at("vo09", "2029"), "impact-bass-1", 0.26, 1.2), (CLOSE, "whoosh", 0.25, 0.57),
            (at("vo10", "SEPUTEH"), "impact-bass-2", 0.28, 1.5)]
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
