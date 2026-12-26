#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 36.0
START = {"vo01": .3, "vo02": 2.65, "vo03": 6.75, "vo04": 11.6, "vo05": 16.1, "vo06": 20.95, "vo07": 25.5, "vo08": 31.1}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
P, L, DROP, SAYS, THIS, EV, BITE, ILL = W("vo02", 0), W("vo02", 10), W("vo03", 8), W("vo03", 10), W("vo03", 13), W("vo04", 4), W("vo04", 9), W("vo04", 13)
THEY, REM, OUT, BILL, ADD, NEI, VOTE, OKQ, READ = W("vo05", 4), W("vo05", 6), W("vo05", 8), W("vo05", 13), W("vo06", 4), W("vo06", 10), W("vo06", 11), W("vo07", 9), W("vo07", 12)
SFX = [  # file, time, volume: each one lands on something visible
    *[("tick", i * .5 + .02, .5) for i in range(3)], *[("ding", W("vo01", 3) + i * .11, .3) for i in range(3)], ("whoosh-b", P - .1, .35), ("boing", W("vo02", 3) - .03, .3), ("unroll", L - .62, .35), ("whoosh-a", L - .32, .3), ("impact-soft", L + .3, .5),
    ("whoosh-a", W("vo03", 0) - .42, .35), ("whoosh-b", W("vo03", 3) - .1, .3), ("clank", DROP, .5), ("ding", DROP + .1, .3), ("impact-soft", DROP + .7, .3), ("whoosh-a", SAYS - .12, .3), *[("pop-a", SAYS + i * .06, .28) for i in range(5)], ("pop-b", THIS - .1, .45), ("boing", THIS + .06, .3),
    ("whoosh-b", W("vo04", 0) - .42, .35), *[("pop-a", EV - .05 + i * .13, .32) for i in range(4)], ("whoosh-a", W("vo04", 6) - .26, .3), ("clank", BITE, .55), ("pop-b", BITE + .04, .4), ("whoosh-a", W("vo04", 10) - .26, .3), ("whoosh-b", ILL - .08, .3), *[("buzz", ILL + .02 + i * .37, .16) for i in range(2)],
    ("whoosh-a", W("vo05", 0) - .44, .35), ("tick", W("vo05", 0) + .35, .45), ("ding", THEY - .25, .35), ("door", THEY - .1, .55), ("whoosh-b", REM - .3, .3), ("impact", REM, .5), ("wheels", OUT + .05, .35), ("unroll", W("vo05", 10), .4), ("impact-soft", BILL, .55),
    ("whoosh-b", W("vo06", 0) - .42, .35), ("impact", ADD, .5), ("pop-a", W("vo06", 7), .35), ("whoosh-a", NEI - .3, .3), *[("pop-a", NEI - .1 + i * .05, .2) for i in range(6)], *[("pop-b", VOTE - .06 + i * .07, .32) for i in range(4)],
    ("whoosh-a", W("vo07", 0) - .42, .35), ("pop-a", W("vo07", 6) + .18, .4), ("pop-b", OKQ, .4), ("buzz", OKQ + .03, .13), ("whoosh-b", W("vo07", 10) - .3, .35), *[("tick", READ + i * .3, .4) for i in range(4)], ("ding", W("vo07", 14), .35),
    ("whoosh-a", W("vo08", 0) - .42, .35), ("pop-b", W("vo08", 0) - .02, .4), ("pop-a", W("vo08", 2), .3), ("impact-soft", words["vo08"][-1][2] + .04, .4), ("whoosh-b", FILM - .8, .25), ("pop-a", FILM - .47, .35)]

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
    <title>Your pet has three days</title>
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
