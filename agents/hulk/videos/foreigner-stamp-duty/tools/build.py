#!/usr/bin/env python3
"""Builds cues.js, compositions/captions.html and index.html from the voice timings (assets/vo/*.words.json).
Usage: build.py [NotoSansSC variable .ttf]   (the font is only needed when a Chinese line changes)"""
import html, json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 43.4
START = {"vo01": .2, "vo02": 3.3, "vo03": 9.28, "vo04": 12.3, "vo05": 15.7, "vo06": 24.0, "vo07": 26.4, "vo08": 30.0, "vo09": 38.05}
# Mandarin subtitle: (first word it covers, text); it stays up until the next phrase or the end of the line
ZH = {
    "vo01": [(0, "这个签名，要花 9.6 万令吉")],
    "vo02": [(0, "隔壁的马来西亚人只付了 3.2 万"), (6, "买的是同样 120 万令吉的公寓")],
    "vo03": [(0, "同一层楼，同样的景观"), (4, "三倍的账单")],
    "vo04": [(0, "这叫印花税"), (3, "把房产转到你名下要交的税")],
    "vo05": [(0, "马来西亚人分级缴税"), (3, "首 10 万：1%"), (8, "到 50 万：2%"), (12, "到 100 万：3%"), (16, "其余部分：4%")],
    "vo06": [(0, "加起来，3.2 万令吉")],
    "vo07": [(0, "那外国买家呢？"), (4, "没有分级"), (6, "全额 8%")],
    "vo08": [(0, "自 2026 年 1 月起"), (4, "外国买家统一缴 8% 印花税"), (12, "永久居民不包括在内")],
    "vo09": [(0, "所以签字之前"), (4, "先算清你的签名值多少钱")],
}

words = {v: [(w["text"], round(s + w["start"], 2), round(s + w["end"], 2)) for w in json.loads((R / f"assets/vo/{v}.words.json").read_text())] for v, s in START.items()}
W = lambda v, i: words[v][i][1]
(R / "assets/lib/cues.js").write_text("// written by tools/build.py\nwindow.CUES = " + json.dumps({"film": FILM, **words}, ensure_ascii=False) + ";\n", encoding="utf-8")

SFX = [  # file, time, volume: each one lands on something visible
    ("write", .0, .5), ("coins", W("vo01", 3), .55), ("whoosh-a", W("vo02", 0) - .2, .4),
    ("pop-a", W("vo02", 5), .5), ("pop-b", W("vo02", 9), .5), ("tick", W("vo03", 0), .5), ("tick", W("vo03", 2), .5),
    ("paper", W("vo03", 4) - .05, .5), ("impact-soft", W("vo03", 5) + .15, .5), ("whoosh-b", W("vo04", 0) - .35, .4),
    ("impact", W("vo04", 1) + .02, .75), ("pop-a", W("vo04", 10), .45), ("whoosh-a", W("vo05", 0) - .3, .4),
    ("pop-b", W("vo05", 3), .5), ("pop-a", W("vo05", 8), .5), ("pop-b", W("vo05", 12), .5), ("pop-a", W("vo05", 16), .5),
    ("coins", W("vo06", 4), .5), ("impact-soft", W("vo07", 2), .4), ("pop-b", W("vo07", 4) + .1, .4),
    ("impact", W("vo07", 6), .8), ("coins", W("vo07", 8), .55), ("whoosh-b", W("vo08", 0) - .3, .4),
    ("paper", W("vo08", 5), .6), ("impact-soft", W("vo08", 6), .5), ("write", W("vo08", 10), .4),
    ("whoosh-a", W("vo08", 12) - .4, .35), ("pop-a", W("vo08", 13) + .1, .45), ("ding", W("vo08", 15) + .1, .4),
    ("whoosh-b", W("vo09", 0) - .25, .4), ("pop-b", words["vo09"][-1][2] + .1, .5)]


def dur(f):
    return round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)


groups = []
for ws in words.values():
    cur = []
    for n, w in enumerate(ws):
        cur.append(w)
        nxt = len(ws[n + 1][0]) if n + 1 < len(ws) else 99
        if w[0][-1] in ".?!:" or (w[0][-1] in "," and len(cur) > 1) or sum(len(x[0]) + 1 for x in cur) + nxt > 25:
            if len(cur) == 1 and len(groups) and len(groups[-1]) > 2 and groups[-1][-1][0][-1] not in ".?!:,": cur.insert(0, groups[-1].pop())  # never a lone word
            groups.append(cur); cur = []
B, J = [], []
for i, g in enumerate(groups):
    a, b = max(g[0][1] - .04, 0), g[-1][2] + .3
    if i + 1 < len(groups): b = min(b, groups[i + 1][0][1] - .04)
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b">' + " ".join(f'<span id="cw{i}-{k}">{html.escape(w[0])}</span>' for k, w in enumerate(g)) + "</span></div>")
    for k, w in enumerate(g):
        J.append(f'    tl.set("#cw{i}-{k}", {{ color: "#FFC93C" }}, {w[1]:.2f}); tl.set("#cw{i}-{k}", {{ color: "#FFF6E3" }}, {w[2]:.2f});')
zh = [(W(v, i), words[v][ph[k + 1][0]][1] if k + 1 < len(ph) else words[v][-1][2] + .3, t) for v, ph in ZH.items() for k, (i, t) in enumerate(ph)]
for i, (a, b, t) in enumerate(zh):
    if i + 1 < len(zh): b = min(b, zh[i + 1][0])
    B.append(f'    <div class="g z clip" id="cz{i}" lang="zh" data-start="{max(a-.04,0):.2f}" data-duration="{b-a:.2f}" data-track-index="1"><span class="b">{t}</span></div>')
if len(sys.argv) > 1:
    chars = "".join(sorted({c for _, _, t in zh for c in t}))
    tmp = R / "assets/fonts/_zh.ttf"
    subprocess.run([sys.executable, "-m", "fontTools", "varLib.instancer", sys.argv[1], "wght=800", "-o", str(tmp), "-q"], check=True)
    subprocess.run([sys.executable, "-m", "fontTools", "subset", str(tmp), f"--text={chars}", "--flavor=woff2", f"--output-file={R / 'assets/fonts/NotoSansSC-subset.woff2'}"], check=True)
    tmp.unlink()
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Outfit"; src: url("assets/fonts/Outfit-ExtraBold.ttf"); font-weight: 800; }}
    @font-face {{ font-family: "Noto Sans SC"; src: url("assets/fonts/NotoSansSC-subset.woff2"); font-weight: 800; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 190px; width: 700px; top: 1112px; height: 74px; text-align: center; }}
    .z {{ top: 1190px; height: 58px; }}
    .b {{ display: inline-block; background: #1B1147; color: #FFF6E3; font: 800 46px/1.1 Outfit; padding: 11px 26px 13px; border-radius: 20px; white-space: nowrap; }}
    .z .b {{ font: 800 32px/1.2 "Noto Sans SC"; padding: 8px 22px 10px; border-radius: 16px; color: #FFDF8E; }}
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.16" data-fade-in="0.2" data-fade-out="1.2"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.ogg" data-start="{t:.2f}" data-duration="{min(dur(f"assets/sfx/{f}.ogg"), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>This signature costs RM96,000</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <script src="assets/lib/cues.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #24135A; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #24135A; }}
      #logo {{ position: absolute; left: 712px; top: 196px; width: 318px; height: 70px; z-index: 6; background: #FFF6E3; border-radius: 16px; padding: 5px 12px; object-fit: contain; }}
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
