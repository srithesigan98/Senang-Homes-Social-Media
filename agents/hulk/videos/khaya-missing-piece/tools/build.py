#!/usr/bin/env python3
"""Builds compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
def dur(f): return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)
START = {"vo01": .10, "vo02": 3.85, "vo03": 10.35, "vo04": 12.55, "vo05": 15.55, "vo06": 22.45, "vo07": 26.95, "vo08": 33.0}
SFX = [  # file, time, volume
    ("click-soft", .30, .55), ("click-soft", .72, .5), ("click-soft", 1.14, .55), ("click-soft", 1.56, .5), ("click-soft", 1.98, .55),
    ("whoosh-short", 2.40, .4), ("impact-bass-1", 3.12, .55), ("pop", 4.05, .4), ("click-soft", 4.78, .5), ("impact-bass-2", 5.74, .4),
    ("whoosh-short", 7.25, .3), ("pop", 8.35, .35), ("pop", 10.5, .45), ("impact-bass-1", 14.18, .8), ("pop", 14.5, .35),
    ("whoosh-short", 15.5, .35), ("pop", 17.6, .3), ("click-soft", 19.28, .7), ("impact-bass-2", 19.5, .6), ("whoosh-cinematic", 21.9, .2),
    ("pop", 22.55, .3), ("pop", 22.85, .35), ("impact-bass-2", 24.48, .4), ("impact-bass-2", 25.0, .4), ("pop", 25.55, .45), ("pop", 26.0, .5),
    ("whoosh-short", 27.4, .35), ("click-soft", 28.55, .7), ("whoosh-cinematic", 29.2, .35), ("impact-bass-1", 30.52, .5),
    ("whoosh-short", 32.92, .35), ("pop", 35.38, .55), ("whoosh-short", 37.12, .35), ("impact-bass-2", 37.5, .35)]

groups = []
for vid, s0 in START.items():
    cur = []
    words = json.loads((R / f"assets/vo/{vid}.words.json").read_text())
    for n, w in enumerate(words):
        cur.append((w["text"], round(s0 + w["start"], 2), round(s0 + w["end"], 2)))
        chars = sum(len(x[0]) + 1 for x in cur)
        nxt = len(words[n + 1]["text"]) if n + 1 < len(words) else 99
        if w["text"][-1] in ".?!" or (w["text"][-1] in "," and len(cur) > 1) or chars + nxt > 24:
            groups.append(cur); cur = []
    if cur: groups.append(cur)
B, J = [], []
for i, g in enumerate(groups):
    a = max(g[0][1] - .04, 0); b = g[-1][2] + .22
    if i + 1 < len(groups): b = min(b, groups[i + 1][0][1] - .04)
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b" id="cb{i}">' + " ".join(f'<span id="cw{i}-{k}">{html.escape(w[0])}</span>' for k, w in enumerate(g)) + "</span></div>")
    J.append(f'    tl.set("#cb{i}", {{ rotation: {(-1, .7, -.4, 1)[i % 4]} }}, 0);')
    for k, w in enumerate(g):
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#F5B82E" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#FBF7EE" }}, {w[2]:.2f});')
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Outfit"; src: url("assets/fonts/Outfit-SemiBold.ttf"); font-weight: 600; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 120px; width: 660px; top: 1158px; height: 84px; text-align: center; }}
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
''')
host = lambda i, z, k: f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="0" data-duration="{FILM}" data-track-index="{z}" data-track-kind="{k}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.15" data-fade-in="0.1" data-fade-out="0.5"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{min(dur(f"assets/sfx/{f}.mp3"), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>The Missing Piece: Khaya Residences, Bangsar</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #F5B82E; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #F5B82E; }}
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
