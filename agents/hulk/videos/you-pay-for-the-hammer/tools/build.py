#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": 0.1, "vo02": 4.22, "vo03": 8.87, "vo04": 13.16, "vo05": 17.27, "vo06": 23.53, "vo07": 29.44, "vo08": 35.15}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

POP = lambda i: ("pop-a", "pop-b")[i % 2]
END = words["vo08"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("whoosh-a", W("vo01", 3) - .25, .35), ("impact", W("vo01", 3), .55), ("clang", W("vo01", 3), .35), ("whoosh-a", W("vo01", 7) - .25, .35), ("impact", W("vo01", 7), .7), ("clang", W("vo01", 7) + .05, .45), ("pop-b", W("vo01", 9), .35), ("flap", W("vo01", 12) - .3, .5), ("boing", W("vo01", 12) + .05, .35),
    ("whoosh-b", W("vo02", 0) - .4, .35), ("whoosh-a", W("vo02", 6) - .15, .3), ("impact-soft", W("vo02", 8) - .02, .65), ("ding", W("vo02", 8) + .05, .35), ("pop-a", W("vo02", 14) - .12, .45), ("bell", W("vo02", 14), .3),
    ("whoosh-b", W("vo03", 0) - .4, .35), ("whoosh-a", W("vo03", 4) + .45, .35), ("impact", W("vo03", 7), .55), ("pop-b", W("vo03", 12) - .04, .45),
    ("whoosh-b", W("vo04", 0) - .4, .35), ("boing", W("vo04", 1) - .05, .4), ("flap", W("vo04", 5) - .2, .5), ("pop-a", W("vo04", 7) - .06, .45), ("tap", W("vo04", 10) - .04, .45), ("pop-b", W("vo04", 11) - .05, .4), ("tick", W("vo04", 13), .5),
    ("whoosh-b", W("vo05", 0) - .4, .35), *[("tap", W("vo05", 0) + i * .13, .35) for i in range(4)], ("whoosh-a", W("vo05", 5) - .2, .35), ("impact", W("vo05", 7) + .02, .7), ("clang", W("vo05", 7) + .06, .45), ("whoosh-b", W("vo05", 9) - .28, .3), ("coin", W("vo05", 11), .4), ("pop-a", W("vo05", 14) - .04, .45), ("coin", W("vo05", 14) + .15, .35), ("pop-b", W("vo05", 16) - .04, .45), ("coin", W("vo05", 16) + .15, .35), ("pop-a", W("vo05", 21) - .04, .45), ("coin", W("vo05", 21) + .15, .35),
    ("whoosh-b", W("vo06", 0) - .4, .35), ("impact-soft", W("vo06", 2), .6), ("impact-soft", W("vo06", 4), .4), ("boing", W("vo06", 7) - .08, .4), ("whoosh-b", W("vo06", 9) - .28, .3), *[("tap", W("vo06", 9) + .1 + i * .28, .4) for i in range(2)], ("pop-b", W("vo06", 12), .4), ("flap", W("vo06", 14) - .1, .4), ("flap", W("vo06", 16), .35), ("impact-soft", W("vo06", 19), .5), ("boing", W("vo06", 19) + .06, .35),
    ("whoosh-b", W("vo07", 0) - .4, .35), ("pop-a", W("vo07", 4) - .04, .4), ("impact-soft", W("vo07", 7), .6), ("whoosh-b", W("vo07", 9) - .28, .3), *[("tick", W("vo07", 10) + i * (W("vo07", 13) - W("vo07", 10)) / 5, .5) for i in range(5)], ("pop-b", W("vo07", 14) - .05, .5), ("boing", W("vo07", 17) - .1, .4),
    ("whoosh-b", W("vo08", 0) - .45, .22), ("pop-b", W("vo08", 0) - .12, .3), ("tap", END - .08, .6), ("ding", END - .04, .3)]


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
    <title>The council can knock down your new kitchen. And send you the bill.</title>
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
