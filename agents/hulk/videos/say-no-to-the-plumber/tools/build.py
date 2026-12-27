#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 3.7, "vo03": 8.7, "vo04": 12.2, "vo05": 17.3, "vo06": 21.6, "vo07": 26.8, "vo08": 31.7}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"no", "plumber,", "could", "upstairs,", "can", "need"}  # caption breaks the length rule gets wrong
CUT = lambda v, i=0, d=.42: W(v, i) - d
JAIL, LAW, LOOK, WRITE, SEVEN = W("vo01", 10), W("vo02", 10), W("vo02", 14), W("vo03", 2), W("vo03", 8)
OFF, FINE, YEARS = W("vo04", 4), W("vo04", 7), [W("vo04", 11), W("vo04", 12) + .06, W("vo04", 14)]
EMER, NOLET, BREAKS, DOOR = [W("vo05", i) for i in (2, 3, 7, 10)]
CANT, TEA, REASON, HOUR = [W("vo06", i) for i in (2, 7, 11, 15)]
LEAVE, NUMBER, CHEAP, NEW = [W("vo07", i) for i in (4, 7, 8, 12)]
HOLE = [CUT("vo02") - .8 + i * .5 + 1.35 for i in range(9) if CUT("vo02") - .8 + i * .5 <= LAW - .6]  # each tourist reaches the hole
SFX = [  # file, time, volume: each one lands on something visible
    ("pop-b", .02, .4), ("drip", .56, .25), ("drip", 1.56, .25), ("impact", JAIL - .02, .6), ("clang", JAIL, .45), ("rattle", JAIL + .1, .25),
    ("whoosh-a", CUT("vo02"), .35), ("bubbles", CUT("vo02") + .3, .3), *[("zip", t, .22) for t in HOLE], *[("pop-a", t + .45, .22) for t in HOLE], ("steps", LAW - .1, .3), ("whip", LOOK - .1, .35), ("ding", LOOK + .1, .25),
    ("whoosh-b", CUT("vo03"), .35), ("tap", WRITE - .5, .4), ("poof", WRITE - .04, .3), ("scribble", WRITE + .1, .35), *[("pop-a", SEVEN - .12 + i * .13, .24 + .03 * i) for i in range(7)],
    ("whoosh-a", CUT("vo04"), .35), *[(("impact-soft", "impact", "clank", "poof", "impact-soft")[i], CUT("vo04") + .4 + i * .15, .4) for i in range(5)],
    ("impact", OFF - .02, .6), ("boing", OFF + .04, .3), ("impact", FINE - .02, .6), ("rattle", FINE + .08, .45), ("chime", FINE + .1, .25), *[("pop-b", t, .4) for t in YEARS], ("clank", YEARS[2] + .06, .3),
    ("whoosh-b", CUT("vo05"), .35), ("beep", EMER - .04, .3), ("gush", EMER - .05, .5), ("snap", NOLET, .3), ("steps", BREAKS - .1, .35), ("impact", BREAKS + .1, .7), ("splash", BREAKS + .14, .4), ("impact", DOOR + .16, .6),
    ("whoosh-a", CUT("vo06"), .35), ("tap", CANT, .4), ("bubbles", TEA - .1, .3), ("bubbles", TEA + .8, .25), ("pop-b", REASON, .4), ("ding", REASON + .16, .25), ("whistle", HOUR - .1, .2), ("chime", HOUR + .2, .3), ("burp", W("vo06", 13) - .1, .25),
    ("whoosh-b", CUT("vo07"), .35), ("whoosh-a", LEAVE - .15, .25), ("beep", NUMBER - .1, .22), ("ding", NUMBER, .3), ("whip", CHEAP, .25), ("boing", NEW, .35),
    ("whoosh-a", CUT("vo08"), .3), ("pop-b", W("vo08", 0) - .02, .4), ("pop-a", W("vo08", 2), .3), ("bubbles", FILM - 4.4, .25), ("dingdong", FILM - 2.5, .45), ("splash", FILM - 1.95, .3), ("door", FILM - .95, .4), ("pop-b", FILM - .24, .35)]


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
    <title>Say no to this plumber and you could go to jail</title>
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
