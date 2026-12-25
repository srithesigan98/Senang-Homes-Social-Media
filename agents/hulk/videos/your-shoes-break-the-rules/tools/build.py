#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 40.0
START = {"vo01": .2, "vo02": 2.5, "vo03": 5.2, "vo04": 9.95, "vo05": 15.8, "vo06": 19.8, "vo07": 25.65, "vo08": 29.3, "vo09": 35.2}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
Q, Y, ROLL, N, T, D14, THR, FIRE = words["vo09"][-1][2], W("vo02", 0), W("vo03", 4) - .2, [W("vo04", i) for i in (2, 6, 8)], W("vo05", 8) - .12, W("vo06", 2) - .1, W("vo06", 16), W("vo07", 6)
SFX = [  # file, time, volume: each one lands on something visible
    ("impact-soft", .06, .3), ("clank", .4, .4), ("pop-b", .43, .4), ("boing", .5, .28),
    ("whoosh-b", Y - .1, .35), ("unroll", Y - .02, .3), ("door", W("vo02", 3) - .1, .5), ("boing", W("vo02", 3) + .15, .3),
    ("whoosh-a", W("vo03", 0) - .4, .35), ("wheels", ROLL, .22), ("impact-soft", W("vo03", 8) + .06, .55), ("pop-b", W("vo03", 4) - .03, .35), ("whoosh-b", W("vo03", 10) - .18, .3), *[("door", W("vo03", 11 + i) - .12, .4) for i in range(3)], ("pop-a", W("vo03", 13) + .1, .35),
    ("whoosh-a", W("vo04", 0) - .4, .35), *[x for a in N for x in (("impact", a, .42), ("buzz", a + .02, .16))], ("whoosh-b", W("vo04", 9) - .1, .35), ("impact-soft", W("vo04", 13) + .03, .5), ("ding", W("vo04", 13) + .06, .35), *[("tick", W("vo04", 15) + i * .09, .3) for i in range(5)],
    ("whoosh-a", W("vo05", 0) - .4, .35), *[("buzz", W("vo05", 4) + i * .28, .14) for i in range(3)], ("wheels", T - .1, .42), *[("pop-b", T + .42 + i * .2, .4) for i in range(3)], ("whoosh-b", W("vo05", 11) - .12, .4), ("door", W("vo05", 11) - .05, .5),
    ("whoosh-a", W("vo06", 0) - .4, .35), ("clank", W("vo06", 0) - .02, .45), *[("tick", D14 + i * (W("vo06", 5) + .35 - W("vo06", 2)) / 14, .4) for i in range(14)], ("ding", W("vo06", 5) + .27, .3), ("pop-a", W("vo06", 11) - .28, .35), ("coin", W("vo06", 11) + .2, .4), ("clank", W("vo06", 12) - .08, .4), ("impact-soft", W("vo06", 12) + .65, .4), ("whoosh-b", THR - .05, .35), ("impact", THR + .69, .55),
    ("whoosh-a", W("vo07", 0) - .42, .35), *[("buzz", W("vo07", 1) + i * .55, .15) for i in range(3)], ("rumble", FIRE - .1, .5), ("whoosh-b", W("vo07", 7) - .1, .4), ("door", W("vo07", 10) - .1, .5), ("ding", W("vo07", 10) + .1, .35),
    ("whoosh-a", W("vo08", 0) - .4, .3), *[("pop-a", W("vo08", 3) - .3 + i * .17, .3) for i in range(3)], ("whoosh-a", W("vo08", 4) - .32, .3), ("pop-b", W("vo08", 10) - .05, .3), ("whoosh-b", W("vo08", 14) - .1, .4), ("ding", W("vo08", 14) + .55, .35),
    ("whoosh-a", W("vo09", 0) - .4, .35), ("pop-b", W("vo09", 0) - .02, .4), ("pop-a", W("vo09", 2), .3), ("impact-soft", Q + .04, .4), ("tick", Q + .06, .5), ("door", FILM - 2.05, .35), *[("pop-a", FILM - 1.72 + i * .2, .25) for i in range(3)], ("door", FILM - 1.2, .35), ("unroll", FILM - 1.02, .3), ("whoosh-b", FILM - .78, .25)]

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
    .g {{ position: absolute; left: 190px; width: 700px; top: 1112px; height: 74px; text-align: center; }}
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
    <title>Your shoes are breaking the rules</title>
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
