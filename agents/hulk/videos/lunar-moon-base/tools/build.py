#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 36.0
START = {"vo01": .1, "vo02": 2.8, "vo03": 7.55, "vo04": 10.1, "vo05": 12.1, "vo06": 14.6, "vo07": 18.55, "vo08": 20.91, "vo09": 25.2, "vo10": 28.55, "vo11": 31.95}  # "Lunar" lands on 22.0, bar 12 of the music

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

POP = lambda i: ("pop-a", "pop-b")[i % 2]
WH = [W("vo01", i) + .05 for i in (2, 5, 6, 7)]; L1 = W("vo02", 5) - .12; LAND = W("vo02", 1) + .12; L2 = W("vo06", 0) - .2; N12 = W("vo06", 7); ON = lambda i: N12 + .02 + i * (W("vo06", 9) - N12) / 11; HOP = W("vo07", 0) - .3  # the same sums as in world.js
SFX = [  # file, time, volume: each one lands on something visible
    *[("thud", t, .8) for t in WH], ("ding", WH[3] + .12, .25),
    ("land", LAND - .85, .4), ("impact-soft", LAND, .5), ("whoosh-a", L1 - .02, .4), *[(POP(i), W("vo02", 6) - .02 + i * .13, .35) for i in range(3)], *[x for n, i in enumerate((8, 9, 11)) for x in ((POP(n), W("vo02", i) - .04, .5), ("tick", W("vo02", i) + .02, .5))],
    ("whoosh-b", W("vo03", 0) - .34, .4), ("ding", W("vo03", 1) - .05, .25), *[("tick", W("vo03", 5) - .02 + i * .09, .5) for i in range(3)], *[(POP(i), W("vo03", 6) + .1 + i * .08, .4) for i in range(3)], ("ding", W("vo03", 6) + .2, .3),
    ("whoosh-a", W("vo04", 0) - .3, .4), ("rain", W("vo04", 0) - .2, .36), ("drip", W("vo04", 2) + .05, .5), ("drip", W("vo04", 3) + .1, .4), ("ding", W("vo04", 4) + .1, .3),
    ("whoosh-a", W("vo05", 0) - .3, .35), ("rise", W("vo05", 0) + .12, .4), ("impact-soft", W("vo05", 2) + .3, .5), ("ding", W("vo05", 2) + .42, .35),
    ("whoosh-a", L2, .35), *[("tick", L2 + .32 + i * .13, .5) for i in range(3)], ("pop-a", W("vo06", 3), .45), ("pop-b", W("vo06", 5), .45),
    ("whoosh-b", N12 - .36, .4), *[(POP(i), ON(i), .26) for i in range(12)], ("zap", W("vo06", 11) + .06, .45),
    ("whoosh-a", HOP, .4), *[("impact-soft", HOP + i * .62 + .02, .3) for i in (1, 2, 3)], ("pop-a", W("vo07", 3), .4), ("whoosh-b", W("vo08", 0) - .42, .36),
    ("impact", W("vo08", 4) - .02, .55), ("ding", W("vo08", 4) + .04, .35), ("pop-b", W("vo08", 5), .4), ("whoosh-a", W("vo09", 0) - .1, .35), ("impact-soft", W("vo09", 0) + .2, .4), ("drive", W("vo09", 0) + .2, .3), *[("tick", W("vo09", 1) + .05 + i * .1, .4) for i in range(6)], ("ding", W("vo09", 1) + .7, .25),
    ("impact-soft", W("vo10", 5), .45), ("ding", W("vo10", 5) + .04, .3), ("pop-a", W("vo10", 8) - .02, .6), ("pop-b", W("vo11", 0), .5), ("tick", W("vo11", 1), .7), ("impact-soft", W("vo11", 6), .3), ("whoosh-b", W("vo11", 8) - .5, .45)]


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


BREAK = {("vo01", 5), ("vo02", 5), ("vo06", 4), ("vo08", 3), ("vo08", 5), ("vo08", 8), ("vo09", 3), ("vo10", 9), ("vo11", 2), ("vo11", 5)}  # a new caption starts at this word
groups = []
for v, ws in words.items():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        if (v, n + 1) in BREAK: groups.append(cur); cur = []; continue
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1) or sum(len(x[0]) + 1 for x in cur) + nxt > 27:
            if len(cur) == 1 and len(groups) and len(groups[-1]) > 2 and groups[-1][-1][0][-1] not in ".?!:,": cur.insert(0, groups[-1].pop())  # never a lone word
            groups.append(cur); cur = []
B, J = [], []
for i, g in enumerate(groups):
    a, b = max(g[0][1] - .04, 0), g[-1][2] + .3
    if i + 1 < len(groups): b = min(b, groups[i + 1][0][1] - .04)
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b">' + " ".join(f'<span id="cw{i}-{k}">{html.escape(w[0])}</span>' for k, w in enumerate(g)) + "</span></div>")
    for k, w in enumerate(g):
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#FFC93C" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#FFF6E3" }}, {w[2]:.2f});')
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Outfit"; src: url("assets/fonts/Outfit-ExtraBold.ttf"); font-weight: 800; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 190px; width: 700px; top: 1112px; height: 74px; text-align: center; }}
    .b {{ display: inline-block; background: #1B1147; color: #FFF6E3; font: 800 46px/1.1 Outfit; padding: 11px 26px 13px; border-radius: 20px; white-space: nowrap; }}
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.31"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.ogg" data-start="{t:.2f}" data-duration="{min(dur(f"assets/sfx/{f}.ogg"), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>There's a moon base on Old Klang Road</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #1A0D4A; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #1A0D4A; }}
      #logo {{ position: absolute; left: 700px; top: 192px; width: 305px; height: 68px; z-index: 6; background: #FFF6E3; border-radius: 16px; padding: 5px 12px; object-fit: contain; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
{host("world", 1, "graphics")}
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
