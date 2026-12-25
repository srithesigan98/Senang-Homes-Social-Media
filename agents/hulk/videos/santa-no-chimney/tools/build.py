#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 34.0
START = {"vo01": .25, "vo02": 4.0, "vo03": 8.35, "vo04": 11.95, "vo05": 14.5, "vo06": 18.0, "vo07": 20.5, "vo08": 25.35, "vo09": 28.4}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
NINE, OK, L38 = W("vo03", 2) - .06, words["vo02"][-1][2] - .12, W("vo05", 7)
SFX = [  # file, time, volume: each one lands on something visible
    ("sleigh", .05, .32), ("pop-a", W("vo01", 7) - .1, .4), ("buzz", W("vo01", 9) - .02, .2), ("impact-soft", W("vo01", 9), .4),
    ("whoosh-b", W("vo02", 0) - .42, .35), ("pop-b", W("vo02", 4) - .42, .35), *[("tick", W("vo02", i) + .14 + j * .075, .3) for i in (4, 5, 7) for j in range(6)], ("impact", OK, .4), ("ding", OK + .08, .25),
    ("whoosh-a", W("vo03", 0) - .38, .35), *[("pop-a" if i % 2 else "pop-b", NINE + .1 + i * .165, .36) for i in range(9)], ("impact-soft", NINE + 8 * .165 + .1, .5), ("beep", NINE + 8 * .165 + .22, .22),
    ("whoosh-a", W("vo04", 0) - .38, .35), ("tick", W("vo04", 2) - .12, .5), ("buzz", W("vo04", 2) - .02, .34),
    ("whoosh-a", W("vo05", 0) - .38, .3), ("steps", W("vo05", 1), .4), ("whoosh-b", W("vo05", 4) + .3, .45), ("steps", W("vo05", 6), .35), ("ding", L38, .35),
    ("whoosh-b", W("vo06", 0) - .42, .3), ("steps", W("vo06", 0) - .1, .22), ("tick", W("vo06", 6) - .04, .6),
    ("pop-b", W("vo07", 1) - .05, .3), ("pop-a", W("vo07", 8) - .05, .4), ("door", W("vo07", 11) - .08, .45), ("ding", W("vo07", 11) + .05, .35), ("sleigh", W("vo07", 11) + .1, .3),
    ("whoosh-a", W("vo08", 0) - .4, .35), ("pop-b", W("vo08", 3) - .05, .4), ("pop-a", W("vo08", 4) - .05, .4), ("pop-b", W("vo08", 8) - .05, .4),
    ("whoosh-b", W("vo09", 0) - .15, .4), ("chime", W("vo09", 0) + .25, .34), ("impact-soft", W("vo09", 1) + .14, .5), ("sleigh", W("vo09", 1) + .9, .3), ("whoosh-a", FILM - 1.2, .25), ("sleigh", FILM - .95, .28)]

def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for v, ws in words.items():
    if v == "vo09": continue  # the big title says it, and a caption would sit on the tree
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
    <title>How does Santa get into a condo?</title>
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
