#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 3.55, "vo03": 7.4, "vo04": 11.5, "vo05": 17.8, "vo06": 26.6, "vo07": 31.7}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"allowed", "babysitter?", "extinguisher", "needs", "overheat,"}  # caption breaks the length rule gets wrong
ALN, TOD, WTH, FIR = W("vo01", 8), W("vo02", 5), W("vo02", 6), W("vo02", 7)
BYL, OVR, SOM, STY = [W("vo03", i) for i in (2, 6, 7, 10)]
IRO, CAN, FRY, EVN, STR = [W("vo04", i) for i in (6, 8, 11, 12, 15)]
RDT, TMT, LEA, ALO, NO1, DST, NO2, CAR, NO3, HAT = [W("vo05", i) for i in (2, 3, 4, 6, 10, 12, 16, 19, 25, 28)]
MT, RD2, TM2, MIS, WHY = [W("vo06", i) for i in (3, 5, 6, 9, 11)]
CUT = lambda v, i=0, d=.42: W(v, i) - d
SFX = [  # file, time, volume: each one lands on something visible
    ("door", .2, .55), ("flame", .4, .5), ("clang", .42, .22), *[("clank", t, .3) for t in (.96, 1.46, 1.96)], ("bubbles", .95, .3), ("door", ALN - .1, .45), ("clank", ALN + .06, .3), ("chime", ALN + .04, .3),
    ("flame", CUT("vo02"), .35), ("pop-b", TOD - .06, .4), ("rattle", W("vo02", 1), .3), ("flame", FIR - .05, .6), ("impact-soft", FIR, .5), ("boing", FIR + .1, .3), ("poof", FIR + .5, .25),
    ("whoosh-a", CUT("vo03"), .35), ("tap", CUT("vo03") + .5, .45), ("scribble", BYL - .2, .35), ("flame", OVR - .2, .4), ("ding", OVR, .25), ("steps", SOM - .1, .35), ("steam", STY - .02, .3), ("pop-a", STY + .1, .35),
    ("whoosh-b", CUT("vo04"), .35), ("whistle", W("vo04", 0) + .3, .16), *[("whoosh-a", x - .26, .3) for x in (IRO, CAN, FRY - .3, EVN + .1)], ("steam", IRO, .45), ("flame", CAN + .04, .4), ("poof", CAN + .5, .2), ("burp", FRY, .4), ("snap", STR - .02, .5), ("snap", STR + .32, .4), ("boing", STR + .06, .25),
    ("whoosh-b", CUT("vo05"), .35), ("impact", CUT("vo05") + .5, .45), ("impact", RDT, .4), ("impact-soft", TMT, .4), ("zip", LEA - .06, .35), ("pop-b", ALO - .05, .35),
    ("whoosh-a", CUT("vo05", 7, .34), .35), ("steam", NO1, .25), ("boing", DST - .1, .4), ("impact", DST + .2, .6), ("clank", DST + .5, .3),
    ("whoosh-a", CUT("vo05", 13, .3), .35), ("whip", NO2 - .08, .35), ("splash", CAR - .04, .5), ("boing", CAR + .1, .3),
    ("whoosh-a", CUT("vo05", 20, .3), .35), ("drip", W("vo05", 22), .2), ("pop-b", HAT, .5), ("beep", HAT + .04, .42),
    ("whoosh-b", CUT("vo06"), .35), *[("pop-a", x - .04, .4) for x in (MT, RD2, TM2)], ("poof", MIS - .06, .4), ("drip", MIS + .3, .3), ("door", WHY - .14, .4), ("boing", WHY + .02, .35),
    ("whoosh-b", CUT("vo07"), .3), ("pop-b", W("vo07", 0) - .02, .4), ("pop-a", W("vo07", 2), .3), ("steps", FILM - 1.9, .3), ("door", FILM - 1.95, .25)]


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
    <title>Your stove is not allowed to be home alone</title>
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
