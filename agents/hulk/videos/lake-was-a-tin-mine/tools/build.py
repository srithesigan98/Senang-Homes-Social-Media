#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 40.0
START = {"vo01": 0.1, "vo02": 3.6, "vo03": 7.1, "vo04": 9.95, "vo05": 15.75, "vo06": 19.6, "vo07": 25.4, "vo08": 32.7, "vo09": 37.2}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

POP = lambda i: ("pop-a", "pop-b")[i % 2]
END = words["vo09"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("pop-b", W("vo01", 2), .4), ("whoosh-a", W("vo01", 6) - .2, .35), ("impact-soft", W("vo01", 6), .55), *[("tock", W("vo01", 6) + .35 + i * .36, .35) for i in range(3)],
    *[("whoosh-b" if i % 2 else "whoosh-a", t, .5) for i, t in enumerate((W("vo02", 1) - .62, W("vo05", 0) - .42, W("vo06", 0) - .42, W("vo07", 0) - .42, W("vo08", 0) - .42, W("vo09", 0) - .42))],
    *[("tap", t + .72, .55) for t in (W("vo02", 1) - .62, W("vo05", 0) - .42, W("vo06", 0) - .42, W("vo07", 0) - .42, W("vo08", 0) - .42, W("vo09", 0) - .42)],
    *[("impact-soft" if i % 2 else "impact", t, .5) for i, t in enumerate((W("vo02", 1), W("vo02", 1) + .24, W("vo02", 4), W("vo02", 4) + .24, W("vo02", 7), W("vo02", 7) + .28))],
    *[("tick", W("vo03", 0) + i * .16, .3) for i in range(7)], ("impact-soft", W("vo03", 0) + 1.18, .6), ("pop-a", W("vo04", 5) - .06, .45), ("impact-soft", W("vo04", 8), .4), ("whoosh-a", W("vo04", 10), .35), *[("pop-a" if i % 2 else "pop-b", W("vo04", 10) + .15 + i * .2, .32) for i in range(6)],
    *[("pop-b" if i % 2 else "pop-a", t, .5) for i, t in enumerate((W("vo05", 2), W("vo05", 2) + .16, W("vo05", 4), W("vo05", 6), W("vo05", 9), W("vo05", 9) + .14, W("vo05", 9) + .28))], ("ding", W("vo05", 6) + 1.1, .22),
    *[("tock" if i % 2 else "tap", W("vo06", 3) - .3 + i * .085, .32) for i in range(9)], *[("pop-a" if i % 2 else "pop-b", W("vo06", 7) - .1 + i * .06, .28) for i in range(9)], ("pop-b", W("vo06", 9), .4), ("whoosh-b", W("vo06", 14), .3), ("impact-soft", W("vo06", 18), .55),
    ("whoosh-a", W("vo07", 5) - .4, .35), *[("tap", W("vo07", 5) - .05 + i * .35, .4) for i in range(3)], ("pop-b", W("vo07", 6), .4), *[("impact-soft", W("vo07", 9) + i * .3, .4) for i in range(5)], ("impact", W("vo07", 17) + .05, .65),
    ("pop-a", W("vo08", 2), .35), ("pop-b", W("vo08", 4), .35), ("whoosh-a", W("vo08", 7) - .1, .35), ("pop-a", W("vo08", 7) + .2, .45), ("pop-b", W("vo08", 12) - .33, .5),
    ("pop-b", W("vo09", 1) - .1, .35), ("pop-a", W("vo09", 2) - .05, .3), ("tap", END - .08, .55), ("ding", END - .04, .3)]
SFX = [(f, t, round(v * .85, 3)) for f, t, v in SFX]  # a quieter voice than the other films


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
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#D9402A" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#2A2320" }}, {w[2]:.2f});')
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Outfit"; src: url("assets/fonts/Outfit-ExtraBold.ttf"); font-weight: 800; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 190px; width: 700px; top: 1112px; height: 74px; text-align: center; }}
    .b {{ display: inline-block; background: #FBF6EA; color: #2A2320; font: 800 46px/1.1 Outfit; padding: 11px 26px 13px; border-radius: 12px; box-shadow: 4px 7px 14px rgba(20,8,0,.5); white-space: nowrap; }}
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
    <title>This lake was a tin mine</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #123B36; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #123B36; }}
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
