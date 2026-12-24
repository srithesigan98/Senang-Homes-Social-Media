#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(11)
FILM = 38.8; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .10, "vo02": 2.35, "vo03": 4.15, "vo04": 8.35, "vo05": 10.75, "vo06": 13.7, "vo07": 15.95, "vo08": 18.75, "vo09": 21.4, "vo10": 24.15, "vo11": 27.25, "vo12": 30.6, "vo13": 35.72}
SFX = json.loads((R / "tools/cues.json").read_text())  # file, time, volume
dur = lambda f: round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)

def torn(j=7, step=5.5, sides=3):
    """clip-path for a hand-torn strip: ragged along the top and bottom, nearly straight at the sides"""
    u, xs = rnd.uniform, [0]
    while xs[-1] < 100 - step: xs.append(xs[-1] + u(.55, 1.35) * step)
    p = [f"{x:.1f}% {u(0, j):.1f}px" for x in xs] + [f"calc(100% - {u(0, sides):.1f}px) {q}" for q in (f"{u(0, j):.1f}px", "30%", "62%")]
    p += [f"{100 - x:.1f}% calc(100% - {u(0, j):.1f}px)" for x in xs] + [f"{u(0, sides):.1f}px {q}%" for q in (60, 28)]
    return "polygon(" + ", ".join(p) + ")"
def strip(i, text, x, y, size, bg="cream", ink=INK, font="Anton", pad=(26, 10, 16)):
    p = torn(); return (f'<div id="{i}" class="st" style="left:{x}px;top:{y}px;font:{size}px/1 {font};color:{ink};padding:{pad[1]}px {pad[0]}px {pad[2]}px" data-layout-allow-overlap><i class="sh" style="clip-path:{p}"></i>'
                        f'<i class="rm" style="clip-path:{torn(6)}"></i><i class="fc" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp)"></i><b>{text}</b></div>')
H, T = [], []   # markup; timeline lines
def show(i, a, b, r=0, how="up"):
    T.append(f'tl.set("#{i}", {{ rotation: {r}, transformOrigin: "10% 60%" }}, 0);')
    if a > 0:
        T.append(f'tl.set("#{i}", {{ opacity: 0 }}, 0); tl.set("#{i}", {{ opacity: 1 }}, {a});')
        T.append({"up": f'tl.fromTo("#{i}", {{ y: 70, rotation: {r - 5} }}, {{ y: 0, rotation: {r}, duration: .34, ease: "back.out(2)" }}, {a});',
                  "slam": f'tl.fromTo("#{i}", {{ scale: 1.7, rotation: {r + 7} }}, {{ scale: 1, rotation: {r}, duration: .2, ease: "power3.in" }}, {a});',
                  "left": f'tl.fromTo("#{i}", {{ x: -900 }}, {{ x: 0, duration: .36, ease: "back.out(1.3)" }}, {a});',
                  "drop": f'tl.fromTo("#{i}", {{ y: -1100, rotation: {r - 9} }}, {{ y: 0, rotation: {r}, duration: .42, ease: "back.out(1.2)" }}, {a});'}[how])
    if b < FILM: T.append(f'tl.to("#{i}", {{ x: -1050, rotation: {r - 4}, duration: .24, ease: "power2.in" }}, {round(b - .24, 2)}); tl.set("#{i}", {{ opacity: 0 }}, {b});')
X = 100
def head(i, lines, a, b, y=300, size=112, bgs=("cream", "mustard"), gap=.12, how="up", at=None):
    for n, t in enumerate(lines):
        bg = bgs[n % len(bgs)]; H.append(strip(f"{i}{n}", t, X + 14 * n, y + n * int(size * 1.24), size, bg, CREAM if bg in ("red", "ink", "blue", "forest") else INK))
        show(f"{i}{n}", at[n] if at else (a if a == 0 else round(a + n * gap, 2)), round(b + n * .05, 2), (-1.6, 1.1, -.8)[n % 3], how)

def label(i, lvl, name, a, b, bg="mustard", ink=INK):   # what this weekend's facility is, next to the calendar
    s = min(96, int(560 / (.46 * len(name)))); H.append(strip(f"{i}l", lvl, CALX + 300, 306, 46, "ink", CREAM, pad=(20, 7, 12))); show(f"{i}l", a, b, -1.2)
    H.append(strip(f"{i}n", name, CALX + 296, 378, s, bg, ink, pad=(24, 10, 16))); show(f"{i}n", round(a + .08, 2), b, .9, "slam")
