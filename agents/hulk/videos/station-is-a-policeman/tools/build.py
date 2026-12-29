#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json)."""
import html, json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 42.0
START = {"vo01": .25, "vo02": 4.85, "vo03": 9.75, "vo04": 14.7, "vo05": 17.95, "vo06": 22.0, "vo07": 27.15, "vo08": 33.4, "vo09": 37.0}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

BREAK = {"police", "fingerprints", "road"}  # caption breaks the length rule gets wrong
SAL, PLATE, FALL = W("vo02", 7), W("vo02", 3), W("vo02", 11)
SEE, INK = W("vo03", 6), W("vo03", 12)
DRAWER, IDEA = W("vo04", 6) - .1, W("vo04", 9) - .1
STAMP, HOME, LAND = W("vo05", 2), W("vo05", 5), W("vo05", 12)
MATCH, YEARS, FORTY = W("vo06", 2), W("vo06", 10), W("vo06", 12)
ROAD, GIVE, STATION = W("vo07", 3), W("vo07", 12), W("vo07", 17)
TAP, MIND, HIDE = W("vo08", 4), W("vo08", 8), W("vo08", 10)
END = words["vo09"][-1][2]
SFX = [  # file, time, volume: each one lands on something visible
    ("chime", .02, .32), ("steps", .1, .18), ("ding", .52, .4), ("scrape", .66, .14), ("pop-b", W("vo01", 5), .5), ("boing", W("vo01", 5) + .1, .22),
    ("whoosh-b", W("vo01", 6) - .3, .3), ("purr", W("vo01", 8), .3), ("pop-a", W("vo01", 10), .45), ("boing", W("vo01", 10) + .1, .2),
    ("whoosh-b", W("vo02", 0) - .36, .25), ("clank", PLATE, .45), ("whip", SAL - .06, .32), ("steps", SAL + .06, .25), ("gust", W("vo02", 9), .22), ("impact-soft", FALL, .5), ("boing", FALL + .1, .28), ("zip", FALL + .62, .22),
    ("splash", W("vo03", 0) - .3, .3), ("horn", W("vo03", 3), .22), ("gust", W("vo03", 5), .2), ("chime", SEE - .05, .28), ("splash", SEE + .5, .18), ("pop-b", INK - .04, .45), ("rattle", INK + .05, .28),
    ("whoosh-b", W("vo04", 0) - .34, .25), ("tap", W("vo04", 1), .3), ("scrape", DRAWER - .06, .4), *[("tap", DRAWER + .14 + i * .1, .22) for i in range(6)], ("rattle", DRAWER + .2, .34), ("ding", IDEA + .04, .42), ("pop-a", IDEA, .4),
    ("whoosh-b", W("vo05", 0) - .36, .25), ("whip", STAMP - .2, .3), ("impact", STAMP, .6), ("zip", STAMP + .24, .2), ("whoosh-a", HOME - .24, .35), ("gust", HOME + .1, .25), ("impact-soft", LAND, .45), ("pop-b", LAND + .04, .35),
    ("whoosh-b", W("vo06", 0) - .36, .25), ("clank", MATCH - .02, .4), ("ding", MATCH + .02, .42), *[("scrape", W("vo06", 6) + i * .24, .14) for i in range(4)], *[("tap", YEARS + i * (FORTY - YEARS) / 6, .28) for i in range(7)], ("pop-a", FORTY, .42),
    ("whoosh-b", W("vo07", 0) - .36, .25), ("whip", ROAD - .25, .3), ("clank", ROAD + .2, .42), ("horn", W("vo07", 8), .14), ("whip", GIVE - .12, .3), ("clank", GIVE + .43, .45), ("boing", STATION, .25), ("ding", STATION + .04, .32),
    ("whoosh-b", W("vo08", 0) - .36, .25), ("tap", TAP, .45), ("purr", TAP + .08, .3), ("impact-soft", MIND, .4), ("pop-b", MIND + .04, .35), ("zip", HIDE - .12, .3),
    ("whoosh-b", W("vo09", 0) - .42, .22), ("pop-b", W("vo09", 0) - .02, .4), ("ding", W("vo09", 0) + .3, .28), ("tap", END + .04, .45), ("whoosh-b", FILM - 1.52, .25), ("steps", FILM - 1.2, .18)]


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
    <title>This MRT station is a policeman</title>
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
