#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 36.0
START = {"vo01": .3, "vo02": 3.6, "vo03": 5.9, "vo04": 8.9, "vo05": 13.9, "vo06": 17.6, "vo07": 21.6, "vo08": 25.4, "vo09": 30.8}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
END = lambda v: words[v][-1][2]
TURN = [END("vo03") + .1, W("vo04", 9) + .52, END("vo05") + .22, END("vo07") + .16, END("vo08") + .14]
KICK, LIST = W("vo04", 9) + .02, W("vo05", 6) - .02
WRAP, TIGHT, MOP, SINK = W("vo06", 1), W("vo06", 4) + .02, W("vo06", 6), W("vo06", 10) + .06
SPLASH, MGMT, SHUT = SINK + .98, W("vo07", 6) - .06, W("vo07", 7) + .18
OPEN, EAT, SLAM = W("vo08", 4) + .02, W("vo08", 8), W("vo08", 13) + .12
SFX = [  # file, time, volume: each one lands on something visible
    ("pop-a", .02, .25), ("boing", 1.74, .3), ("ding", 1.88, .28), ("boing", W("vo01", 6) - .08, .3), ("ding", W("vo01", 6) + .08, .28), ("boing", W("vo01", 8), .3), ("ding", W("vo01", 8) + .16, .28),
    ("steps", W("vo02", 1) - .1, .25), ("gavel", W("vo02", 4) - .04, .5), ("steps", W("vo03", 1) - .06, .25), ("pop-b", W("vo03", 5) - .04, .55), ("ding", W("vo03", 5), .35),
    *[("whoosh-a", t, .34) for t in TURN], *[("steps", TURN[i] + .1, .22) for i in (0, 2, 3)],
    *[("tap", W("vo04", i) - .02, .35) for i in (2, 3, 4, 5)], ("whoosh-b", KICK - .16, .3), ("slap", KICK, .55), ("whip", KICK + .06, .25),
    ("impact-soft", TURN[1] + .86, .55), *[("scrape", W("vo05", i) + .1, .32) for i in (0, 1, 2)], ("pop-a", W("vo05", 3) - .2, .3), ("impact", LIST, .6),
    ("rattle", TURN[2] + .62, .2), *[("zip", WRAP + i * .2, .26) for i in range(4)], ("snap", TIGHT, .5), ("poof", TIGHT + .02, .4), ("steps", TIGHT + .5, .2), *[("spray", MOP + i * .3, .2) for i in range(3)], ("gush", SINK - .2, .45),
    ("whoosh-b", SINK + .1, .3), ("splash", SPLASH, .55), ("pop-b", SPLASH + .36, .35), ("clank", SPLASH + .62, .25), ("engine", 21.6, .22), ("wheels", 21.6, .3), ("toot", 22.45, .22),
    ("whoosh-b", MGMT - .1, .3), ("bell", MGMT + .12, .3), ("clang", SHUT, .45), ("impact-soft", SHUT, .4), ("wheels", SHUT + .02, .25),
    ("rattle", W("vo08", 0) + .1, .16), ("unroll", OPEN - .02, .4), ("ding", OPEN + .25, .35), *[("clank", OPEN + .5 + i * .22, .13) for i in range(5)], ("pop-a", EAT, .3), ("impact", SLAM, .65), ("clang", SLAM + .12, .3),
    ("pop-b", W("vo09", 0) - .02, .35), ("tap", END("vo09") + .04, .4), ("whoosh-b", FILM - 2.2, .25), ("impact-soft", FILM - 1.15, .4), ("zip", FILM - 1.1, .25), ("boing", FILM - 1.62, .22), ("pop-a", FILM - .5, .3)]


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
    <title>Whose cockroach is this?</title>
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
