#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 42.0
START = {"vo01": .2, "vo02": 3.5, "vo03": 5.75, "vo04": 10.2, "vo05": 12.95, "vo06": 15.9, "vo07": 22.95, "vo08": 27.3, "vo09": 32.95, "vo10": 37.6}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
Q, SNAP, ALL, HEAP, LIFT = words["vo10"][-1][2], W("vo03", 7) + .05, W("vo06", 11) - .15, W("vo06", 13) + .35, W("vo06", 15)
SFX = [  # file, time, volume: each one lands on something visible
    ("whoosh-b", W("vo01", 2) - .15, .35), ("pop-b", W("vo01", 2) + .1, .4), *[("tick", W("vo01", 2) + .16 + i * .075, .3) for i in range(12)], ("impact-soft", W("vo01", 2) + .85, .35),
    ("pop-a", W("vo02", 0) - .1, .35), ("pop-b", W("vo02", 3) - .05, .35), ("pop-a", W("vo02", 4) - .05, .35),
    ("whoosh-a", W("vo03", 0) - .36, .35), ("unroll", W("vo03", 3) - .1, .28), ("boing", SNAP, .5), ("whoosh-b", SNAP + .04, .3), ("impact-soft", SNAP + .6, .4), ("pop-b", W("vo03", 10) - .03, .45),
    ("whoosh-b", W("vo04", 0) - .36, .3), ("pop-b", W("vo04", 2), .5), ("whoosh-a", W("vo04", 4) - .05, .45), ("tick", W("vo04", 6) + .1, .35), ("tick", W("vo04", 6) + .55, .3),
    ("whoosh-a", W("vo05", 0) - .36, .3), *[("tick", W("vo05", 0) + .1 + i * .35, .3) for i in range(3)], ("whoosh-b", W("vo05", 5) - .12, .25), ("impact", W("vo05", 5) + .2, .6), ("boing", W("vo05", 5) + .24, .3), ("pop-b", W("vo05", 7) - .02, .5),
    ("whoosh-b", W("vo06", 0) - .38, .3), ("pop-a", W("vo06", 2) - .03, .4), ("impact-soft", W("vo06", 7) + .22, .55), ("pop-b", W("vo06", 7) + .38, .4), ("whoosh-a", ALL, .3), *[("tick" if i % 3 else "pop-a", ALL + .24 + i * (HEAP - ALL) / 14, .32) for i in range(14)], ("impact-soft", HEAP + .2, .45),
    ("whoosh-a", W("vo06", 14) - .3, .3), ("engine", W("vo06", 14) - .1, .25), ("ding", LIFT - .03, .3), ("pop-b", W("vo06", 17) - .06, .4), *[("coin", LIFT + .87 + i * .34, .25) for i in range(3)],
    ("whoosh-b", W("vo07", 0) - .38, .3), ("pop-a", W("vo07", 6) - .03, .4), ("gavel", W("vo07", 10), .65), ("impact", W("vo07", 10) + .01, .4),
    ("whoosh-a", W("vo08", 0) - .4, .35), ("servo", W("vo08", 0) - .2, .22), ("pop-a", W("vo08", 1) - .03, .35), ("gavel", W("vo08", 6), .6), ("ding", W("vo08", 6) + .05, .35), ("engine", W("vo08", 7) - .1, .2), ("engine", W("vo08", 11), .2), ("pop-b", W("vo08", 13) - .03, .45),
    ("whoosh-b", W("vo09", 0) - .38, .3), ("unroll", W("vo09", 0) - .15, .28), ("pop-a", W("vo09", 3) - .1, .3), ("ding", W("vo09", 6) + .05, .3), ("buzz", W("vo09", 10), .22), ("pop-b", W("vo09", 12) - .03, .45),
    ("whoosh-a", W("vo10", 0) - .48, .4), ("pop-b", W("vo10", 0) - .02, .4), ("pop-a", W("vo10", 2), .3), ("impact-soft", Q + .04, .45), ("tick", Q + .06, .6), ("whoosh-b", FILM - 1.45, .22)]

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
    <title>One flat. 414 parking bays</title>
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
