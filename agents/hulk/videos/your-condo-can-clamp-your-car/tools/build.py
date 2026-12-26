#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 36.0
START = {"vo01": .3, "vo02": 2.7, "vo03": 5.5, "vo04": 11.4, "vo05": 14.45, "vo06": 18.0, "vo07": 22.85, "vo08": 26.9, "vo09": 31.1}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = set()  # caption breaks the length rule gets wrong
BITE, WARN, NEED, LAW, BLOCK, LINES, NB, FIVE, NO5, RULE = W("vo01", 3), W("vo02", 1), W("vo02", 2), W("vo02", 6), W("vo03", 1), W("vo03", 6), W("vo03", 10), W("vo03", 14), W("vo04", 4), W("vo04", 7)
SCR, DONT, PAY, CRY, BAN, TOO, THEM, LIM = W("vo05", 4), W("vo05", 8), W("vo05", 11), W("vo06", 1) + .12, W("vo06", 8), W("vo07", 5), W("vo07", 7), W("vo07", 14)
STR, BAYT, NOW, CL8, YOU = W("vo08", 3), W("vo08", 6), W("vo08", 7), W("vo08", 9), W("vo08", 12)
SFX = [  # file, time, volume: each one lands on something visible
    ("clank", BITE - .01, .6), ("boing", BITE + .4, .28), ("pop-b", WARN - .04, .4), ("whoosh-b", NEED + .1, .3), ("whoosh-a", LAW - .3, .3), ("impact", LAW, .55),
    ("whoosh-a", W("vo03", 0) - .42, .35), ("buzz", BLOCK + .06, .2), ("buzz", BLOCK + .28, .2), ("pop-b", BLOCK + .32, .4), ("wheels", W("vo03", 3), .4), ("pop-b", LINES + .07, .42), ("wheels", W("vo03", 7), .4), ("pop-b", NB + .37, .42), ("pop-a", FIVE - .04, .45),
    ("whoosh-b", W("vo04", 0) - .4, .35), *[("tick", W("vo04", 0) + .46 + i * .13, .35) for i in range(4)], ("clank", NO5 - .01, .6), ("wheels", NO5 + .12, .2), ("impact-soft", NO5 + .5, .35), ("impact-soft", RULE + .34, .5), ("pop-a", RULE + .38, .3),
    ("whoosh-a", W("vo05", 0) - .42, .35), ("tick", SCR - .24, .4), ("unroll", SCR - .03, .6), ("buzz", SCR + .02, .1), ("pop-a", W("vo05", 6) + .14, .4), ("whoosh-a", DONT - .4, .3), ("pop-b", DONT + .02, .5), ("whoosh-b", DONT + .1, .25), ("impact-soft", PAY, .55),
    ("whoosh-b", W("vo06", 0) - .42, .35), ("boing", CRY - .02, .35), *[("ding", CRY + .06 + i * .314, .2) for i in range(4)], ("whoosh-a", W("vo06", 6) - .3, .35), ("clank", BAN - .01, .55), ("impact-soft", BAN + .02, .4), ("pop-b", BAN + .1, .4), ("rumble", BAN + .7, .2),
    ("whoosh-b", W("vo07", 0) - .42, .35), *[("pop-a", 22.836 + i * .4833, .22) for i in range(2)], ("whoosh-a", TOO - .3, .3), ("clank", TOO - .02, .6), ("impact", TOO, .4), ("pop-b", THEM - .03, .35), ("impact-soft", LIM, .55), ("ding", LIM + .05, .35),
    ("whoosh-a", W("vo08", 0) - .42, .35), ("wheels", STR - .24, .4), ("wheels", BAYT - .3, .25), ("pop-b", NOW - .03, .45), ("boing", CL8 - .34, .28), ("clank", CL8 - .01, .6), *[("pop-a", YOU + .06 + i * .16, .28) for i in range(3)], ("ding", YOU + .1, .25),
    ("whoosh-b", W("vo09", 0) - .42, .35), ("pop-b", W("vo09", 0) - .02, .4), ("pop-a", W("vo09", 2), .3), ("impact-soft", words["vo09"][-1][2] + .04, .4), ("wheels", FILM - 1.22, .25), ("tick", FILM - .94, .4), ("whoosh-b", FILM - .62, .3), ("pop-a", FILM - .47, .3)]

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
    <title>Your condo can clamp your car</title>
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
