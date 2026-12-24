#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, math, random, re, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(17)
FILM = 32.9; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .10, "vo02": 3.25, "vo03": 5.15, "vo04": 8.75, "vo05": 12.65, "vo06": 16.55, "vo07": 21.45, "vo08": 24.85, "vo09": 30.55}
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
def put(i, text, x, y, size, bg, a, b, r=0, how="up", pad=(26, 10, 16)): H.append(strip(i, text, x, y, size, bg, CREAM if bg in ("red", "ink", "blue", "forest", "teal") else INK, pad=pad)); show(i, a, b, r, how)
# the hook
hk = (("THIS CONDO CUT OFF", 292, 92, "cream", INK, -1.4), ("ITS 4 CORNERS.", 410, 128, "red", CREAM, .8))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"hook{n}", t, X + 8 * n, y, s, bg, ink)); show(f"hook{n}", 0, 2.1 + n * .05, q)
put("has", "NOW IT HAS", X, 318, 122, "cream", 2.12, 3.24, -1.6); put("eight", "8", X + 612, 284, 250, "mustard", 2.55, 3.28, 2.4, "slam", (44, 14, 28))
put("keep", "KEEP THE PIECES.", X, 306, 122, "cream", 3.3, 4.96, -1.4)
# one floor
put("lvl", "LEVEL 10", X, 296, 50, "ink", 5.2, 8.62, -1.2, pad=(22, 8, 13)); put("one", "ONE FLOOR", X, 376, 128, "cream", 5.42, 6.3, .8)
put("nin", "9 HOMES", X, 376, 128, "cream", 6.32, 8.66, -.8, "slam"); put("cor", "8 ON A CORNER", X + 12, 528, 88, "red", 7.1, 8.7, 1, "slam", (24, 9, 14))
put("win", "WINDOWS ON", X, 296, 108, "cream", 8.8, 12.5, -1.4); put("two", "TWO SIDES", X + 12, 430, 136, "red", 9.4, 12.54, .9, "slam")
put("num", "NUMBER 9", X, 296, 132, "ink", 12.86, 14.7, -1.4, "slam"); put("mid", "IS IN THE MIDDLE", X + 12, 458, 88, "cream", 13.34, 14.74, .9)
put("own", "ITS OWN", X, 296, 108, "cream", 14.96, 16.4, -1.4); put("gat", "FRONT GATE", X + 12, 430, 136, "mustard", 15.5, 16.44, .9, "slam")
# the count: every level that lands adds its real number of corner homes
S = (R / "assets/lib/stage.js").read_text(); LAND = [round(16.98 + 2.0 * (i / 22) ** .85, 3) for i in range(23)]; assert "16.98 + 2.0 * Math.pow(i / 22, 0.85)" in S
CORNERS = [8, 8, 8, 6, 6] + [8] * 3 + [8] * 9 + [8] * 3 + [6] * 3; assert sum(CORNERS) == 174 and len(CORNERS) == 23   # levels 10, 11, 12, 13, 13A, 15-17, 18-26 (with 23A), 27-29, 30-32
C0, C1 = 16.96, 21.36; tot = 0; p = torn(); nums = ""
for n, (t, c) in enumerate(zip(LAND, CORNERS)):
    tot += c; nums += f'<b id="n{n}">{tot}</b>'; T.append(f'tl.set("#n{n}", {{ opacity: {1 if n == 0 else 0} }}, 0);' + (f' tl.set("#n{n - 1}", {{ opacity: 0 }}, {t}); tl.set("#n{n}", {{ opacity: 1 }}, {t});' if n else ""))
