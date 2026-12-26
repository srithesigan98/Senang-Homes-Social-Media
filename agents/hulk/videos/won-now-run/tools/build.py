#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 30.0
START = {"vo01": 0.1, "vo02": 3.45, "vo03": 6.65, "vo04": 11.6, "vo05": 14.8, "vo06": 19.7, "vo07": 23.4, "vo08": 27.2}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

POP = lambda i: ("pop-a", "pop-b")[i % 2]
END = words["vo08"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("gavel", .14, .6), ("ding", W("vo01", 2), .4), ("bell", W("vo01", 8) - .08, .5), ("impact-soft", W("vo01", 8), .5), *[("tap", W("vo01", 9) + i * .14, .45) for i in range(5)],
    ("whoosh-b", W("vo02", 0) - .4, .35), ("pop-a", W("vo02", 4) - .05, .5), ("whoosh-a", W("vo02", 6), .4), ("boing", W("vo02", 8) + .02, .5), ("whip", W("vo02", 8) + .3, .4),
    ("whoosh-b", W("vo03", 0) - .4, .35), ("gavel", W("vo03", 3) + .06, .8), ("impact-soft", W("vo03", 3) + .06, .6), ("bell", W("vo03", 5), .4), *[("tock" if i % 2 else "tick", W("vo03", 7) + i * .16, .5) for i in range(9)], ("impact", W("vo03", 15) - .04, .55),
    ("whoosh-b", W("vo04", 0) - .4, .35), ("tick", W("vo04", 1), .4), ("tock", W("vo04", 2), .4), ("whoosh-a", W("vo04", 4) - .1, .35), ("impact", W("vo04", 6) + .06, .7), ("impact-soft", W("vo04", 6) + .06, .6),
    ("whoosh-b", W("vo05", 0) - .4, .35), ("snap", W("vo05", 1), .5), ("boing", W("vo05", 2), .4), ("flap", W("vo05", 6) - .1, .5), ("whoosh-a", W("vo05", 7), .5), *[("coin", W("vo05", 8) + i * .055, .16) for i in range(10)], ("pop-a", W("vo05", 9) + .1, .5), ("whip", W("vo05", 12), .4),
    ("whoosh-b", W("vo06", 0) - .4, .35), ("flap", W("vo06", 2), .45), *[("coin", W("vo06", 6) + i * .14, .35) for i in range(6)], ("poof", W("vo06", 12), .5), ("ding", W("vo06", 12) + .1, .4),
    ("whoosh-b", W("vo07", 0) - .4, .35), ("bell", W("vo07", 1), .25), ("impact-soft", W("vo07", 5), .6), ("ding", W("vo07", 5) + .1, .4), ("whoosh-a", W("vo07", 6) - .15, .4), ("pop-a", W("vo07", 7), .5), ("ding", W("vo07", 9), .45),
    ("whoosh-b", W("vo08", 0) - .45, .22), ("pop-b", W("vo08", 0) - .12, .3), ("tap", END - .08, .6), ("ding", END - .04, .3)]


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
    <title>You won this house at auction. Now run.</title>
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
