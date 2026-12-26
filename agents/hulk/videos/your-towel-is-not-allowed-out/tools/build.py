#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 36.0
START = {"vo01": .3, "vo02": 2.7, "vo03": 7.1, "vo04": 12.75, "vo05": 17.65, "vo06": 22.9, "vo07": 26.4, "vo08": 30.8}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"rules", "building", "towel", "question"}  # caption breaks the length rule gets wrong
NOT1, OUT1, NAME = W("vo01", 3), W("vo01", 5), W("vo02", 5)
RAIL, N1, POLE, N2, YB, FINE = W("vo03", 2), W("vo03", 3), W("vo03", 5), W("vo03", 9), W("vo03", 11), W("vo03", 17)
INS, SAYS, OK4, ADD = W("vo04", 0), W("vo04", 5), W("vo04", 6), W("vo04", 11)
GET, ONE, BUT5, WRI, BEF, NOT6, AFT = W("vo05", 5), W("vo05", 7), W("vo05", 14), W("vo06", 3), W("vo06", 5), W("vo06", 6), W("vo06", 7)
ASK, WHERE, WASH = W("vo07", 3), W("vo07", 7), W("vo07", 10)
SFX = [  # file, time, volume: each one lands on something visible
    ("pop-b", NOT1 - .1, .4), ("buzz", NOT1, .16), ("whoosh-a", OUT1 - .02, .35), ("impact-soft", OUT1 + .32, .6), ("boing", OUT1 + .36, .25),
    ("whoosh-b", W("vo02", 0) - .42, .35), ("unroll", W("vo02", 0) - .25, .3), ("tick", NAME - .02, .5), ("pop-a", NAME + .1, .4),
    ("whoosh-a", W("vo02", 7) - .36, .3), *[("impact-soft", W("vo02", 7 + i) - .03, .45) for i in range(4)], *[("tick", W("vo02", 7 + i) - .03, .4) for i in range(4)],
    ("whoosh-b", W("vo03", 0) - .42, .35), ("whoosh-a", RAIL - .3, .3), ("pop-b", RAIL, .35), ("buzz", N1 - .02, .26), ("unroll", POLE - .1, .35), ("buzz", N2 - .02, .26), ("whoosh-b", YB - .35, .25), ("boing", YB + .1, .3), ("whoosh-a", FINE - .3, .25), ("impact-soft", FINE, .6),
    ("whoosh-a", INS - .42, .35), ("pop-b", INS + .02, .4), ("pop-a", SAYS - .4, .35), ("ding", OK4, .35), ("whoosh-a", ADD - .2, .3), ("impact", ADD + .03, .45),
    ("whoosh-b", W("vo05", 0) - .42, .35), *[("pop-a", GET - .45 + i * .16, .3) for i in range(3)], ("door", ONE - .02, .45), ("whoosh-a", ONE + .24, .4), ("ding", W("vo05", 9), .22), ("pop-b", BUT5, .35), ("tick", BUT5 + .2, .4), ("tick", BUT5 + .45, .4), ("buzz", W("vo05", 16) - .08, .14),
    ("whoosh-b", W("vo06", 0) - .42, .35), ("whoosh-a", WRI - .14, .25), ("impact", BEF, .5), ("clank", BEF + .14, .25), ("impact-soft", NOT6 + .16, .5), ("buzz", AFT - .06, .26),
    ("whoosh-a", W("vo07", 0) - .42, .35), ("pop-a", ASK, .35), ("pop-b", W("vo07", 5) - .08, .4), ("boing", WHERE + .02, .3), ("pop-b", WHERE + .12, .35), ("pop-a", WASH, .3),
    ("whoosh-b", W("vo08", 0) - .42, .35), ("pop-b", W("vo08", 0) - .02, .4), ("pop-a", W("vo08", 2), .3), ("whoosh-b", FILM - 2.75, .2), ("pop-a", FILM - 1.52, .35), ("pop-b", FILM - 1.25, .3), ("whoosh-a", FILM - 1.02, .4), ("boing", FILM - .6, .25)]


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
    <title>Your towel is not allowed out</title>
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