H.append(f'<div id="cnt" class="st" style="left:{X}px;top:284px;width:372px;height:246px" data-layout-allow-overlap><i class="sh" style="clip-path:{p}"></i><i class="rm" style="clip-path:{torn(6)}"></i><i class="fc" style="clip-path:{p};background-image:url(assets/img/p_mustard.webp)"></i>{nums}</div>'); show("cnt", C0, C1, -1.6, "slam")
T.append(f'tl.fromTo("#cnt", {{ scale: 1.16 }}, {{ scale: 1, duration: .24, ease: "back.out(3)", immediateRender: false }}, {LAND[-1]});')
put("chm", "CORNER HOMES", X + 392, 300, 82, "cream", 17.1, 21.4, .8, "left", (24, 9, 14)); put("out", "OUT OF 180", X + 402, 416, 82, "red", 19.98, 21.42, -1, "slam", (24, 9, 14))
# the pieces come back
put("tho", "THOSE 4 PIECES?", X, 306, 116, "cream", 21.6, 22.56, -1.4); put("fol", "FOLD THEM UP", X, 306, 128, "mustard", 22.62, 23.6, .8, "slam")
put("lan", "THAT’S THE", X, 296, 92, "cream", 23.62, 24.82, -1.4); put("lnt", "LANTERN", X + 12, 414, 168, "red", 23.78, 24.86, .9, "slam", (32, 12, 24))
# the name, the developer's picture, the facts
put("nm0", "THE LANTERN", X, 292, 138, "cream", 24.92, 30.6, -1.4, "left", (30, 12, 20)); put("nm1", "BANGSAR", X + 10, 456, 122, "mustard", 25.3, 30.62, .8, "left", (28, 11, 18)); put("free", "FREEHOLD", X + 502, 490, 72, "ink", 26.42, 30.64, -1.2, "slam", (24, 9, 14))
H.append('<div id="photo" class="ph" style="left:88px;top:664px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:130px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 26.86, 30.62, -2, "drop")
put("lr0", "ABOUT 350 M TO", X, 1126, 62, "cream", 27.6, 30.64, -.9, pad=(22, 8, 12)); put("lr1", "BANGSAR LRT", X + 8, 1204, 82, "teal", 29.2, 30.66, .8, "slam", (24, 9, 14))
H.append('<img id="tram" src="assets/img/tram.webp" alt="" data-layout-allow-overflow data-layout-allow-overlap>'); T.append('tl.fromTo("#tram", { x: -760 }, { x: 90, duration: 1.0, ease: "power2.out" }, 27.75); tl.to("#tram", { x: 1140, duration: 1.1, ease: "power2.in", immediateRender: false }, 29.4); tl.fromTo("#tram", { y: 0 }, { y: -3, duration: .16, repeat: 14, yoyo: true, ease: "steps(1)" }, 27.75);')
# the ask: the real plan of level 10, drawn simply
rag = lambda w, h, j=26: "polygon(" + ",".join([f"{x}px {rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{w - rnd.uniform(0, j):.0f}px {y}px" for y in range(40, h, 52)] + [f"{w - x}px {h - rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{rnd.uniform(0, j):.0f}px {h - y}px" for y in range(40, h, 52)]) + ")"
A0, A1 = 30.46, 32.02; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_red.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .4, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .4, ease: "power2.in" }}, {A1});')
HOMES = [(-2, -6, 1.2, 4), (.8, -6, 1.2, 4), (2, -2, 4, 2), (2, 0, 4, 2), (0, 2, 2, 4), (-2, 2, 2, 4), (-6, 0, 4, 2), (-6, -2, 4, 2), (-.8, -6, 1.6, 4)]; Q = 33; O = 220
plan = "".join(f'<rect x="{O + x * Q:.0f}" y="{O + y * Q:.0f}" width="{w * Q:.0f}" height="{h * Q:.0f}" fill="{"#3f9c93" if n == 8 else "#efb136"}" stroke="{INK}" stroke-width="6"/><text x="{O + (x + w / 2) * Q:.0f}" y="{O + (y + h / 2) * Q + 15:.0f}" font-family="Anton" font-size="42" text-anchor="middle" fill="{CREAM if n == 8 else INK}">{n + 1}</text>' for n, (x, y, w, h) in enumerate(HOMES))
H.append(f'<div id="plan" data-layout-allow-overlap><i class="phs"></i><i class="pf"></i><svg viewBox="0 0 440 440" width="440" height="440"><rect x="{O - 2 * Q}" y="{O - 2 * Q}" width="{4 * Q}" height="{4 * Q}" fill="#dccba8" stroke="{INK}" stroke-width="6"/>{plan}</svg><u>LEVEL 10, SIMPLIFIED</u></div>'); show("plan", 31.05, 32.24, 2.2, "drop")
H.append('<img id="host" class="pup" src="assets/img/me_up.webp" alt="" data-layout-allow-overlap>'); show("host", 30.86, 32.2, -2, "up"); T.append('tl.to("#host", { rotation: 3, y: -16, duration: .18, ease: "steps(3)", yoyo: true, repeat: 4, immediateRender: false }, 31.24);')
put("cta0", "COMMENT", X, 296, 96, "cream", 30.66, 32.2, -1.4); put("word", "“LANTERN”", X + 4, 416, 176, "mustard", 30.96, 32.22, -2, "slam", (32, 12, 26)); put("fpl", "FOR THE FLOOR PLANS", X + 12, 652, 80, "ink", 31.34, 32.24, 1, pad=(24, 9, 14))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"loop{n}", t, X + 8 * n, y, s, bg, ink)); show(f"loop{n}", round(32.36 + n * .12, 2), 99, q)
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 412px; }} .ph img {{ position: relative; width: 412px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 26px/1 "Libre Franklin"; letter-spacing: .03em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    #cnt {{ z-index: 2; }} #cnt b {{ position: absolute; inset: 10px 0 0; font: 400 206px/1 Anton; color: {INK}; text-align: center; }}
    #tram {{ position: absolute; left: 0; top: 1298px; width: 620px; filter: drop-shadow(6px 9px 0 rgba(22,16,10,.35)); }}
    #plan {{ position: absolute; left: 446px; top: 800px; width: 500px; height: 540px; text-align: center; }} #plan .pf {{ position: absolute; inset: 0; background: {CREAM} url(assets/img/p_cream.webp) center / 1300px 2140px; }} #plan svg {{ position: absolute; left: 30px; top: 24px; }} #plan u {{ position: absolute; left: 0; right: 0; bottom: 18px; font: 700 28px/1.2 "Libre Franklin"; color: {INK}; text-decoration: none; }}
    .pup {{ position: absolute; left: 36px; top: 824px; width: 372px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }}
    #brand, #fine {{ z-index: 9; }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 500px; height: 66px; padding: 2px 14px; font: 600 26px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap>Paper model, simplified, not to scale.<br>After the developer’s level 10 plan.</div>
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

GROUPS = {"vo01": (4, 3, 4), "vo02": (3, 3), "vo03": (3, 2, 4, 3), "vo04": (4, 3, 3, 4), "vo05": (6, 2, 4, 2), "vo06": (4, 3, 3), "vo07": (3, 3, 4, 2), "vo08": (3, 1, 4, 3), "vo09": (2, 4, 1)}   # words per caption, broken where the sentence breathes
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
    <title>Cut the Corners: The Lantern Bangsar, Kuala Lumpur</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #5fa8a0; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #5fa8a0; }}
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
