#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 3.55, "vo03": 7.9, "vo04": 12.9, "vo05": 19.4, "vo06": 23.0, "vo07": 27.8, "vo08": 32.5}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"pick", "school.", "condo", "door", "pipes", "seller", "fixes"}  # caption breaks the length rule gets wrong
WHI, SLAM, SCH, MOH, UNI = W("vo01", 7), W("vo01", 8) + .08, W("vo02", 6), W("vo02", 8), W("vo02", 11)
BYL, LOOK, COL, ASK, WRT = [W("vo03", i) for i in (2, 4, 7, 9, 12)]
GRI, WIN, BAL, EVE, PIP, HAV, MAT = [W("vo04", i) for i in (6, 8, 10, 11, 14, 15, 17)]
BRK, SUR, YOU, TWO, INS, YRS = W("vo05", 6), W("vo05", 7), W("vo05", 8), W("vo06", 6), W("vo06", 9), W("vo06", 12)
FAN, ASK7, APP, LET = [W("vo07", i) for i in (5, 7, 12, 13)]
CUT = lambda v: W(v, 0) - .42
SFX = [  # file, time, volume: each one lands on something visible
    *[("roll", t, .4) for t in (0, .38, .86, 1.32)], ("whistle", WHI - .04, .42), ("whoosh-a", WHI - .26, .25), ("impact", SLAM + .08, .5), ("clank", WHI + .4, .3), ("poof", SLAM + .1, .3),
    ("whoosh-b", CUT("vo02"), .35), ("bell", SCH - .04, .4), ("pop-b", SCH - .06, .35), ("boing", MOH - .04, .4), ("whip", UNI - .24, .3), ("poof", UNI - .02, .4), ("impact-soft", UNI, .5),
    ("whoosh-a", CUT("vo03"), .35), ("scribble", BYL - .1, .4), ("scribble", BYL + .5, .3), ("zip", LOOK - .04, .3), ("zip", COL - .04, .3), ("tap", LOOK, .5), ("tap", COL, .5), ("pop-a", ASK - .08, .4), ("scribble", ASK + .06, .35), ("pop-b", WRT - .08, .4),
    ("whoosh-b", CUT("vo04"), .35), ("clang", GRI - .02, .22), *[("spray", x - .1, .4) for x in (GRI + .26, WIN + .44, BAL + .48, MAT - .02)], *[("whoosh-a", x, .3) for x in (WIN - .3, BAL - .24, EVE - .08)], ("ding", WIN + .12, .25), ("pop-a", BAL + .1, .35), ("unroll", BAL + .46, .3), ("wind", PIP - .2, .3), ("whoosh-a", HAV - .12, .35), ("impact-soft", MAT + .2, .45), ("pop-b", MAT + .5, .25),
    ("door", CUT("vo05") + .04, .4), ("whoosh-b", CUT("vo05"), .25), ("raps", CUT("vo05") + .42, .25), ("snap", BRK - .02, .55), ("clank", BRK + .1, .35), ("coin", BRK + .52, .3), ("firework", SUR - .1, .4), ("boing", SUR + .12, .4), ("pop-b", SUR, .4), ("impact-soft", YOU - .02, .5), ("ding", YOU, .3),
    ("whoosh-b", CUT("vo06"), .35), ("pop-a", W("vo06", 2) - .06, .35), ("whoosh-a", TWO - .1, .35), ("whoosh-a", TWO + .28, .35), ("whoosh-a", TWO + .6, .25), ("door", INS - .1, .4), ("pop-b", INS + .22, .4), ("impact", YRS - .02, .35), ("flap", YRS + .06, .35),
    ("whoosh-a", CUT("vo07"), .35), ("unroll", FAN - .16, .4), ("coin", FAN + .1, .35), ("drip", ASK7 + .3, .3), ("unroll", APP - .05, .4), ("gavel", LET + .14, .5), ("ding", LET + .2, .35),
    ("whoosh-b", CUT("vo08"), .3), ("pop-b", W("vo08", 0) - .02, .4), ("pop-a", W("vo08", 2), .3), ("steps", FILM - 3.8, .3), ("steps", FILM - 2.5, .28), ("steps", FILM - 1.85, .28), ("whoosh-a", FILM - .95, .3), ("boing", FILM - .22, .3), ("roll", FILM - .37, .4)]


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
    <title>You can't pick the colour of your own front door</title>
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
