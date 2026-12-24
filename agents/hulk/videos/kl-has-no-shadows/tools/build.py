#!/usr/bin/env python3
"""Builds cues.js, world.js (kit + scenes), compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 36.0
START = {"vo01": .1, "vo02": 2.85, "vo03": 7.95, "vo04": 12.35, "vo05": 17.4, "vo06": 21.35, "vo07": 25.75, "vo08": 29.25, "vo09": 32.7}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

(R / "assets/lib/world.js").write_text("".join((R / f"tools/{f}.js").read_text(encoding="utf-8") for f in ("kit", "scenes", "kit-end")), encoding="utf-8")
E = lambda v: words[v][-1][2]
POP = lambda i: ("pop-a", "pop-b")[i % 2]
CUT = {"vo02": .34, "vo03": .32, "vo04": .34, "vo05": .32, "vo06": .3, "vo07": .34, "vo08": .3, "vo09": .36}  # how long before the first word the camera leaves, as in scenes.js
SFX = [  # file, time, volume: each one lands on something visible
    ("ding", .06, .3), ("pop-b", W("vo01", 5), .4),
    *[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .36) for i, (v, c) in enumerate(CUT.items())],
    ("pop-a", W("vo02", 0) + .1, .34), ("pop-b", W("vo02", 2), .34), ("ding", W("vo02", 6), .4), ("impact-soft", W("vo02", 12), .4), ("pop-a", W("vo02", 12) + .1, .3),
    *[("tick", W("vo03", 0) - .2 + i * .1, .3) for i in range(12)], ("impact", W("vo03", 3) + .23, .45), ("ding", W("vo03", 3) + .3, .3), *[("tock", W("vo03", 4) + i * .22, .22) for i in range(5)], ("ding", W("vo03", 7), .4),
    ("rumble", W("vo04", 5), .22), *[("tick", W("vo04", 5) + i * .12, .2) for i in range(12)], ("pop-b", W("vo04", 5) + .9, .4), ("impact-soft", W("vo04", 15), .45),
    ("impact-soft", W("vo05", 7), .4), ("pop-a", W("vo05", 9), .36), ("tock", W("vo05", 9) + .06, .4), ("pop-b", W("vo05", 11), .36), ("tock", W("vo05", 11) + .06, .4),
    ("pop-a", W("vo06", 0), .36), ("whoosh-a", W("vo06", 3) - .1, .3), ("pop-b", W("vo06", 4), .4), ("impact-soft", W("vo06", 12), .35),
    ("rumble", W("vo07", 2) - .1, .4), ("impact", W("vo07", 2) + .45, .5), ("pop-a", W("vo07", 7) - .1, .36), ("pop-b", W("vo07", 8), .4),
    *[("tick", W("vo08", 1) + i * .11, .24) for i in range(8)], ("ding", W("vo08", 5), .34), ("whoosh-b", W("vo08", 9) - .12, .3), ("impact", W("vo08", 10) + .18, .5), ("pop-a", W("vo08", 10) + .24, .36),
    ("pop-b", W("vo09", 0), .45), ("tap", E("vo09") + .02, .5), ("pop-b", FILM - .38, .3)]
SFX = [x for x in SFX if x[1] < FILM - .1]


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for ws in words.values():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1) or sum(len(x[0]) + 1 for x in cur) + nxt > 25:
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
aud = [] if not (R / "assets/bgm/track.mp3").exists() else [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.31"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.ogg" data-start="{t:.2f}" data-duration="{min(dur(f"assets/sfx/{f}.ogg"), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>The day KL has no shadows</title>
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
