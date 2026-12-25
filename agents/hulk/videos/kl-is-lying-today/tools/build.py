#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 40.0
START = {"vo01": 0.1, "vo02": 2.45, "vo03": 5.7, "vo04": 9.1, "vo05": 12.8, "vo06": 19.35, "vo07": 22.2, "vo08": 28.65, "vo09": 33.45, "vo10": 37.1}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

POP = lambda i: ("pop-a", "pop-b")[i % 2]
END = words["vo10"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("whoosh-a", W("vo01", 2) - .05, .45), ("pop-b", W("vo01", 2) + .2, .5), ("whoosh-a", W("vo01", 5) - .1, .35), ("pop-a", W("vo01", 5) + .15, .45),
    ("whoosh-b", W("vo02", 1) - .3, .35), *[("tap", W("vo02", 1) + .3 + i * .3, .3) for i in range(6)],
    ("whoosh-b", W("vo03", 0) - .4, .4), ("impact", W("vo03", 5) - .05, .6), *[("tick" if i % 2 else "tap", W("vo03", 8) + i * .055, .5) for i in range(14)], ("impact-soft", W("vo03", 8) + .3, .5),
    ("whoosh-b", W("vo04", 0) - .4, .4), ("pop-a", W("vo04", 0) + .2, .35), *[("impact-soft", W("vo04", 4) + i * .63, .25) for i in range(3)], ("pop-b", W("vo04", 8), .6), ("ding", W("vo04", 8) + .04, .4),
    ("whoosh-b", W("vo05", 0) - .45, .4), ("whoosh-a", W("vo05", 6) - .1, .5), ("tap", W("vo05", 6) + .7, .5), ("ding", W("vo05", 10) - .05, .5), ("whoosh-a", W("vo05", 11) + .2, .3), ("ding", W("vo05", 14) - .3, .35), ("whoosh-a", W("vo05", 14) - .12, .35), ("impact-soft", W("vo05", 14) + .38, .5), ("pop-a", W("vo05", 14) + .45, .4),
    ("pop-a", W("vo06", 0) - .05, .35), ("whoosh-a", W("vo06", 3) - .05, .35), *[("impact-soft", W("vo06", 4) + i * .22, .3 + i * .1) for i in range(3)], ("impact", W("vo06", 6) - .1, .75),
    ("whoosh-b", W("vo07", 0) - .45, .35), *[("tick", W("vo07", 6) - .1 + i * .09, .35) for i in range(9)], ("impact-soft", W("vo07", 7) + .15, .4), *[("pop-a", W("vo07", 11) + i * .17, .45) for i in range(4)],
    ("whoosh-b", W("vo08", 0) - .4, .35), ("pop-a", W("vo08", 4), .4), ("impact-soft", W("vo08", 7) + .12, .6), ("whoosh-b", W("vo08", 12) - .6, .35), *[("tock" if i % 2 else "tick", W("vo08", 14) - .5 + i * .13, .5) for i in range(5)], ("ding", W("vo08", 14) + .15, .4),
    ("whoosh-b", W("vo09", 0) - .4, .35), *[("ding", W("vo09", q) + .3, .35) for q in (0, 2, 6)], ("whoosh-a", W("vo09", 8) - .1, .35), ("pop-b", W("vo09", 10), .5),
    ("whoosh-b", W("vo10", 0) - .45, .22), ("pop-b", W("vo10", 0) - .12, .3), ("tap", END - .08, .6), ("ding", END - .04, .3)]


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for ws in words.values():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1) or sum(len(x[0]) + 1 for x in cur) + nxt > 23:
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
    <title>KL is lying to you today</title>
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