CALX = 92
hk = (("THIS CONDO TAKES", 292, 92, "cream", INK, -1.4), ("MORE THAN A YEAR", 408, 118, "red", CREAM, .8), ("TO FINISH.", 554, 92, "cream", INK, -.8))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"hook{n}", t, X + 8 * n, y, s, bg, ink)); show(f"hook{n}", 0, 2.26 + n * .05, q)
H.append(strip("work", "THE BUILDING WORK?", X, 300, 104, "cream")); show("work", 2.4, 3.36, -1.4)
H.append(f'<i id="cross" style="left:{X - 12}px;top:360px"></i>'); T.append('tl.set("#cross", { scaleX: 0, rotation: -2.4, transformOrigin: "0% 50%" }, 0); tl.to("#cross", { scaleX: 1, duration: .16, ease: "power2.out" }, 2.96); tl.to("#cross", { x: -1100, duration: .24, ease: "power2.in" }, 3.12); tl.set("#cross", { opacity: 0 }, 3.4);')
H.append(strip("fun", "NO. THE FUN.", X, 300, 150, "mustard", pad=(32, 12, 22))); show("fun", 3.42, 4.12, -1.8, "slam")
H.append(strip("fac", "55 FACILITIES", X, 296, 144, "red", CREAM, pad=(32, 12, 22))); show("fac", 4.2, 5.36, -1.4, "slam")
# the tear-off calendar: 55 real pages, torn at these moments
seqs = [(1, 14, 6.1, 8.62), (14, 17, 10.62, 10.86), (17, 24, 13.42, 13.78), (24, 27, 15.72, 15.98), (27, 39, 18.36, 18.82), (39, 41, 21.2, 21.42), (41, 52, 22.95, 24.2), (52, 53, 26.95, 27.0), (53, 54, 27.08, 27.12), (54, 55, 27.2, 27.26)]
gone = {}
for a, b, t0, t1 in seqs:
    n = b - a
    for k in range(n): u = (k + 1) / n; gone[a + k] = round(t0 + (t1 - t0) * (u if a != 1 else 1 - (1 - u) ** 1.0), 3)
CAL0, CAL1 = 5.36, 30.2
pg = "".join(f'<div class="pg" id="pg{n}" style="z-index:{60 - n}"><u>WEEKEND</u><b>{n}</b></div>' for n in range(1, 56))
H.append(f'<div id="cal" style="left:{CALX}px;top:292px" data-layout-allow-overlap><i class="cs"></i><i class="cb"></i>{pg}<i class="ch" style="left:52px"></i><i class="ch" style="left:192px"></i></div>')
T.append(f'tl.set("#cal", {{ opacity: 0, rotation: -2.5, transformOrigin: "50% 0%" }}, 0); tl.set("#cal", {{ opacity: 1 }}, {CAL0}); tl.fromTo("#cal", {{ scale: 1.6 }}, {{ scale: 1, duration: .2, ease: "power3.in" }}, {CAL0}); tl.to("#cal", {{ x: -700, rotation: -9, duration: .26, ease: "power2.in" }}, {CAL1 - .26}); tl.set("#cal", {{ opacity: 0 }}, {CAL1});')
for n, t in gone.items():
    dx, ro = rnd.uniform(-150, 210), rnd.uniform(-46, 46); T.append(f'tl.fromTo("#pg{n}", {{ x: 0, y: 0, rotation: 0, scaleY: 1 }}, {{ x: {dx:.0f}, y: 780, rotation: {ro:.0f}, scaleY: .55, duration: .5, ease: "power2.in", immediateRender: false }}, {t}); tl.set("#pg{n}", {{ opacity: 0 }}, {round(t + .4, 3)});')
