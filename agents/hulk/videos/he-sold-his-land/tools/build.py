#!/usr/bin/env python3
"""Builds cues.js, world.js (kit + scenes), compositions/captions.html and index.html from the voice timings. What is particular to this film sits in tools/film.py."""
import html, json, math, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools")); sys.dont_write_bytecode = True
import film
dur = lambda f: round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)
V = [f"vo{i:02d}" for i in range(1, 12)]
START, t = {}, .1
for v in V: START[v] = round(t, 2); t += dur(f"assets/vo/{v}.wav") + film.GAP.get(v, .3)
FILM = math.ceil((START["vo11"] + dur("assets/vo/vo11.wav") + film.TAIL) * 12) / 12
FILM = round(FILM, 4)
words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
E = lambda v: words[v][-1][2]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")
POSES = (R / "tools/poses.json").read_text() if (R / "tools/poses.json").exists() else "{}"
LIDS = (R / "tools/lids.json").read_text() if (R / "tools/lids.json").exists() else "{}"
(R / "assets/lib/world.js").write_text("".join((R / f"tools/{f}.js").read_text(encoding="utf-8") for f in ("kit", "scenes", "kit-end")).replace("  let g = main;", "  const LID = " + LIDS + ", POSE = " + POSES + ";  // where the blink and pose drawings sit\n  let g = main;", 1), encoding="utf-8")
SFX = [x for x in film.sfx(W, E, FILM) if 0 <= x[1] < FILM - .1]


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
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b" id="cb{i}"><span class="t">' + " ".join(f'<span id="cw{i}-{k}">{html.escape(w[0], quote=False)}</span>' for k, w in enumerate(g)) + "</span></span></div>")
    J.append(f'    tl.fromTo("#cb{i}", {{ y: 14, opacity: 0 }}, {{ y: 0, opacity: 1, duration: .16, ease: "power2.out" }}, {a:.2f});')
    for k, w in enumerate(g):
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#ffe28a" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#fffdf4" }}, {w[2]:.2f});')
for i, (a, b, txt) in enumerate(film.notes(W, E, FILM)):
    b = min(b, FILM)
    B.append(f'    <div class="il clip" id="nt{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="1">{txt}</div>')
FACES = "".join(f'@font-face {{ font-family: {n}; font-weight: {w}; src: url("assets/fonts/{f}.woff2") format("woff2"); }}\n    ' for f, n, w in (("KiwiMaru", "KiwiMaru", 500),))
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    {FACES}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 60px; width: 880px; top: 1146px; height: 88px; text-align: center; }}
    .b {{ position: relative; display: inline-block; color: #fffdf4; font: 500 60px/1.3 KiwiMaru; letter-spacing: -1px; white-space: nowrap; -webkit-text-stroke: 12px #262026; paint-order: stroke fill; stroke-linejoin: round; filter: drop-shadow(0 5px 9px rgba(24,12,4,.55)); }}
    .il {{ position: absolute; left: 56px; top: 150px; background: rgba(255,250,236,.95); color: #3a2413; font: 500 29px/1.3 KiwiMaru; letter-spacing: -.4px; padding: 9px 18px 11px; border-radius: 14px 18px 12px 20px; white-space: nowrap; box-shadow: 0 5px 14px rgba(24,12,4,.28); }}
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
aud = [] if not (R / "assets/bgm/track.mp3").exists() else [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="{film.BGM}"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
ext = lambda f: next(f"assets/sfx/{f}.{e}" for e in ("ogg", "mp3") if (R / f"assets/sfx/{f}.{e}").exists())
aud += [f'      <audio id="fx{i:02d}" class="clip" src="{ext(f)}" data-start="{t:.2f}" data-duration="{min(dur(ext(f)), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>{html.escape(film.TITLE)}</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #5d8fb8; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #5d8fb8; }}
      #logo {{ position: absolute; right: 64px; top: 150px; width: 368px; height: 88px; z-index: 6; background: rgba(255,251,240,.95); border-radius: 18px 14px 20px 14px; box-shadow: 0 5px 14px rgba(24,12,4,.28); overflow: hidden; }}
      #logo img {{ position: absolute; left: 4px; top: 8px; width: 360px; height: 72px; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
{host("world", 1, "graphics")}
      <div id="logo" class="clip" data-start="0" data-duration="{FILM}" data-track-index="4" data-track-kind="graphics"><img src="assets/img/logo.svg" alt="Senang Homes" /></div>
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
print(FILM, {v: (s, round(s + dur(f"assets/vo/{v}.wav"), 2)) for v, s in START.items()})
print(len(groups), "captions;", " | ".join(" ".join(w[0] for w in g) for g in groups))
