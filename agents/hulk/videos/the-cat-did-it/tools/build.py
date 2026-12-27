#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 3.4, "vo03": 8.9, "vo04": 15.2, "vo05": 18.9, "vo06": 24.1, "vo07": 27.7, "vo08": 31.0}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"pushed", "lands", "hundred", "edge", "run", "Look"}  # caption breaks the length rule gets wrong
PUSH, ME, RULE, FLASH = W("vo01", 3) - .02, W("vo01", 5) - .06, W("vo01", 9) - .1, W("vo02", 11) + .1
LAW, MUG, FALL = W("vo03", 3), W("vo03", 4) + 1.25, W("vo03", 11)
WIND, NICE, JOB, SURE = [W("vo04", i) for i in (2, 3, 5, 10)]
WET, DRIP, NEIGH, POOL = [W("vo05", i) for i in (1, 4, 7, 13)]
POTS = [W("vo06", i) + .24 for i in (1, 3, 6)]
BOX, JUMP = W("vo06", 8), W("vo06", 10) - .05
LOOK, LAND, UP = W("vo07", 3), W("vo07", 7) + .06, words["vo07"][-1][2] + .62
SFX = [  # file, time, volume: each one lands on something visible
    ("whistle", .02, .22), ("pop-b", PUSH, .5), ("whoosh-a", PUSH + .05, .4), ("tap", ME + .1, .4), ("clank", RULE - .2, .3), ("pop-a", RULE, .4),
    ("gust", 3.05, .5), *[("pop-a", t, .3) for t in (4.72, 5.44, 6.1)], ("snap", FLASH, .6), ("tap", FLASH + .2, .4),
    ("slowmo", W("vo03", 0) - .5, .5), ("scribble", LAW, .3), ("tap", W("vo03", 4) + .75, .35), ("clank", MUG, .55), ("tap", FALL, .4),
    *[("whoosh-b", W("vo03", i) - .3, .28) for i in (13, 15, 17)], ("boing", W("vo03", 14), .3), ("rattle", W("vo03", 16), .25), ("pop-b", W("vo03", 18), .3),
    ("gust", W("vo04", 0) - .2, .45), ("pop-a", W("vo04", 1), .3), ("whistle", W("vo04", 1) + .1, .2), ("boing", NICE, .3), ("clank", JOB - .1, .35), ("steps", JOB + .1, .3), ("zip", W("vo04", 9) - .1, .4), ("ding", SURE, .4),
    ("whoosh-b", W("vo05", 0) - .35, .25), ("gush", WET - .3, .3), ("drip", DRIP, .4), ("drip", DRIP + .33, .35), ("drip", DRIP + .66, .35), ("pop-b", NEIGH, .45), ("whoosh-b", W("vo05", 8) - .25, .25), ("buzz", W("vo05", 8) + .1, .3), ("splash", W("vo05", 12) + .8, .35),
    ("whoosh-b", W("vo06", 0) - .35, .25), *[("tap", t, .5) for t in POTS], ("whoosh-b", W("vo06", 7) - .3, .25), ("impact-soft", BOX + .15, .5), ("whip", JUMP, .35), ("poof", JUMP + .42, .4), ("purr", JUMP + .5, .55),
    ("whoosh-a", W("vo07", 0) - .5, .35), ("ding", 27.95, .25), ("whistle", LOOK, .4), ("impact", LAND, .8), ("clang", LAND, .4), ("alarm", LAND + .1, .22),
    ("gust", UP - .1, .5), ("pop-b", W("vo08", 0) - .02, .4), ("tap", FILM - 6.15, .4), ("steps", FILM - 5.5, .2), ("pop-a", FILM - 3.9, .25), ("whoosh-a", FILM - 3.15, .25), ("tap", FILM - 2.75, .4), ("scrape", FILM - 1.5, .4)]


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
    .g {{ position: absolute; left: 190px; width: 700px; top: 1092px; height: 74px; text-align: center; }}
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
    <title>Your cat pushed the plant. You broke the rule</title>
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
