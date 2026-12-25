#!/usr/bin/env python3
"""Builds cues.js (the 3D film reads it too), compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 36.5
START = {"vo01": .25, "vo02": 3.0, "vo03": 7.2, "vo04": 11.6, "vo05": 15.75, "vo06": 20.9, "vo07": 28.05, "vo08": 31.65}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
A = lambda v, i, d=0.: round(W(f"vo0{v}", i) + d, 2)
LOVE, SPLIT, BOW, ZERO, HIT, FLUNG = A(1, 9, .2), A(3, 9), A(3, 11), A(4, 7, .05), A(5, 9, .06), A(4, 10, .3)
SFX = [  # file, time, volume: each one lands on something visible
    ("whoosh-b", LOVE - .28, .35), ("ding", LOVE, .4), ("boing", LOVE + .05, .3), ("whoosh-a", A(2, 0, -.2), .3), ("door", A(2, 0, .15), .4),
    ("whoosh-b", A(2, 2, -.1), .3), ("impact-soft", A(2, 2, .25), .5), ("unroll", A(2, 9, -.05), .25), ("unroll", A(2, 12, -.05), .25),
    ("whoosh-a", A(3, 0, -.4), .35), ("whoosh-b", A(3, 3, .02), .35), ("impact-soft", A(3, 3, .68), .5), ("whoosh-a", A(3, 6, -.3), .3), ("clank", SPLIT, .45), ("wheels", SPLIT, .3), ("unroll", BOW - .1, .3), ("pop-b", BOW + .08, .45), ("ding", BOW + .12, .3),
    ("whoosh-a", A(4, 0, -.5), .35), ("ding", A(4, 2), .25), ("boing", A(4, 4, -.1), .35), ("pop-b", ZERO, .45), ("whoosh-b", ZERO + .02, .4), ("pop-a", A(4, 8), .35), ("whoosh-b", FLUNG, .35), ("impact-soft", A(4, 11, .28), .45), ("ding", A(4, 11, .02), .4),
    ("whoosh-a", A(5, 0, -.45), .35), ("boing", A(5, 3, -.1), .3), ("pop-b", A(5, 5, .06), .55), ("impact", HIT, .6), ("rumble", HIT, .25), ("buzz", HIT + .45, .22), ("pop-b", A(5, 13, -.04), .35),
    ("whoosh-a", A(6, 0, -.5), .35), ("pop-b", A(6, 8, -.05), .4), ("impact-soft", A(6, 8, .3), .5), *[("tick", A(6, 8, .75 + i * .42), .22) for i in range(4)], ("pop-a", A(6, 16, -.03), .4), ("ding", A(6, 19, .08), .45), ("boing", A(6, 19, .12), .25),
    ("whoosh-a", A(7, 0, -.42), .35), *[("tick", A(7, 1, .4 + i * .2), .16) for i in range(4)], ("impact-soft", A(7, 6, .2), .6), ("clank", A(7, 6, .2), .3), ("ding", A(7, 8), .25),
    ("whoosh-a", A(8, 0, -.45), .35), ("door", A(8, 0, .6), .45), ("pop-b", A(8, 1), .35), ("ding", A(8, 1, .1), .25), ("whoosh-b", FILM - 1.35, .3), ("pop-a", FILM - .92, .4)]

TITLES = [  # text, in, out (size); the first one is already there on the first frame and comes back on the last
    ("Pay with love?", 0, A(2, 0, -.25)), ("It’s in the law", A(2, 2, .35), A(3, 0, -.4)), ("Skip the roses", A(3, 3, -.1), A(3, 6, -.35)), ("Half the condo", A(3, 9, .05), A(4, 0, -.45)),
    ("Stamp duty: 0", A(4, 7), A(5, 0, -.5)), ("Just dating?", A(5, 0, .15), A(6, 0, -.55)), ("Still got a loan?", A(6, 0, .2), A(7, 0, -.5)), ("Roses die.", A(7, 1, -.1), A(7, 5, -.1)), ("Names stay.", A(7, 6, .05), A(8, 0, -.5)),
    ("Follow us", A(8, 0, .35), FILM - .75), ("Pay with love?", FILM - .6, FILM)]
NOTES = [("or your husband. It works both ways.", A(3, 8), A(4, 0, -.45)), ("Lawyer and land office fees still apply. Rules as of Dec 2026.", A(4, 7), A(5, 0, -.5)), ("Each bank has its own steps. Ask yours first.", A(6, 14), A(7, 0, -.5))]
B, J = [], []
for i, (x, a, b) in enumerate(TITLES):
    B.append(f'    <div id="t{i}" class="t clip" data-start="{a:.2f}" data-duration="{b - a:.2f}" data-track-index="0"><span id="ts{i}">{html.escape(x)}</span></div>')
    if a: J.append(f'    tl.fromTo("#ts{i}", {{ scale: 0, rotation: -7 }}, {{ scale: 1, rotation: 0, duration: .45, ease: "back.out(2.2)" }}, {a:.2f});')
    if b < FILM: J.append(f'    tl.to("#ts{i}", {{ scale: 0, duration: .16, ease: "power2.in" }}, {b - .17:.2f});')
for i, (x, a, b) in enumerate(NOTES):
    B.append(f'    <div id="n{i}" class="n clip" data-start="{a:.2f}" data-duration="{b - a:.2f}" data-track-index="1"><span id="ns{i}">{html.escape(x)}</span></div>')
    J.append(f'    tl.fromTo("#ns{i}", {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: .25 }}, {a:.2f});')
(R / "compositions/titles.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Shrik"; src: url("assets/fonts/shrikhand-latin-400-normal.woff2"); }}
    @font-face {{ font-family: "Baloo"; src: url("assets/fonts/baloo-2-latin-800-normal.woff2"); font-weight: 800; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .t {{ position: absolute; left: 60px; width: 960px; top: 290px; height: 150px; text-align: center; }}
    .t > span {{ display: inline-block; padding: 10px 20px; font: 400 104px/1.15 Shrik; color: #FF2F92; white-space: nowrap; -webkit-text-stroke: 24px #FFFFFF; paint-order: stroke fill; stroke-linejoin: round; filter: drop-shadow(0 8px 0 #C7146A); }}
    .n {{ position: absolute; left: 90px; width: 900px; top: 1420px; height: 48px; text-align: center; }}
    .n > span {{ display: inline-block; font: 800 28px/1 Baloo; color: #7A1452; background: #FFE3F0; border-radius: 24px; padding: 12px 22px 7px; white-space: nowrap; }}
  </style>
  <div id="root" data-composition-id="titles" data-width="1080" data-height="1920">
{chr(10).join(B)}
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(J)}
    window.__timelines = window.__timelines || {{}}; window.__timelines["titles"] = tl;
    }})();
  </script>
</template>
''', encoding="utf-8")


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for ws in words.values():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1) or sum(len(x[0]) + 1 for x in cur) + nxt > 22 or w[0] in BREAK:
            if len(cur) == 1 and len(groups) and len(groups[-1]) > 2 and groups[-1][-1][0][-1] not in ".?!:,": cur.insert(0, groups[-1].pop())  # never a lone word
            groups.append(cur); cur = []
B, J = [], []
for i, g in enumerate(groups):
    a, b = max(g[0][1] - .04, 0), g[-1][2] + .3
    if i + 1 < len(groups): b = min(b, groups[i + 1][0][1] - .04)
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b">' + " ".join(f'<span id="cw{i}-{k}">{html.escape(w[0])}</span>' for k, w in enumerate(g)) + "</span></div>")
    for k, w in enumerate(g):
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#FF2F92" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#7A1452" }}, {w[2]:.2f});')
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Baloo"; src: url("assets/fonts/baloo-2-latin-800-normal.woff2"); font-weight: 800; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 140px; width: 800px; top: 1306px; height: 92px; text-align: center; }}
    .b {{ display: inline-block; background: #FFFFFF; color: #7A1452; font: 800 54px/1 Baloo; padding: 18px 32px 10px; border-radius: 46px; border: 6px solid #FF2F92; box-shadow: 0 8px 0 #C7146A; white-space: nowrap; }}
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
''', encoding="utf-8")

host = lambda i, z, k: f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="0" data-duration="{FILM}" data-track-index="{z}" data-track-kind="{k}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.34"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.ogg" data-start="{t:.2f}" data-duration="{min(dur(f"assets/sfx/{f}.ogg"), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>In Malaysia, you can pay for a house with love</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #FF9CCB; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #FF9CCB; }}
      #model {{ position: absolute; inset: 0; width: 1080px; height: 1920px; z-index: 1; }}
      #logo {{ position: absolute; left: 700px; top: 192px; width: 305px; height: 68px; z-index: 6; background: #FFFFFF; border-radius: 34px; padding: 7px 22px; object-fit: contain; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
      <video id="model" class="clip" src="assets/video/model.mp4" data-start="0" data-duration="{FILM}" data-track-index="1" muted playsinline></video>
{host("titles", 3, "graphics")}
      <img id="logo" class="clip" data-start="0" data-duration="{FILM}" data-track-index="4" src="assets/horizontal-primary.svg" alt="Senang Homes" />
{host("captions", 5, "captions")}
{chr(10).join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''', encoding="utf-8")
for v, s in START.items(): print(v, s, "->", round(s + dur(f"assets/vo/{v}.wav"), 2))
print(len(groups), "captions;", [" ".join(w[0] for w in g) for g in groups])
