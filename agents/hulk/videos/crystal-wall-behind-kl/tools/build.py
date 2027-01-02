#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 48.0
START = {"vo01": 0.12, "vo02": 4.48, "vo03": 9.47, "vo04": 14.68, "vo05": 17.32, "vo06": 21.17, "vo07": 27.64, "vo08": 32.19, "vo09": 36.99, "vo10": 40.21, "vo11": 44.2}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
E = lambda v: words[v][-1][2]
cut = lambda v, s="whoosh-a", k=.24: (s, W(v, 0) - .32, k)
CRY, BEST, PAP = W("vo01", 4), W("vo01", 9), W("vo01", 14); QZ, KT, ONLY, LONG = W("vo02", 1), W("vo02", 5), W("vo02", 7), W("vo02", 14)
LOTS, PRIV, OLD = W("vo03", 1) + .1, W("vo03", 11), W("vo03", 13) - .04; GETS, WANT, CASTLE = W("vo04", 3), W("vo04", 6), W("vo04", 8); YOURS, PLAN, FARM = W("vo05", 4), W("vo05", 5), W("vo05", 9)
CUTS, ASKED, LATER, STOP, SENT, FINE = (W("vo06", i) for i in (5, 10, 11, 14, 18, 20)); SWAP, THIS, FOR, LAND2 = (W("vo07", i) for i in (9, 10, 12, 13)); VIEW, ASK, TWO, ISIT, WHAT = (W("vo08", i) for i in (7, 8, 9, 13, 15))
KEY, YES, BUILD, ANO = W("vo09", 1), W("vo09", 5), W("vo09", 6), W("vo09", 10); COMES, SEAT, STAY = W("vo10", 5), W("vo10", 7), W("vo10", 14); NIGHT, DAWN = W("vo11", 0), E("vo11")
SFX = [  # file, time, volume: each one lands on something visible
    ("chime", CRY - .1, .42), ("gush", W("vo01", 6) - .05, .1), ("pop-b", BEST - .06, .4), ("whip", PAP - .1, .24), ("ding", PAP + .06, .22),
    cut("vo02"), ("chime", QZ - .2, .24), ("pop-b", KT - .05, .42), ("clink", KT + .1, .24), ("unroll", ONLY - .04, .4), *[("tap", ONLY + .12 + (LONG - ONLY) * i / 14, .16 + .01 * i) for i in range(13)], ("steps", ONLY + .1, .22), ("steps", ONLY + 1., .22), ("boing", LONG + .02, .4), ("ding", LONG + .04, .3),
    cut("vo03"), *[("pop-a", LOTS + i * .13, .3 - .012 * i) for i in range(14)], ("gush", PRIV - .45, .1), *[("tap", PRIV - .4 + i * .1, .12) for i in range(8)], ("whoosh-b", LOTS + .3, .2), ("freeze", OLD - .02, .34), ("impact-soft", OLD + .1, .3),
    cut("vo04"), ("clank", GETS - .06, .26), ("pop-a", GETS, .28), ("unroll", WANT - .02, .46), ("scribble", WANT + .18, .36), ("chime", CASTLE, .26), ("boing", CASTLE + .1, .16),
    cut("vo05"), ("whip", YOURS - .12, .22), ("clink", YOURS + .2, .46), ("pop-b", PLAN - .1, .36), *[("pop-a", PLAN + .06 + i * .12, .14) for i in range(7)], ("impact-soft", FARM + .1, .36), *[("pop-a", FARM - .12 + i * .05, .2) for i in range(6)], ("boing", FARM + .14, .18),
    cut("vo06"), ("purr", W("vo06", 0), .3), ("clank", CUTS - .1, .4), ("whoosh-b", CUTS + .1, .32), ("impact", CUTS + .56, .46), ("rattle", CUTS + .6, .2), ("pop-a", ASKED - .06, .32), ("purr", LATER, .2), ("whistle", STOP - .04, .34), ("scrape", STOP + .02, .3), ("pop-b", STOP - .26, .26), ("zip", SENT, .26), ("raps", FINE - .02, .4), ("impact-soft", FINE, .42),
    cut("vo07"), ("steps", W("vo07", 0), .24), ("pop-a", SWAP - .04, .2), ("boing", SWAP + .02, .14), ("pop-b", THIS - .06, .34), ("whip", FOR - .05, .26), ("pop-b", LAND2 - .04, .26), *[("clink", LAND2 + .02 + i * .07, .26 - .02 * i) for i in range(7)],
    cut("vo08"), ("pop-b", W("vo08", 1) + .02, .34), *[("pop-a", VIEW - .04 + i * .07, .2) for i in range(3)], ("clink", ASK - .08, .16), ("pop-b", TWO - .06, .36), ("pop-b", TWO + .12, .36), ("impact", ISIT - .02, .46), ("scrape", WHAT - .1, .34), *[("tap", WHAT + .16 + i * .15, .3) for i in range(4)], ("boing", WHAT + .7, .2),
    cut("vo09"), ("whip", KEY, .14), ("clank", W("vo09", 4) - .02, .36), ("ding", YES, .42), ("pop-a", BUILD - .02, .3), ("boing", ANO, .28), ("pop-b", ANO - .06, .3), ("rattle", ANO + .04, .14),
    cut("vo10"), *[("scribble", W("vo10", 0) + .15 + i * .32, .24) for i in range(3)], ("whoosh-a", COMES - .1, .24), ("impact-soft", COMES + .38, .32), ("gush", SEAT, .1), ("chime", STAY - .3, .4),
    ("whoosh-b", W("vo11", 0) - .3, .2), ("cricket", NIGHT + .5, .34), ("tap", W("vo11", 1), .3), ("gust", NIGHT + 1.1, .2), ("tap", DAWN - .02, .46), ("gust", DAWN - .2, .34), ("whip", DAWN + .1, .2), ("chime", DAWN + .42, .22)]
SFX = [(f, max(round(t, 2), 0), v) for f, t, v in SFX if t < FILM - .1]


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for ws in words.values():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1 and not (n + 2 == len(ws) or ws[n + 1][0][-1] in ".")) or sum(len(x[0]) + 1 for x in cur) + nxt > 22 or w[0] in BREAK:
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
    <title>There is a wall of crystal behind KL</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #D2447C; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #D2447C; }}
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
