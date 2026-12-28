#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .35, "vo02": 4.15, "vo03": 7.15, "vo04": 11.75, "vo05": 14.1, "vo06": 18.0, "vo07": 20.95, "vo08": 25.95, "vo09": 30.05, "vo10": 33.3}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
END = lambda v: words[v][-1][2]
DIVE = [W("vo02", 0) - .78, END("vo03") + .34, END("vo06") + .42, END("vo07") + .22, END("vo08") + .22, FILM - 1.36]
BUST, FALL1, FALL2 = (W("vo01", i) - .1 for i in (3, 4, 5))
PEEL, LAW, GO, STOP, AWAY = W("vo02", 2) - .04, W("vo03", 2), W("vo03", 3) - .1, W("vo03", 5) - .02, W("vo03", 9) + .02
KNOCK, STEP1, BEEP, DUD = W("vo04", 4) - .04, W("vo05", 1) - .04, W("vo05", 6) - .02, W("vo06", 4) - .02
CHEST, MARK = W("vo07", 3) - .08, W("vo07", 7) - .04
HITP, PLUG, BILL, YOURS = W("vo08", 2) - .02, W("vo08", 5) - .24, W("vo08", 6) - .06, W("vo08", 9) - .02
MAPS, HUNG = W("vo09", 5) - .06, W("vo09", 9) + .06
SFX = [  # file, time, volume: each one lands on something visible
    ("clank", 0, .5), ("impact-soft", 0, .4), ("drip", .55, .35), ("drip", .9, .4), ("gush", BUST, .3), ("splash", FALL1 + .2, .24), ("honk", END("vo01") + .1, .24), ("splash", END("vo01") + .02, .36), ("pop-b", END("vo01") - .02, .32), ("shower-1", END("vo01"), .16),
    *[("whoosh-a", t, .36) for t in DIVE],
    ("unroll", PEEL, .5), ("boing", W("vo02", 3), .32), ("zap", W("vo02", 5), .3), ("pop-b", W("vo02", 7) - .04, .35), ("impact-soft", LAW, .45), *[("boing", GO + .02 + i * .29, .22) for i in range(3)],
    ("slap", STOP, .5), ("impact", STOP + .02, .35), ("ding", W("vo03", 7), .35), ("clank", AWAY, .5), ("ding", AWAY + .1, .4),
    *[("knock", KNOCK + .06 + i * .25, .5) for i in range(3)], ("pop-b", W("vo04", 9), .35), ("whoosh-b", STEP1, .3), *[("tick", STEP1 + .2 + i * .2, .22) for i in range(5)],
    *[("beep", BEEP + i * .62, .3) for i in range(4)], ("scribble", W("vo05", 9) - .02, .3), ("whoosh-b", W("vo06", 1), .22), ("whistle", W("vo06", 1) + .42, .28), ("toot", DUD, .28),
    ("rattle", W("vo07", 0) - .08, .3), ("door", CHEST, .4), ("chime", CHEST + .04, .34), ("unroll", W("vo07", 4) - .06, .5), ("scribble", W("vo07", 5), .3), *[("tap", MARK + i * .17, .42) for i in range(4)], ("bell", W("vo07", 10) - .02, .32),
    ("buzz", DIVE[3] + .5, .34), ("buzz", DIVE[3] + .86, .38), ("gush", HITP, .5), ("splash", HITP + .16, .35), ("slap", PLUG, .6), ("unroll", BILL, .5), *[("coin", BILL + .18 + i * .16, .22) for i in range(4)], ("gavel", YOURS, .6), ("impact", YOURS, .4),
    ("steps", DIVE[4] + .72, .25), ("impact-soft", W("vo09", 2) + .14, .3), ("unroll", MAPS, .4), ("whoosh-b", W("vo09", 8) - .1, .25), ("clank", HUNG, .55), ("ding", HUNG + .1, .4), ("pop-a", HUNG + .3, .3),
    ("pop-b", W("vo10", 0) - .02, .35), ("tap", END("vo10") + .04, .4), ("whoosh-b", FILM - .34, .28)]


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
    <title>One nail can flood three homes</title>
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