H.append(strip("one", "ONE EVERY", CALX + 300, 330, 96, "cream")); show("one", 5.42, 7.0, -1.2)
H.append(strip("two", "WEEKEND", CALX + 310, 452, 96, "teal", CREAM)); show("two", 5.62, 7.05, .9)
label("pod", "LEVEL G", "PODCAST STUDIO", 8.66, 10.62)
label("par", "LEVEL G", "PARCEL ROOM", 10.92, 13.42, "cream"); H.append(strip("yes", "YES, IT COUNTS", CALX + 300, 506, 62, "red", CREAM, pad=(22, 9, 13))); show("yes", 12.42, 13.46, -2.4, "slam")
label("pet", "LEVEL 1", "PET PARK", 13.84, 15.72)
label("pic", "LEVEL 8", "PICKLEBALL", 16.04, 18.36, "cream")
label("poo", "LEVEL 8", "INFINITY POOL", 18.88, 21.2)
label("hot", "LEVEL 8", "HOTPOT PAVILION", 21.48, 22.95, "cream")
label("hny", "ONE YEAR IN", "HAPPY NEW YEAR", 24.62, 25.66, "red", CREAM)
label("lef", "BUT WAIT", "3 STILL LEFT", 25.72, 27.1, "mustard")
label("sun", "LEVEL 38", "SUNSET DECK", 27.9, 30.2, "cream")
# the name, the developer's picture, the facts
H.append(strip("nm0", "THE SHANG", X, 292, 150, "cream", pad=(30, 12, 22))); show("nm0", 30.66, 35.66, -1.4, "left"); H.append(strip("nm1", "RESIDENCE", X + 16, 466, 110, "cream")); show("nm1", 30.8, 35.68, .9, "left")
H.append(strip("free", "FREEHOLD · KUCHAI LAMA", X + 4, 612, 62, "ink", CREAM, pad=(24, 9, 14))); show("free", 31.82, 35.7, -.8)
H.append(f'<div id="photo" class="ph" style="left:84px;top:716px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:150px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 32.5, 35.72, -2.2, "drop")
H.append(strip("keys", "KEYS EXPECTED 2029", X + 150, 1290, 84, "mustard", pad=(26, 10, 16))); show("keys", 33.8, 35.74, -1.4, "slam")
# the ask: the whole list of 55, straight from the brochure, unrolling like a receipt
rag = lambda w, h, j=26: "polygon(" + ",".join([f"{x}px {rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{w - rnd.uniform(0, j):.0f}px {y}px" for y in range(40, h, 52)] + [f"{w - x}px {h - rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{rnd.uniform(0, j):.0f}px {h - y}px" for y in range(40, h, 52)]) + ")"
A0, A1 = 35.56, 37.92; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_teal.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .42, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .42, ease: "power2.in" }}, {A1});')
LIST = [l.strip() for l in (R / "tools/facilities.txt").read_text().splitlines() if l.strip()]; assert len(LIST) == 55
rows = "".join(f"<p><b>{n}</b>{html.escape(t)}</p>" for n, t in enumerate(LIST, 1))
H.append(f'<div id="roll" data-layout-allow-overflow><i class="phs"></i><div id="win"><div id="list"><h4>THE SHANG RESIDENCE</h4><h5>Numbered as in the brochure</h5>{rows}</div></div></div>'); show("roll", 36.0, 38.14, 1.2, "drop")
H.append('<img id="host" class="pup" src="assets/img/dog_pad.webp" alt="" data-layout-allow-overlap>'); show("host", 36.28, 38.1, -3, "left"); T.append('tl.to("#host", { rotation: 3, y: -14, duration: .2, ease: "steps(3)", yoyo: true, repeat: 4 }, 36.72);')
T.append('tl.fromTo("#list", { y: 0 }, { y: -1968, duration: 1.4, ease: "power1.inOut" }, 36.42);')
H.append(strip("cta0", "COMMENT", X, 300, 96, "cream")); show("cta0", 35.8, 38.1, -1.4); H.append(strip("word", "“SHANG”", X + 4, 420, 200, "mustard", pad=(32, 12, 28))); show("word", 36.14, 38.12, -2, "slam")
H.append(strip("all", "FOR ALL 55", X + 12, 664, 84, "red", CREAM)); show("all", 36.62, 38.14, 1)
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"loop{n}", t, X + 8 * n, y, s, bg, ink).replace("clip-path", "clip-path")); show(f"loop{n}", round(38.2 + n * .1, 2), 99, q)
rag2 = rag(560, 590, 9)
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 440px; }} .ph img {{ position: relative; width: 440px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 26px/1 "Libre Franklin"; letter-spacing: .03em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    #cross {{ position: absolute; width: 800px; height: 20px; background: {RED}; box-shadow: 4px 6px 0 rgba(22,16,10,.3); clip-path: polygon(0 20%, 30% 0, 62% 14%, 100% 4%, 99% 84%, 60% 100%, 28% 82%, 1% 96%); }}
    #cal {{ position: absolute; width: 270px; height: 322px; z-index: 5; }} #brand, #fine {{ z-index: 9; }} #cal .cs {{ position: absolute; inset: 0; background: rgba(22,16,10,.38); transform: translate(9px, 13px); }} #cal .cb {{ position: absolute; inset: -6px; background: {INK}; }}
    .pg {{ position: absolute; inset: 0; background: {CREAM} url(assets/img/p_cream.webp) center / 1300px 2140px; transform-origin: 50% 0%; text-align: center; box-shadow: 0 2px 0 rgba(22,16,10,.18); }} .pg u {{ display: block; background: {RED}; color: {CREAM}; font: 46px/1 Anton; padding: 22px 0 12px; text-decoration: none; letter-spacing: .02em; }} .pg b {{ display: block; font: 400 206px/1 Anton; color: {INK}; margin-top: 6px; }}
    #cal .ch {{ position: absolute; top: -20px; width: 26px; height: 42px; border-radius: 13px; background: #b9c2c6; border: 5px solid {INK}; z-index: 80; }}
    .pup {{ position: absolute; left: 22px; top: 900px; width: 364px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }}
    #roll {{ position: absolute; left: 392px; top: 800px; width: 560px; height: 590px; }} #win {{ position: absolute; inset: 0; background: {CREAM}; overflow: hidden; clip-path: {rag2}; }} #list {{ padding: 26px 34px; }} #list h4 {{ font: 400 46px/1.1 Anton; color: {INK}; }} #list h5 {{ font: 600 30px/1.2 "Libre Franklin"; color: {INK}; margin: 4px 0 16px; }}
    #list p {{ font: 700 31px/41px "Libre Franklin"; color: {INK}; white-space: nowrap; }} #list p b {{ display: inline-block; width: 62px; color: #c23f1d; font: 400 32px/41px Anton; }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 500px; height: 66px; padding: 2px 14px; font: 600 26px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap>Paper model, simplified, not to scale.<br>Planned facilities, still being built.</div>
    <div id="brand" data-layout-allow-overlap><img src="assets/img/logo.svg" alt="senanghomes" /></div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(T)}
    tl.set({{}}, {{}}, {FILM});
    window.__timelines = window.__timelines || {{}}; window.__timelines["heads"] = tl;
    }})();
  </script>
