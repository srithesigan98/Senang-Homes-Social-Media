#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 3.55, "vo03": 8.95, "vo04": 12.9, "vo05": 16.65, "vo06": 19.3, "vo07": 24.35, "vo08": 28.25, "vo09": 32.7}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"home", "that", "cover", "called,", "householder"}  # caption breaks the length rule gets wrong
INS, SOFA, NOTT = W("vo01", 3), W("vo01", 5), W("vo01", 7)
MUST, PUT, FIRE, BOLT, BURST = W("vo02", 4), W("vo02", 5), W("vo02", 8), W("vo02", 9), W("vo02", 12)
CEIL, WALL, NOT3, TURN, SHAKE, FALL, ONY = W("vo03", 5), W("vo03", 7), W("vo03", 8), W("vo04", 4), W("vo04", 10), W("vo05", 2), W("vo05", 5)
CHECK, POL, LEFT, PAY, FIX = W("vo06", 6), W("vo06", 8), W("vo06", 11), W("vo06", 14), W("vo06", 16)
ASK, COPY, WRI, THEY, GIVE = W("vo07", 1), W("vo07", 4), W("vo07", 6), W("vo07", 7), W("vo07", 10)
COVER, HOU = W("vo08", 7), W("vo08", 9)
SFX = [  # file, time, volume: each one lands on something visible
    ("ding", INS + .02, .3), ("whoosh-a", NOTT - .38, .35), ("impact-soft", NOTT - .02, .6), ("unroll", NOTT, .3),
    ("whoosh-b", W("vo02", 0) - .42, .35), ("pop-a", MUST - .1, .3), ("whoosh-a", PUT - .3, .4), ("impact-soft", PUT + .02, .55), ("whoosh-a", FIRE - .05, .3), ("pop-b", FIRE + .32, .45), ("impact", BOLT, .4), ("buzz", BOLT + .02, .18), ("pop-b", BURST - .02, .5), ("unroll", BURST + .02, .4),
    ("whoosh-a", W("vo03", 0) - .42, .35), ("unroll", CEIL - .06, .5), ("pop-a", CEIL + .1, .4), ("unroll", WALL - .08, .45), ("pop-a", WALL + .14, .35), ("boing", NOT3 + .04, .3),
    ("whoosh-b", W("vo04", 0) - .42, .35), ("pop-a", TURN - .36, .4), ("whoosh-a", TURN + .02, .4), *[("impact-soft", TURN + .84 + i * .06, .3) for i in range(3)], ("rumble", SHAKE - .12, .45),
    ("door", FALL - .2, .4), *[("pop-b", FALL + d + .36, .35) for d in (0, .16, .3, .42)], ("impact", ONY, .5), ("boing", ONY + .06, .25),
    ("whoosh-a", W("vo06", 0) - .42, .35), ("ding", W("vo06", 0) - .06, .25), ("whoosh-b", CHECK - .12, .3), *[("tick", POL - .26 + i * .13, .4) for i in range(4)], ("impact-soft", LEFT, .6), ("whoosh-a", PAY - .45, .25), *[("coin", PAY + .1 + i * .09, .22) for i in range(3)], ("impact-soft", PAY + .4, .45), ("pop-b", FIX, .5),
    ("whoosh-b", W("vo07", 0) - .42, .35), ("pop-a", ASK - .1, .4), ("unroll", COPY - .3, .2), ("whoosh-a", WRI + .26, .3), ("pop-b", THEY, .4), ("whoosh-a", GIVE - .06, .35), ("ding", GIVE + .27, .35),
    ("whoosh-b", W("vo08", 0) - .42, .35), *[("pop-b", COVER + d, .4) for d in (0, .12, .22, .32)], ("ding", HOU, .3),
    ("whoosh-b", W("vo09", 0) - .42, .35), ("pop-b", W("vo09", 0) - .02, .4), ("pop-a", W("vo09", 2), .3), ("whoosh-a", FILM - 1.5, .45), ("boing", FILM - 1.15, .25)]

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
    <title>Your condo is insured. Your sofa is not</title>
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
