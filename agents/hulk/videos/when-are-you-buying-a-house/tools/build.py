#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 2.15, "vo03": 5.15, "vo04": 9.8, "vo05": 13.4, "vo06": 15.2, "vo07": 17.4, "vo08": 23.5, "vo09": 27.55, "vo10": 32.35, "vo11": 34.4}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"packet", "usually", "down."}  # caption breaks the length rule gets wrong
E = lambda v: words[v][-1][2]
ZOOM, Y2, Y3 = E("vo01") + .12, W("vo02", 2) - .05, W("vo02", 4) - .05
KET, TAB, REN, FOUND, EVERY, GIVE = W("vo03", 3) - .12, W("vo03", 6) - .12, W("vo03", 9) - .12, W("vo04", 0) + .02, W("vo04", 3) - .06, W("vo04", 5) - .1
OPEN, NOTE, HOME, TEN, FIVE = W("vo06", 0) - .22, W("vo06", 1) - .04, W("vo07", 0) - .16, W("vo07", 7) - .04, W("vo07", 10) - .02
ONE, FOUR, YEARS, KEYS, YR, UFO, CTA, PUSH = W("vo08", 0) - .16, W("vo08", 2) - .06, W("vo09", 0) - .2, W("vo09", 5) - .1, W("vo09", 11) - .05, W("vo10", 0) - .5, W("vo11", 0) - .12, FILM - 1.75
SFX = [  # file, time, volume: each one lands on something visible
    ("boing", .02, .3), ("whoosh-a", ZOOM - .05, .4), ("pop-a", ZOOM + .35, .3), ("snap", Y2, .5), ("snap", Y3, .55), ("steps", W("vo03", 0) - .05, .35),
    ("whoosh-b", KET - .1, .35), ("rattle", KET + .2, .35), ("alarm", KET + .76, .25), ("boing", KET + .74, .4), ("whoosh-b", TAB - .1, .35), ("tap", TAB + .56, .5), ("alarm", TAB + .66, .25), ("pop-b", TAB + .62, .4),
    ("whoosh-b", REN - .1, .35), ("clank", REN + .25, .45), ("gush", REN + .45, .2), ("splash", FOUND, .5), ("alarm", FOUND + .06, .25), ("boing", FOUND + .02, .35), *[("impact-soft", EVERY + i * .17, .5) for i in range(3)],
    ("whoosh-a", GIVE - .1, .35), ("zip", GIVE + .1, .35), ("ding", W("vo04", 9), .45), ("pop-a", W("vo05", 2), .4), ("ding", W("vo05", 2) + .1, .3),
    ("whoosh-b", OPEN - .1, .3), ("scribble", OPEN + .12, .35), ("pop-b", NOTE, .5), ("buzz", NOTE + .3, .22), ("whistle", NOTE + .5, .3),
    ("whoosh-a", HOME - .1, .35), ("impact-soft", HOME + .18, .5), ("scrape", TEN - .05, .5), ("pop-a", TEN + .1, .35), ("gust", FIVE - .1, .5), ("rattle", FIVE + .1, .4), ("rattle", FIVE + .7, .4), ("clank", FIVE + 1.2, .35),
    ("whoosh-b", ONE - .1, .3), ("snap", ONE + .3, .6), ("whoosh-a", FOUR, .5), ("gust", FOUR + .1, .35), ("pop-b", FOUR + .88, .4), ("tap", FOUR + 1.0, .35),
    ("whoosh-b", YEARS - .1, .35), ("whip", YEARS + .25, .4), ("steps", YEARS + .5, .35), ("whoosh-a", KEYS - .1, .4), ("pop-a", KEYS + .32, .35), ("ding", YR, .4), ("clang", YR + .02, .25),
    ("slowmo", UFO - .05, .4), ("buzz", UFO + .1, .2), ("boing", W("vo10", 4), .3), ("whistle", E("vo10") - .1, .35), ("impact-soft", E("vo10") + .34, .6),
    ("pop-b", CTA + .07, .4), ("tap", W("vo11", 5), .4), ("whoosh-a", PUSH + .1, .4), ("pop-a", FILM - .36, .3)]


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
    <title>When are you buying a house?</title>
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