</template>
''')

GROUPS = {"vo01": (4, 5), "vo02": (4, 2), "vo03": (2, 3, 5), "vo04": (2, 3), "vo05": (4, 3), "vo06": (4,), "vo07": (1, 3, 2), "vo08": (1, 3, 2), "vo09": (2,), "vo10": (1, 3, 3, 2), "vo11": (5, 3), "vo12": (3, 1, 3, 4), "vo13": (2, 3, 3, 1)}   # words per caption, broken where the sentence breathes
groups = []
for vid, s0 in START.items():
    words = [(w["text"], round(s0 + w["start"], 2), round(s0 + w["end"], 2)) for w in json.loads((R / f"assets/vo/{vid}.words.json").read_text())]; assert sum(GROUPS[vid]) == len(words), (vid, len(words))
    for n in GROUPS[vid]: groups.append(words[:n]); words = words[n:]
B, J = [], []
for i, g in enumerate(groups):
    a = max(g[0][1] - .04, 0); b = min(g[-1][2] + .22, FILM); b = min(b, groups[i + 1][0][1] - .04) if i + 1 < len(groups) else b
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b - a:.2f}" data-track-index="0"><span class="b" id="cb{i}"><i class="s" style="clip-path:{torn(5, 8)}"></i><i class="p" style="clip-path:{torn(5, 8)}"></i>' + " ".join(f'<span class="t" id="cw{i}-{n}">{html.escape(w[0])}</span>' for n, w in enumerate(g)) + "</span></div>")
    J.append(f'    tl.set("#cb{i}", {{ rotation: {(-1, .7, -.4, 1)[i % 4]} }}, 0);')
    J += [f'    tl.set("#cw{i}-{n}", {{ color: "#F7C04A" }}, {w[1]:.2f}); tl.set("#cw{i}-{n}", {{ color: "{CREAM}" }}, {w[2]:.2f});' for n, w in enumerate(g)]
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 100px; width: 800px; top: 1430px; height: 96px; text-align: center; }}
    .b {{ position: relative; display: inline-block; color: {CREAM}; font: 700 50px/1.1 "Libre Franklin"; padding: 16px 32px 19px; white-space: nowrap; }}
    .b i {{ position: absolute; inset: 0; }} .s {{ background: rgba(22,16,10,.34); transform: translate(5px, 8px); }} .p {{ background: {INK}; }} .t {{ position: relative; z-index: 1; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(B)}
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(J)}
    window.__timelines = window.__timelines || {{}}; window.__timelines["captions"] = tl;
    }})();
  </script>
</template>
''')
host = lambda i, z, k: f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="0" data-duration="{FILM}" data-track-index="{z}" data-track-kind="{k}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.42"></audio>'] if (R / "assets/bgm/track.mp3").exists() else []
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{min(dur(f"assets/sfx/{f}"), round(FILM - t, 2))}" data-track-index="{11 + i % 5}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>55 Weekends: The Shang Residence, Kuala Lumpur</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #a9d6d0; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #a9d6d0; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
{host("stage3d", 1, "graphics")}
{host("heads", 3, "graphics")}
{host("captions", 5, "captions")}
{chr(10).join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
print(len(groups), "captions;", [" ".join(w[0] for w in g) for g in groups])
