#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 40.0
START = {"vo01": .25, "vo02": 5.6, "vo03": 9.8, "vo04": 12.95, "vo05": 16.9, "vo06": 20.95, "vo07": 25.9, "vo08": 30.8, "vo09": 34.0}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"land", "crew", "mosque", "has"}  # caption breaks the length rule gets wrong
PERSON, CLIMB, PARK = W("vo01", 5), W("vo01", 7) - .15, W("vo01", 14)
TAKE, HAND = W("vo04", 2), W("vo04", 8)
RISE, GO, NOT, HOUSE = W("vo05", 2) - .1, W("vo05", 10) - .35, W("vo05", 11), W("vo05", 13)
LAB0, LAB1, APART, PUT, ZED, YEARS = W("vo06", 1), W("vo06", 5) + .2, W("vo06", 8) - .05, W("vo06", 10), W("vo06", 13) - .05, W("vo06", 14)
BUILT, TOP, MOSQUE, NAME = W("vo07", 3) - .6, W("vo07", 8) + .1, W("vo07", 11) - .05, W("vo07", 15)
LOOK, DROP = W("vo08", 7), words["vo09"][-1][2] + .1
SFX = [  # file, time, volume: each one lands on something visible
    ("chime", .02, .4), ("steps", .1, .2), ("pop-b", PERSON, .5), ("boing", PERSON + .12, .25),
    ("whoosh-b", CLIMB - .15, .3), ("zip", CLIMB + .1, .3), ("ding", CLIMB + 1.36, .4), ("horn", PARK + .06, .3), ("tap", PARK, .4),
    ("splash", W("vo02", 0) - .3, .3), ("gust", W("vo02", 3), .25), ("pop-a", W("vo02", 10), .45), ("splash", W("vo02", 10) + .55, .2),
    ("whoosh-b", W("vo03", 0) - .35, .25), ("clank", W("vo03", 3) + .14, .5), ("gush", W("vo03", 6) - .1, .22), *[("pop-a", t, .36) for t in (W("vo03", 8) - .05, W("vo03", 8) + .27, W("vo03", 10) - .05)],
    ("whoosh-b", W("vo04", 0) - .35, .25), ("whip", TAKE, .3), ("clank", TAKE + .44, .4), ("whip", HAND, .3), ("clank", HAND + .44, .45), ("ding", HAND + .5, .3),
    ("rattle", RISE, .35), *[("impact-soft", RISE + .3 + i * .09, .28) for i in (0, 2, 4)], ("steps", GO, .3), ("whoosh-a", GO + .25, .35), ("scrape", NOT, .35), ("impact", HOUSE + .02, .45),
    ("whoosh-b", W("vo06", 0) - .35, .25), *[("tap", LAB0 + (LAB1 - LAB0) * i / 7, .3) for i in range(8)], ("poof", APART, .4), ("whoosh-a", APART + .05, .35), ("rattle", PUT, .3), ("impact-soft", ZED - .05, .45), ("purr", ZED + .1, .5), *[("tap", YEARS + i * .17, .35) for i in range(3)],
    ("whoosh-b", W("vo07", 0) - .35, .25), ("rattle", BUILT, .3), *[("clank", BUILT + .2 + i * .3, .26) for i in range(4)], ("impact-soft", TOP, .55), ("pop-b", TOP + .05, .35), ("whoosh-a", MOSQUE - .3, .3), ("ding", MOSQUE + .1, .25), ("tap", NAME, .4),
    ("steps", W("vo08", 0) - .3, .2), ("chime", W("vo08", 0) + .1, .35), ("whistle", LOOK - .05, .3), ("pop-a", LOOK, .4),
    ("pop-b", W("vo09", 0) - .02, .4), ("tap", words["vo09"][-1][2] + .04, .45), ("whoosh-a", DROP, .4), ("impact-soft", DROP + 1.1, .3), ("steps", FILM - 1.4, .2)]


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
    <title>This train station is a person</title>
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
