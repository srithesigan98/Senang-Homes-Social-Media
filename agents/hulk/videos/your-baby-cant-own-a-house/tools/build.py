#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": 0.1, "vo02": 3.97, "vo03": 8.82, "vo04": 13.12, "vo05": 16.88, "vo06": 22.5, "vo07": 29.23, "vo08": 35.15}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

POP = lambda i: ("pop-a", "pop-b")[i % 2]
END = words["vo08"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("impact-soft", W("vo01", 2), .50), ("whoosh-a", W("vo01", 2) - .05, .34), ("boing", W("vo01", 2) + .1, .29), *[("coin", W("vo01", 10) - .1 + i * .08, .29) for i in range(5)], ("ding", W("vo01", 10), .34),
    ("whoosh-b", W("vo02", 0) - .4, .29), ("pop-b", W("vo02", 1) - .1, .38), ("ding", W("vo02", 3) - .04, .29), ("pop-a", W("vo02", 7) - .04, .38), ("ding", W("vo02", 9) - .04, .29), ("pop-b", W("vo02", 10) - .04, .29), ("boing", W("vo02", 13) - .04, .38), ("impact-soft", W("vo02", 13), .34),
    ("whoosh-b", W("vo03", 0) - .4, .29), *[("tap", W("vo03", 0) + .1 + i * .45, .29) for i in range(2)], ("bell", W("vo03", 4), .29), ("whoosh-b", W("vo03", 5) - .28, .25), ("pop-a", W("vo03", 8) - .14, .34), ("boing", W("vo03", 9) + .24, .42), ("impact-soft", W("vo03", 13) - .04, .42),
    ("whoosh-b", W("vo04", 0) - .4, .29), *[("tick", W("vo04", 4) + i * .16, .34) for i in range(6)], ("impact", W("vo04", 7), .42), ("pop-b", W("vo04", 9) - .14, .38), ("drip", W("vo04", 9) + .3, .38),
    ("whoosh-b", W("vo05", 0) - .4, .29), ("pop-a", W("vo05", 3) - .08, .38), ("boing", W("vo05", 3), .25), ("pop-b", W("vo05", 7) - .08, .29), ("ding", W("vo05", 11) - .1, .38), ("whoosh-b", W("vo05", 12) - .28, .25), ("whoosh-a", W("vo05", 13), .29), ("impact-soft", W("vo05", 15) + .07, .50),
    ("whoosh-b", W("vo06", 0) - .4, .29), ("bell", W("vo06", 1) - .08, .38), ("pop-a", W("vo06", 2) - .08, .29), ("pop-b", W("vo06", 7) - .1, .38), ("whoosh-b", W("vo06", 9) - .28, .25), ("coin", W("vo06", 11) - .1, .34), ("impact-soft", W("vo06", 12) - .04, .46), ("whoosh-b", W("vo06", 13) - .28, .25), ("whoosh-a", W("vo06", 17), .25), ("clang", W("vo06", 20), .50), ("impact", W("vo06", 20), .29),
    ("whoosh-b", W("vo07", 0) - .4, .29), ("poof", W("vo07", 4), .46), ("ding", W("vo07", 4) + .1, .34), ("whoosh-a", W("vo07", 5) - .08, .29), ("pop-b", W("vo07", 9) - .1, .38), ("bell", W("vo07", 9), .25), ("whoosh-b", W("vo07", 13) - .28, .25), ("flap", W("vo07", 14) - .1, .38), ("flap", W("vo07", 14) + .25, .34), ("snap", W("vo07", 16) - .05, .50), ("impact-soft", W("vo07", 16), .42), ("boing", W("vo07", 16) + .1, .34),
    ("whoosh-b", W("vo08", 0) - .45, .18), ("pop-b", W("vo08", 0) - .12, .25), ("tap", END - .08, .50), ("ding", END - .04, .25)]


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for ws in words.values():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1) or sum(len(x[0]) + 1 for x in cur) + nxt > 23:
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
    <title>Your baby can't own a house.</title>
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
