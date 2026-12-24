#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(11)
FILM = 34.9; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .10, "vo02": 1.98, "vo03": 4.54, "vo04": 8.35, "vo05": 12.75, "vo06": 14.55, "vo07": 16.85, "vo08": 20.15, "vo09": 21.85, "vo10": 24.95, "vo11": 31.28}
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

head("hook", ["CUT YOUR CONDO", "IN TWO?"], 0, 1.9, size=128)
head("dot", ["THIS ONE HAS A", "DOTTED LINE"], 1.98, 4.0, size=122, at=[1.98, 2.82])
H.append(strip("one", "SIDE ONE", X, 300, 150, "teal", CREAM)); show("one", 4.5, 8.3, -1.6, "slam")
H.append(strip("two", "SIDE TWO", X, 300, 150, "mustard")); show("two", 8.45, 12.15, -1.6, "slam")
head("who", ["WHO GETS THE", "FRONT DOOR?"], 12.72, 14.5, size=128, bgs=("cream", "red"))
H.append(strip("both", "BOTH.", X, 300, 200, "red", CREAM, pad=(34, 12, 26))); show("both", 14.58, 15.9, -2, "slam")
head("in", ["TWO MORE DOORS", "INSIDE"], 15.92, 17.2, size=122, bgs=("mustard", "cream"), at=[15.92, 16.3])
H.append(strip("dual", "DUAL-KEY", X, 296, 190, "ink", CREAM, pad=(34, 13, 26))); show("dual", 17.36, 21.72, -1.6, "slam")
H.append(strip("dualn", "TWO HOMES IN ONE", X + 14, 546, 66, "cream", pad=(22, 9, 14))); show("dualn", 17.52, 18.92, .8)
H.append(strip("again", "WHOLE AGAIN?", X, 300, 128, "cream")); show("again", 22.05, 22.92, -1.4)
head("whole", ["BOTH DOORS OPEN:", "ONE HOME AGAIN"], 22.9, 24.62, size=112, bgs=("cream", "teal"), at=[22.94, 23.42])
head("name", ["ONE SEPUTEH", "RESIDENCE"], 25.02, 31.1, size=128, bgs=("red", "red"), how="left")
H.append(strip("free", "FREEHOLD · 383 HOMES", X + 4, 640, 66, "cream", pad=(24, 9, 14))); show("free", 26.68, 31.12, .8)
H.append(f'<div id="photo" class="ph" style="left:88px;top:796px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:200px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 27.3, 31.14, -2.4, "drop")
H.append(strip("keys", "KEYS AROUND END 2029", X + 76, 1262, 80, "mustard", pad=(26, 10, 16))); show("keys", 28.46, 31.16, -1.4, "slam")
# the sheet with the ask: slides in over the tower, slides off to show the scissors again
rag = lambda w, h, j=26: "polygon(" + ",".join([f"{x}px {rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{w - rnd.uniform(0, j):.0f}px {y}px" for y in range(40, h, 52)] + [f"{w - x}px {h - rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{rnd.uniform(0, j):.0f}px {h - y}px" for y in range(40, h, 52)]) + ")"
A0, A1 = 31.0, 33.42; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_teal.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .42, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .42, ease: "power2.in" }}, {A1});')
card = lambda i, src, w, x, y, big, small: f'<div id="{i}" class="pc" style="left:{x}px;top:{y}px;width:{w}px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/{src}.webp" alt=""><i class="tp" style="left:{w // 2 - 75}px;top:-20px;transform:rotate(-3deg)"></i><p><b>{big}</b><span>{small}</span></p></div>'
H.append(card("pl0", "plan_dkc", 404, 92, 748, "705 SQ FT", "2 beds, 2 baths")); show("pl0", 31.92, 33.74, -3, "drop")
H.append(card("pl1", "plan_dkf", 500, 484, 836, "928 SQ FT", "3 beds, 2 baths")); show("pl1", 32.16, 33.76, 2.4, "drop")
head("cta", ["COMMENT"], 31.14, 33.72, y=310, size=104, bgs=("cream",))
H.append(strip("word", "“SEPUTEH”", X + 4, 434, 206, "mustard", pad=(32, 12, 28))); show("word", 31.6, 33.72, -2, "slam")
for n, (bg, t0) in enumerate((("cream", 21.95), ("red", 24.9))):  # a torn sheet sweeps past and hides the cut
    p = rag(1300, 2140); H.append(f'<div id="wipe{n}" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM if bg != "cream" else "#e7dcc4"}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);transform:scale(.985)"></i></div>')
    T.append(f'tl.set("#wipe{n}", {{ opacity: 0 }}, 0); tl.set("#wipe{n}", {{ opacity: 1 }}, {t0 - .24:.2f}); tl.fromTo("#wipe{n}", {{ x: 1330, rotation: 4 }}, {{ x: 0, rotation: 0, duration: .24, ease: "power2.out" }}, {t0 - .24:.2f}); tl.to("#wipe{n}", {{ x: -1440, rotation: -4, duration: .28, ease: "power2.in" }}, {t0 + .03:.2f}); tl.set("#wipe{n}", {{ opacity: 0 }}, {t0 + .32:.2f});')
H += [x.replace('id="hook', 'id="loop') for x in H if x.startswith('<div id="hook')]   # the same two torn strips, so the last frame meets the first
for n in (0, 1): show(f"loop{n}", 34.02 + n * .14, 99, (-1.6, 1.1)[n])
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 532px; }} .ph img {{ position: relative; width: 532px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 28px/1 "Libre Franklin"; letter-spacing: .04em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .pc {{ position: absolute; background: {CREAM}; }} .pc img {{ position: relative; width: 100%; display: block; }} .pc p {{ position: relative; background: {CREAM}; padding: 4px 22px 18px; }} .pc b {{ display: block; font: 400 62px/1.05 Anton; color: {INK}; }} .pc span {{ display: block; font: 700 30px/1.2 "Libre Franklin"; color: {INK}; margin-top: 6px; }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 500px; height: 66px; padding: 2px 14px; font: 600 26px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap>Paper models, simplified, not to scale.<br>Both layouts are dual-key ready.</div>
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

groups = []
for vid, s0 in START.items():
    cur = []; words = json.loads((R / f"assets/vo/{vid}.words.json").read_text())
    for n, w in enumerate(words):
        cur.append((w["text"], round(s0 + w["start"], 2), round(s0 + w["end"], 2))); chars = sum(len(x[0]) + 1 for x in cur); nxt = len(words[n + 1]["text"]) if n + 1 < len(words) else 99
        if w["text"][-1] in ".?!:" or (w["text"][-1] == "," and len(cur) > 1) or chars + nxt > 23: groups.append(cur); cur = []
    if cur: groups.append(cur)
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
    <title>The Dotted Line: One Seputeh Residence, Kuala Lumpur</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #EFB136; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #24507f; }}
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
