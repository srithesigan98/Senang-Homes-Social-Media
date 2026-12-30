#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 42.0
START = {"vo01": .25, "vo02": 3.5, "vo03": 5.42, "vo04": 11.72, "vo05": 14.95, "vo06": 18.72, "vo07": 21.75, "vo08": 25.85, "vo09": 29.4, "vo10": 32.55, "vo11": 37.6}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"permit"}  # caption breaks the length rule gets wrong
PAIDW, NOB, BUILT = W("vo01", 3), W("vo01", 7), W("vo01", 8)
RW, JAN, PERM, OFFER, OPT, BIG, CONT = W("vo03", 0) - .3, W("vo03", 2), W("vo03", 7), W("vo03", 10), W("vo03", 13), W("vo03", 16), W("vo03", 17)
UPTO, FIVE, PRICE, FREEZE = W("vo04", 2), W("vo04", 4), W("vo04", 6), W("vo04", 7)
AUD, ACC = W("vo05", 9), W("vo05", 10)
GOES, HOME, CANC = W("vo06", 3), W("vo06", 4), W("vo06", 6)
MONEY, BACK, ALL, FOUR = W("vo07", 2), W("vo07", 4), W("vo07", 6), W("vo07", 10)
CONDO, FINE, CHANGE = W("vo08", 4), W("vo08", 6), W("vo08", 9)
PAGES = [W("vo09", 0) + .08, W("vo09", 2) - .02, W("vo09", 4) - .02]; CRICK = words["vo09"][-1][2] + .08
ASK, WHERE, PM2, GETB, AWAY, STAMP = W("vo10", 3), W("vo10", 4), W("vo10", 7), W("vo10", 12), W("vo10", 17), words["vo10"][-1][2] + .02
END = words["vo11"][-1][2]; FOLD = END + .1
SFX = [  # file, time, volume: each one lands on something visible
    ("steps", .02, .1), ("clink", PAIDW + .02, .4), ("whip", PAIDW + .12, .16), ("gust", NOB - .3, .3), ("scrape", BUILT - .02, .34), ("clank", BUILT + .12, .4), ("rattle", BUILT + .3, .2),
    ("whoosh-b", W("vo02", 0) - .36, .25), ("boing", W("vo02", 0) - .04, .26), ("steps", W("vo02", 0), .2), ("pop-a", W("vo02", 1), .34), ("scrape", W("vo02", 2), .16), ("chime", W("vo02", 4), .3),
    ("rewind", RW, .5), ("whoosh-a", RW + .5, .2), *[("tap", JAN - .5 + i * .08, .18) for i in range(6)], ("pop-b", JAN - .06, .45), ("ding", JAN + .02, .3),
    ("whoosh-b", W("vo03", 3) - .16, .25), ("steps", W("vo03", 4) - .2, .22), ("pop-b", PERM - .06, .42), ("ding", PERM + .04, .32), ("whip", OFFER - .04, .3), ("steps", OFFER + .05, .22), ("chime", OPT, .36), ("pop-a", W("vo03", 14), .34), ("impact", BIG, .42), ("impact-soft", BIG + .22, .34), ("pop-a", CONT, .34),
    ("whoosh-b", W("vo04", 0) - .38, .25), *[("clink", W("vo04", 0) - .1 + i * .06, .1) for i in range(5)], ("pop-a", UPTO - .06, .32), ("whip", FIVE - .16, .26), ("clink", FIVE + .24, .5), ("ding", FIVE + .3, .26), ("whoosh-a", PRICE - .3, .3), ("rattle", PRICE, .26), ("freeze", FREEZE - .14, .55), ("impact-soft", FREEZE + .02, .4), ("chime", FREEZE + .1, .2),
    ("whoosh-b", W("vo05", 0) - .38, .25), ("pop-b", W("vo05", 1), .3), *[("steps", W("vo05", 0) + i * .75, .22) for i in range(3)], ("boing", W("vo05", 4), .16), ("boing", W("vo05", 6), .16), ("whip", AUD, .28), ("clink", AUD + .38, .5), ("clank", ACC + .26, .5), ("rattle", ACC + .32, .16), ("ding", ACC + .36, .36), ("ding", ACC + .62, .4),
    ("whoosh-b", W("vo06", 0) - .36, .25), ("purr", W("vo06", 1), .2), ("scrape", GOES - .3, .34), ("clank", GOES + .12, .36), ("pop-a", HOME - .16, .34), ("steps", HOME, .3), ("steps", HOME + .45, .22), ("impact-soft", CANC, .5), ("clank", CANC + .04, .32), ("gust", CANC + .1, .24),
    ("whoosh-b", W("vo07", 0) - .38, .25), ("clank", MONEY - .1, .36), ("steps", BACK - .1, .3), ("whip", BACK - .12, .22), ("chime", ALL, .4), ("clink", ALL + .02, .4), ("pop-b", FOUR - .08, .46), ("clink", FOUR + .04, .42), ("ding", FOUR + .1, .32), *[("clink", FOUR + .25 + i * .13, .14) for i in range(5)],
    ("whoosh-b", W("vo08", 0) - .36, .25), ("zip", CONDO - .22, .34), ("impact-soft", CONDO, .44), ("chime", FINE, .32), ("pop-a", W("vo08", 8), .34), ("boing", CHANGE + .06, .34), ("whip", CHANGE + .08, .2), ("pop-b", W("vo08", 11), .36),
    ("whoosh-b", W("vo09", 0) - .36, .25), *[("whip", p, .3) for p in PAGES], *[("tap", p + .26, .26) for p in PAGES], ("pop-a", W("vo09", 5) + .12, .26), ("cricket", CRICK, .55),
    ("whoosh-b", W("vo10", 0) - .36, .25), ("clink", W("vo10", 0) - .06, .26), ("pop-a", ASK - .06, .4), ("pop-b", WHERE - .04, .42), ("scrape", PM2, .24), ("ding", PM2 + .04, .22), ("pop-b", GETB - .04, .42), ("steps", GETB + .3, .2), ("scrape", W("vo10", 14), .22), ("impact", STAMP - .02, .55), ("ding", STAMP + .1, .4), *[("tap", STAMP + .14 + i * .07, .2) for i in range(5)],
    ("whoosh-b", W("vo11", 0) - .4, .25), ("zip", W("vo11", 0) - .3, .24), ("impact-soft", W("vo11", 0) + .1, .24), ("chime", END - .02, .4), ("tap", END + .04, .4), ("whoosh-a", FOLD, .4), ("impact-soft", FOLD + .36, .5), ("poof", FOLD + .38, .3), ("boing", FOLD + .46, .24)]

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
    <title>This bird paid for a condo. Nobody built it.</title>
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
