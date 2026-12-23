#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 41.2
START = {"vo01": .12, "vo02": 3.72, "vo03": 6.45, "vo04": 14.95, "vo05": 19.75, "vo06": 23.35, "vo07": 26.4, "vo08": 30.6, "vo09": 36.65}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

SFX = [  # file, time, volume: each one lands on something visible
    ("whoosh-short.mp3", .3, .3), ("whoosh-short.mp3", 1.2, .3), ("impact-bass-2.mp3", W("vo01", 5), .5), ("pop.mp3", W("vo01", 6), .4),
    ("whoosh-short.mp3", W("vo02", 0) - .2, .35), ("click-soft.mp3", W("vo02", 2), .6), ("pop.mp3", W("vo02", 6), .4), ("typing.mp3", W("vo02", 7) - .1, .35),
    ("whoosh-cinematic.mp3", W("vo03", 0) - .35, .22), ("pop.mp3", W("vo03", 2), .4), ("whoosh-short.mp3", W("vo03", 4), .35), ("impact-bass-2.mp3", W("vo03", 9), .4),
    ("typing.mp3", W("vo03", 14), .35), ("impact-bass-1.mp3", W("vo03", 20), .45),
    ("impact-bass-1.mp3", W("vo04", 0) + .15, .5), ("click-soft.mp3", W("vo04", 5), .6), ("whoosh-short.mp3", W("vo04", 11) - .1, .35), ("pop.mp3", W("vo04", 12), .4), ("click-soft.mp3", W("vo04", 14), .6),
    ("typing.mp3", W("vo05", 0), .4), ("impact-bass-2.mp3", W("vo05", 5), .55),
    ("whoosh-short.mp3", W("vo06", 0) - .15, .35), ("pop.mp3", W("vo06", 3), .45),
    ("impact-bass-1.mp3", W("vo07", 0) + .06, .85), ("pop.mp3", W("vo07", 3), .35), ("whoosh-short.mp3", W("vo07", 6), .35), ("impact-bass-2.mp3", W("vo07", 13), .45),
    ("pop.mp3", W("vo08", 1), .4), ("whoosh-cinematic.mp3", W("vo08", 6) - .1, .3), ("impact-bass-2.mp3", W("vo08", 7) + .3, .5), ("pop.mp3", W("vo08", 11), .5),
    ("whoosh-short.mp3", W("vo09", 0) - .2, .35), ("ding.ogg", W("vo09", 5) + .15, .4), ("pop.mp3", words["vo09"][-1][2] + .3, .5)]


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for ws in words.values():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1) or sum(len(x[0]) + 1 for x in cur) + nxt > 24:
            if len(cur) == 1 and groups and len(groups[-1]) > 2 and groups[-1][-1][0][-1] not in ".?!:,": cur.insert(0, groups[-1].pop())  # never a lone word
            groups.append(cur); cur = []
B, J = [], []
for i, g in enumerate(groups):
    a, b = max(g[0][1] - .04, 0), g[-1][2] + .25
    if i + 1 < len(groups): b = min(b, groups[i + 1][0][1] - .04)
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b" id="cb{i}">' + " ".join(f'<span id="cw{i}-{k}">{html.escape(w[0])}</span>' for k, w in enumerate(g)) + "</span></div>")
    J.append(f'    tl.set("#cb{i}", {{ rotation: {(-1, .7, -.4, 1)[i % 4]} }}, 0);')
    for k, w in enumerate(g):
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#F5B82E" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#FBF7EE" }}, {w[2]:.2f});')
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Outfit"; src: url("assets/fonts/Outfit-SemiBold.ttf"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 130px; width: 700px; top: 1158px; height: 84px; text-align: center; }}
    .b {{ display: inline-block; background: #14241F; color: #FBF7EE; font: 600 46px/1.1 Outfit; padding: 13px 26px 16px; white-space: nowrap; }}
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.15" data-fade-in="0.1" data-fade-out="1"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}" data-start="{t:.2f}" data-duration="{min(dur(f"assets/sfx/{f}"), 1.5, round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Your keys are late. That's RM164 a day.</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #8CC7BD; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #8CC7BD; }}
      #logo {{ position: absolute; left: 712px; top: 196px; width: 318px; height: 70px; z-index: 6; background: #FBF7EE; padding: 5px 12px; object-fit: contain; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
{host("stage3d", 1, "graphics")}
{host("heads", 3, "graphics")}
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
