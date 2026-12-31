#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 41.8
START = {"vo01": .2, "vo02": 4.0, "vo03": 7.2, "vo04": 12.05, "vo05": 15.5, "vo06": 18.7, "vo07": 24.3, "vo08": 27.15, "vo09": 30.85, "vo10": 34.3, "vo11": 37.6}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
E = lambda v: words[v][-1][2]
F0, N19 = W("vo01", 4) + .08, W("vo01", 9) - .02
L18, N2 = W("vo02", 3), W("vo02", 7)
UP, HIGH, LOTS, IDEA = W("vo03", 7), W("vo03", 8), W("vo03", 10), W("vo03", 14)
PL0 = W("vo04", 0) + .07; BED, STAIRS, LAMP = W("vo04", 4), W("vo04", 6), W("vo04", 9)
ROLL, LEV = W("vo05", 1) + .02, W("vo05", 8)
TWO, YES, ONE1, AUTH, ONE2, MAN = (W("vo06", i) for i in (3, 5, 6, 9, 10, 13)); CRICK = E("vo06") + .06
SO, TOO = W("vo07", 5) + .02, W("vo07", 7) + .02
EXTRA, ASK, BOTH = W("vo08", 6), W("vo08", 8), W("vo08", 11)
K1, K2 = W("vo09", 5), W("vo09", 6); OPEN = E("vo09") + .1
OUT, F19, NOB, YES2 = W("vo10", 0), W("vo10", 3), W("vo10", 6), W("vo10", 8)
OFF, C0, END = W("vo11", 0) - .12, W("vo11", 0) + 1.05, E("vo11"); C1 = C0 + 1.15; ON = END + .06
cut = lambda v: ("whoosh-b", W(v, 0) - .36, .24)
SFX = [  # file, time, volume: each one lands on something visible
    *[("tap", .12 + (F0 - .12) * i / 17, .14 + .008 * i) for i in range(18)], ("ding", F0 + .02, .34), ("pop-a", F0 + .3, .22), ("boing", N19, .34), ("pop-b", N19, .4), ("steps", N19 + .1, .14), ("whistle", N19 + .3, .13),
    cut("vo02"), ("ding", L18, .4), ("purr", L18 - .3, .1), ("pop-b", N2 - .02, .44), ("whip", N2 + .42, .26), *[("pop-a", N2 + .5 + i * .1, .24) for i in range(3)],
    cut("vo03"), ("purr", W("vo03", 2), .13), ("pop-a", UP - .2, .2), ("whoosh-a", HIGH - .06, .36), ("gust", LOTS - .2, .3), ("whip", LOTS + .1, .18), ("ding", IDEA, .4), ("chime", IDEA + .04, .42), ("tap", IDEA - .02, .4),
    cut("vo04"), ("scrape", W("vo04", 0) - .1, .24), *[("clank" if i % 2 else "impact-soft", PL0 + i * .13, .3) for i in range(6)], ("whip", BED - .2, .24), ("poof", BED, .4), ("impact-soft", BED + .02, .38), *[("tap", STAIRS - .06 + i * .07, .34) for i in range(6)], ("pop-a", STAIRS + .34, .3), ("pop-a", STAIRS + .55, .26), ("pop-b", LAMP - .06, .3), ("ding", LAMP + .18, .36), ("chime", LAMP + .24, .22),
    cut("vo05"), ("pop-a", W("vo05", 0), .2), ("unroll", ROLL, .5), *[("tap", ROLL + .3 + i * .1, .24) for i in range(6)], ("unroll", ROLL + .5, .4), ("impact-soft", ROLL + 1.02, .34), ("pop-a", W("vo05", 3), .26), ("pop-b", LEV - .4, .46), ("impact", LEV - .34, .22),
    cut("vo06"), ("pop-b", TWO - .04, .4), ("pop-b", YES - .04, .42), ("tap", ONE1, .3), ("ding", AUTH - .1, .24), ("tap", ONE2, .3), ("ding", MAN - .1, .24), ("zip", MAN + .3, .16), ("cricket", CRICK, .6), ("scrape", CRICK + .3, .14),
    cut("vo07"), ("rattle", W("vo07", 1), .2), ("purr", W("vo07", 3), .22), ("scrape", SO - .24, .22), ("impact", SO, .4), ("rattle", SO + .06, .2), ("scrape", TOO - .24, .24), ("impact", TOO, .5), ("rattle", TOO + .06, .26), ("boing", TOO + .1, .2),
    cut("vo08"), ("steps", W("vo08", 0) - .1, .24), ("whistle", W("vo08", 1) + .1, .1), ("pop-a", EXTRA, .24), ("boing", W("vo08", 7), .16), ("pop-b", ASK - .02, .42), ("tap", ASK + .06, .24), ("ding", BOTH - .04, .36), ("pop-a", BOTH, .3),
    cut("vo09"), ("steps", W("vo09", 1), .1), ("raps", K1 - .02, .6), ("raps", K2 - .02, .66), ("boing", K1 + .08, .16), ("clank", OPEN - .02, .26), ("scrape", OPEN + .02, .3), ("whip", OPEN + .28, .22), ("scribble", OPEN + .3, .26), ("chime", OPEN + .5, .26),
    cut("vo10"), ("whoosh-a", OUT + .04, .44), ("pop-b", F19 - .02, .46), ("ding", F19 + .02, .3), ("impact-soft", F19, .3), ("clank", NOB - .02, .3), ("clank", YES2 - .02, .34),
    ("whoosh-b", W("vo11", 0) - .3, .2), ("tap", OFF, .5), ("poof", OFF + .02, .2), ("steps", W("vo11", 0) - .05, .28), ("steps", W("vo11", 0) + .4, .24), *[("tap", C0 + (C1 - C0) * i / 17, .12 + .008 * i) for i in range(18)], ("ding", C1, .32), ("pop-a", C1 + .12, .2), ("tap", ON, .5), ("pop-b", ON + .02, .34), ("boing", ON + .06, .3), ("whip", ON + .5, .2)]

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
    <title>18 floors. So who built number 19?</title>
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
