#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 34.8
START = {"vo01": 0.1, "vo02": 3.15, "vo03": 6.75, "vo04": 9.95, "vo05": 12.4, "vo06": 15.7, "vo07": 19.15, "vo08": 22.2, "vo09": 28.35, "vo10": 32.2}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

POP = lambda i: ("pop-a", "pop-b")[i % 2]
END = words["vo10"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("pop-b", W("vo01", 5) - .06, .5), ("whoosh-a", W("vo01", 6) - .1, .4), ("impact-soft", W("vo01", 6) + .2, .5), ("pop-a", W("vo01", 10) - .04, .5),
    *[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - .42, .42) for i, v in enumerate(("vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09"))],
    ("impact-soft", W("vo02", 3), .6), ("whoosh-a", W("vo02", 4) - .15, .35), *[("tick", W("vo02", 7) + i * .08, .35) for i in range(5)], *[("tick", W("vo02", 7) + .36 + i * .08, .35) for i in range(4)],
    *[("tap", W("vo03", 0) - .05 + i * .24, .4) for i in range(2)], ("impact", W("vo03", 2) + .08, .65), *[("tap" if i % 2 else "tick", W("vo03", 4) + .15 + i * .14, .4) for i in range(6)], ("impact-soft", W("vo03", 7) + .05, .5), ("impact-soft", W("vo03", 7) + .2, .4),
    *[("tick", W("vo04", 0) + .1 + i * .17, .35) for i in range(4)], ("pop-a", W("vo04", 4) + .05, .4), ("impact", W("vo04", 6) + .02, .75),
    ("whoosh-a", W("vo05", 6) - .2, .3), ("pop-a", W("vo05", 6), .4), ("whoosh-b", W("vo05", 7) + .1, .3), ("pop-b", W("vo05", 7) + .3, .4), ("impact", W("vo05", 11) + .12, .65),
    *[("tick", W("vo06", 0) + i * .08, .35) for i in range(6)], *[("tap", W("vo06", 6) - .15 + i * .21, .38) for i in range(6)], ("pop-b", W("vo06", 11) - .05, .5),
    *[("tick", W("vo07", 3) - .15 + i * .12, .3) for i in range(7)], ("impact-soft", W("vo07", 6) + .1, .5), ("impact", W("vo07", 10) + .02, .7),
    ("pop-a", W("vo08", 4), .35), *[("pop-b", W("vo08", q) - .04, .45) for q in (8, 11, 17)], *[("tick", W("vo08", q) + .1 + i * .11, .3) for q in (8, 11, 17) for i in range(5)],
    *[("impact-soft", W("vo09", 0) + .1 + i * .52, .35) for i in range(2)], *[("tap" if i % 2 else "tick", W("vo09", 4) + .08 + i * .1, .35) for i in range(16)], ("ding", W("vo09", 9) + .35, .4),
    ("whoosh-b", W("vo10", 0) - .42, .25), ("pop-b", W("vo10", 0) - .04, .4), ("pop-a", W("vo10", 2), .3), ("tap", END - .08, .6), ("ding", END - .04, .3)]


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
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#D9402A" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#1D2023" }}, {w[2]:.2f});')
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Outfit"; src: url("assets/fonts/Outfit-ExtraBold.ttf"); font-weight: 800; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 190px; width: 700px; top: 1112px; height: 74px; text-align: center; }}
    .b {{ display: inline-block; background: #FBF6EA; color: #1D2023; font: 800 46px/1.1 Outfit; padding: 11px 26px 13px; border-radius: 4px; box-shadow: 5px 8px 14px rgba(20,10,4,.45); white-space: nowrap; }}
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.3"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.ogg" data-start="{t:.2f}" data-duration="{min(dur(f"assets/sfx/{f}.ogg"), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>You can break up by text. Not with a condo.</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #1D2023; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #1D2023; }}
      #logo {{ position: absolute; left: 700px; top: 192px; width: 305px; height: 68px; z-index: 6; background: #FFF6E3; border-radius: 4px; padding: 5px 12px; object-fit: contain; }}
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
