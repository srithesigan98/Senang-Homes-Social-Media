#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 4.2, "vo03": 7.5, "vo04": 10.9, "vo05": 15.3, "vo06": 19.6, "vo07": 22.0, "vo08": 23.6, "vo09": 25.8, "vo10": 29.1, "vo11": 32.5}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
CASTLE, POP, MOAT = W("vo01", 4), W("vo01", 5) - .02, W("vo01", 7)
DEF, SHIELDS = W("vo02", 4), [W("vo02", i) + d for i, d in ((6, .08), (7, .1), (8, .14))]
LOCK, BANG = W("vo03", 1) - .05, W("vo03", 5) + .12
SCREEN, BUGS, MONKEY = W("vo04", 1) - .04, W("vo04", 3) - .05, W("vo04", 5) - .06
GATE, HIT = W("vo05", 2) + .05, W("vo05", 7) - .02
PUSH, IN = W("vo06", 2) - .06, words["vo06"][-1][2] - .12
FIT, OK = W("vo07", 0), W("vo07", 2) + .12
FOLD = W("vo08", 3) - .04
NET, HELM, YES = W("vo09", 1) + .12, W("vo09", 4) + .14, W("vo09", 9) - .02
ASK, GOOD, UP = W("vo10", 4), W("vo10", 8) + .06, words["vo10"][-1][2] + .12
END = lambda v: words[v][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("splash", .05, .2), ("toot", CASTLE, .3), ("snap", CASTLE + .06, .25), ("splash", POP, .45), ("pop-b", MOAT, .6), ("gush", MOAT + .16, .5), ("drip", 3.5, .35),
    ("whoosh-b", END("vo01") + .04, .3), ("unroll", W("vo02", 1) - .1, .4), ("clank", DEF + .14, .45), *[("clang", t, .28) for t in SHIELDS],
    ("whoosh-b", END("vo02") + .08, .3), ("steps", 7.55, .25), *[("snap", LOCK + i * .12, .4) for i in range(5)], ("steps", BANG - .34, .3), ("impact", BANG, .7), ("rattle", BANG + .04, .35), ("impact-soft", BANG + .36, .4),
    ("whoosh-b", W("vo04", 0) - .44, .3), ("zip", SCREEN, .45), ("buzz", SCREEN + .2, .4), *[("boing", BUGS + d, .26) for d in (0, .26, .5)], ("impact", MONKEY, .55), ("scrape", MONKEY + .5, .3),
    ("whoosh-b", W("vo05", 0) - .5, .3), *[("tap", 15.6 + i * .24, .22) for i in range(9)], ("rattle", GATE, .3), ("snap", GATE + .4, .35), ("boing", HIT, .55), ("impact-soft", HIT + .5, .5), ("pop-a", HIT + .62, .35),
    ("whoosh-b", W("vo06", 0) - .48, .3), ("wheels", PUSH, .4), ("scrape", PUSH + .1, .35), ("impact-soft", IN, .5), ("ding", IN + .04, .3),
    ("whoosh-b", END("vo06") + .12, .3), ("scrape", FIT + .1, .3), ("clang", FIT + .3, .3), ("clank", OK, .5), ("ding", OK + .1, .35),
    ("whoosh-a", END("vo07") + .3, .4), ("poof", FOLD, .5), ("snap", FOLD + .32, .4), ("ding", FOLD + .42, .3),
    ("whoosh-a", END("vo08") + .5, .45), ("whip", NET - .15, .3), ("clank", HELM, .5), ("gavel", YES, .8), ("pop-a", YES + .1, .3),
    ("whoosh-b", END("vo09") + .1, .3), ("pop-a", W("vo10", 2), .3), *[("clank", ASK - .1 + i * .09, .16) for i in range(4)], ("ding", GOOD, .5),
    ("whoosh-b", UP, .3), ("steps", FILM - 5.5, .25), ("pop-b", W("vo11", 0) - .02, .35), ("spray", FILM - 4.6, .25), ("gush", FILM - 3.6, .22), ("tap", END("vo11") + .04, .4), ("splash", FILM - 2.1, .3), ("clank", FILM - 1.2, .2), ("pop-a", FILM - .55, .3)]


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
    <title>Your condo is your castle. But no moat in the corridor</title>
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
