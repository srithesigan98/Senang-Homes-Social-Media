#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 40.0
START = {"vo01": .25, "vo02": 3.5, "vo03": 5.2, "vo04": 8.35, "vo05": 12.0, "vo06": 14.3, "vo07": 17.55, "vo08": 20.1, "vo09": 26.95, "vo10": 29.5, "vo11": 32.0, "vo12": 35.45}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"300", "hornbill", "pays", "owner"}  # caption breaks the length rule gets wrong
PULL, KNOW = W("vo01", 5) - .28, W("vo02", 4)
FREE, IN1, IN2, IN3 = W("vo03", 4), W("vo03", 5), W("vo03", 6), W("vo03", 8)
ASK, BLD, POCK, MOTH = W("vo04", 1), W("vo04", 6), W("vo04", 9), W("vo04", 10)
RIDE, BIG, FEE = W("vo05", 0) - .34, W("vo06", 4), W("vo06", 7)
FILLS, BOOK, LOCK1, LOCK2 = W("vo07", 5), W("vo08", 3), W("vo08", 7), W("vo08", 12)
PAPER, WRIT, YES = W("vo08", 14), W("vo08", 17), W("vo08", 18)
BLOW, HIDE, FINE = W("vo09", 0), W("vo09", 1), W("vo09", 6)
FOLD, FLY, PLING = W("vo10", 2) + .05, W("vo10", 3) - .05, W("vo10", 7) + .27
ONE, YOU = W("vo11", 5), W("vo11", 9)
TOSS, INTO, END = W("vo12", 1) + .1, W("vo12", 2), words["vo12"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("purr", .05, .22), ("chime", W("vo01", 4), .18), ("whoosh-a", PULL - .02, .4), ("rattle", PULL + .35, .16), ("ding", W("vo01", 7), .3),
    ("whoosh-b", W("vo02", 0) - .36, .25), ("boing", W("vo02", 2), .22), ("pop-a", KNOW, .28),
    ("whoosh-b", W("vo03", 0) - .36, .25), ("steps", W("vo03", 0) - .06, .3), ("chime", FREE, .36), ("whip", IN1 - .14, .24), ("clank", IN1 + .06, .42), ("ding", IN1 + .12, .24), ("whip", IN2 - .14, .24), ("clank", IN2 + .06, .42), ("gust", IN2 + .1, .2), ("whip", IN3 - .14, .24), ("clank", IN3 + .06, .45), ("horn", IN3 + .2, .13),
    ("whoosh-b", W("vo04", 0) - .36, .25), ("pop-b", ASK - .02, .42), ("boing", BLD, .3), ("zip", POCK - .06, .4), ("pop-a", POCK + .08, .4), *[("tap", POCK + .12 + i * .1, .16) for i in range(6)], ("rattle", MOTH + .06, .14),
    ("whoosh-a", RIDE, .42), ("gust", RIDE + .3, .28), ("purr", RIDE + .75, .2), ("pop-b", W("vo05", 2), .22), ("purr", RIDE + 1.45, .2), ("whoosh-b", W("vo05", 4), .22),
    ("whoosh-b", W("vo06", 0) - .38, .25), ("impact", BIG - .08, .5), ("clink", W("vo06", 5), .4), ("impact-soft", FEE - .04, .45), ("pop-a", FEE, .3), ("steps", FEE + .08, .16),
    ("whoosh-b", W("vo07", 0) - .34, .25), *[("clink", W("vo07", 0) - .02 + i * .21, .2 + .02 * (i % 3)) for i in range(10)], ("ding", FILLS, .36),
    ("whoosh-b", W("vo08", 0) - .34, .25), ("impact-soft", BOOK - .06, .42), ("tap", W("vo08", 5), .2), ("impact", LOCK1 - .02, .55), ("rattle", LOCK1 + .03, .34), ("clank", LOCK1, .4), ("boing", LOCK1 + .12, .26), ("steps", W("vo08", 11) - .25, .22), ("impact", LOCK2 - .02, .55), ("rattle", LOCK2 + .03, .34), ("clank", LOCK2, .4), ("splash", LOCK2 + .12, .22),
    ("whoosh-b", PAPER - .32, .22), ("pop-b", PAPER, .35), ("scrape", WRIT - .24, .34), ("pop-a", WRIT + .04, .42), ("ding", YES, .45), ("clank", YES + .1, .3), ("rattle", YES + .3, .2),
    ("whistle", BLOW - .02, .5), ("impact-soft", BLOW + .1, .3), ("zip", HIDE, .32), ("rattle", HIDE + .25, .16), ("pop-b", FINE - .08, .46), ("boing", FINE + .04, .22),
    ("whoosh-b", W("vo10", 0) - .36, .25), ("zip", FOLD, .34), ("whoosh-a", FLY + .05, .36), ("clink", PLING, .55), ("ding", PLING + .03, .45), ("chime", PLING + .1, .26),
    ("whoosh-b", W("vo11", 0) - .38, .25), *[("clink", W("vo11", 0) + i * .23, .2) for i in range(6)], ("impact-soft", ONE - .02, .32), ("pop-b", YOU - .04, .5), ("ding", YOU + .02, .34),
    ("whoosh-b", W("vo12", 0) - .42, .25), ("whip", TOSS, .28), ("clink", INTO, .45), *[("tap", INTO + .3 + i * .17, .14) for i in range(6)], ("chime", END - .02, .45), ("tap", END + .06, .4), ("whoosh-b", FILM - 1.22, .24)]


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
    <title>This phone is being charged by 300 people</title>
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
