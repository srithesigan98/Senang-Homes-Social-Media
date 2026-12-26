#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 38.0
START = {"vo01": .3, "vo02": 3.65, "vo03": 8.25, "vo04": 12.7, "vo05": 18.2, "vo06": 24.55, "vo07": 29.2, "vo08": 32.9}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"pass.", "TV.", "blender.", "condo", "karaoke", "nuisance"}  # caption breaks the length rule gets wrong
ELEVEN, HUSH, MID, ELEVEN2, LOW, SLEEP = W("vo01", 1), W("vo01", 6), W("vo02", 3), W("vo02", 8), W("vo03", 7), W("vo03", 12)
PLAY, RIP, NEVER, LINE = [W("vo04", i) for i in (5, 7, 9, 13)], W("vo05", 6), W("vo05", 11), W("vo05", 18)
WRITE, WHAT, LONG, YES, NIGHT, LISTEN = W("vo06", 6), W("vo06", 7), W("vo06", 11), words["vo06"][-1][2] + .12, W("vo07", 6), W("vo07", 9)
CUT = lambda v: W(v, 0) - .42
SFX = [  # file, time, volume: each one lands on something visible
    ("door", ELEVEN - .06, .4), ("boing", ELEVEN + .1, .35), ("shh", HUSH - .12, .5), ("pop-b", HUSH + .02, .4), ("whoosh-b", HUSH - .06, .25),
    ("tick", CUT("vo02"), .4), ("whoosh-a", CUT("vo02") + .04, .35), ("tick", MID - .5, .4), ("tick", MID - .25, .4), ("impact-soft", MID, .5), ("pop-b", MID + .04, .45), ("ding", MID - .5, .2), ("whoosh-b", W("vo02", 4) - .32, .35), ("ding", ELEVEN2 - .5, .2), ("buzz", ELEVEN2 - .02, .16), ("pop-a", ELEVEN2 + .02, .45),
    ("whoosh-b", CUT("vo03"), .35), ("rumble", CUT("vo03") + .35, .3), ("unroll", LOW - .34, .4), ("clank", LOW + .06, .3), ("pop-a", SLEEP - .06, .4),
    ("whoosh-a", CUT("vo04"), .35), ("buzz", PLAY[0], .18), ("wheels", PLAY[1], .45), ("rumble", PLAY[2], .45), ("boing", PLAY[3], .3), *[("pop-b", x, .32) for x in (PLAY[1] - .02, PLAY[2] - .02, W("vo04", 11), PLAY[3] + .42)],
    ("whoosh-b", CUT("vo05"), .35), ("coin", CUT("vo05") + .5, .3), ("whoosh-a", RIP - .4, .3), ("impact-soft", RIP - .14, .4), ("unroll", RIP - .08, .5), ("pop-a", W("vo05", 9) - .1, .35), ("clank", NEVER - .02, .35), ("impact-soft", NEVER, .5),
    ("whoosh-a", W("vo05", 13) - .3, .35), ("shh", LINE - .14, .4), ("impact-soft", LINE + .04, .4),
    ("whoosh-b", CUT("vo06"), .35), ("coin", CUT("vo06") + .3, .2), ("whoosh-a", W("vo06", 3) - .1, .3), ("unroll", WRITE - .33, .22), ("pop-a", WHAT - .02, .4), ("pop-b", LONG - .02, .4), ("whoosh-b", YES - .16, .25), ("impact", YES + .02, .4), ("coin", YES + .06, .35),
    ("whoosh-a", CUT("vo07"), .35), ("tick", NIGHT - .1, .5), ("pop-b", LISTEN - .05, .3),
    ("tick", CUT("vo08"), .35), ("whoosh-b", CUT("vo08") + .04, .3), ("pop-b", W("vo08", 0) - .02, .4), ("pop-a", W("vo08", 2), .3), ("boing", FILM - 2.83, .2), ("door", FILM - 2.6, .25), *[("tick", FILM - 2.4 + k * .16, .2 + .02 * k) for k in range(7)], ("whoosh-a", FILM - 1.2, .4), ("impact-soft", FILM - 1.04, .5)]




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
    <title>At 11pm your karaoke has to whisper</title>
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
