#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(11)
FILM = 33.2; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .10, "vo02": 2.35, "vo03": 6.00, "vo04": 9.00, "vo05": 11.20, "vo06": 15.00, "vo07": 18.75, "vo08": 21.05, "vo09": 24.65, "vo10": 29.75}
SFX = json.loads((R / "tools/cues.json").read_text())  # file, time, volume
dur = lambda f: round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)

def torn(j=7, step=5.5, sides=3):
    """clip-path for a hand-torn strip: ragged along the top and bottom, nearly straight at the sides"""
    u, xs = rnd.uniform, [0]
    while xs[-1] < 100 - step: xs.append(xs[-1] + u(.55, 1.35) * step)
    p = [f"{x:.1f}% {u(0, j):.1f}px" for x in xs] + [f"calc(100% - {u(0, sides):.1f}px) {q}" for q in (f"{u(0, j):.1f}px", "30%", "62%")]
    p += [f"{100 - x:.1f}% calc(100% - {u(0, j):.1f}px)" for x in xs] + [f"{u(0, sides):.1f}px {q}%" for q in (60, 28)]
    return "polygon(" + ", ".join(p) + ")"
def strip(i, text, x, y, size, bg="cream", ink=INK, font="Anton", pad=(26, 10, 16)):
    p = torn(); return (f'<div id="{i}" class="st" style="left:{x}px;top:{y}px;font:{size}px/1 {font};color:{ink};padding:{pad[1]}px {pad[0]}px {pad[2]}px" data-layout-allow-overlap><i class="sh" style="clip-path:{p}"></i>'
                        f'<i class="rm" style="clip-path:{torn(6)}"></i><i class="fc" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp)"></i><b>{text}</b></div>')
note = lambda i, t, x, y, s, c=CREAM: f'<div id="{i}" class="nt" style="left:{x}px;top:{y}px;font-size:{s}px;color:{c}" data-layout-allow-overlap>{t}</div>'
H, T = [], []   # markup; timeline lines
def show(i, a, b, r=0, how="up"):
    T.append(f'tl.set("#{i}", {{ rotation: {r}, transformOrigin: "10% 60%" }}, 0);')
    if a > 0:
        T.append(f'tl.set("#{i}", {{ opacity: 0 }}, 0); tl.set("#{i}", {{ opacity: 1 }}, {a});')
        T.append({"up": f'tl.fromTo("#{i}", {{ y: 70, rotation: {r - 5} }}, {{ y: 0, rotation: {r}, duration: .34, ease: "back.out(2)" }}, {a});',
                  "slam": f'tl.fromTo("#{i}", {{ scale: 1.7, rotation: {r + 7} }}, {{ scale: 1, rotation: {r}, duration: .2, ease: "power3.in" }}, {a});',
                  "left": f'tl.fromTo("#{i}", {{ x: -900 }}, {{ x: 0, duration: .36, ease: "back.out(1.3)" }}, {a});',
                  "drop": f'tl.fromTo("#{i}", {{ y: -1100, rotation: {r - 9} }}, {{ y: 0, rotation: {r}, duration: .42, ease: "back.out(1.2)" }}, {a});'}[how])
    if b < FILM: T.append(f'tl.to("#{i}", {{ x: -1050, rotation: {r - 4}, duration: .24, ease: "power2.in" }}, {round(b - .24, 2)}); tl.set("#{i}", {{ opacity: 0 }}, {b});')
X = 100
def head(i, lines, a, b, y=300, size=112, bgs=("cream", "mustard"), gap=.12, how="up", at=None):
    for n, t in enumerate(lines):
        bg = bgs[n % len(bgs)]; H.append(strip(f"{i}{n}", t, X + 14 * n, y + n * int(size * 1.24), size, bg, CREAM if bg in ("red", "ink", "blue", "forest") else INK))
        show(f"{i}{n}", at[n] if at else (a if a == 0 else round(a + n * gap, 2)), round(b + n * .05, 2), (-1.6, 1.1, -.8)[n % 3], how)

head("hook", ["LONGER THAN A", "FOOTBALL PITCH?"], 0, 2.3, size=122)
H.append(strip("cnt", '<span id="cnt-n">0</span> M', X, 300, 190, "mustard")); show("cnt", 2.36, 9.02, -1.4)
H.append(note("keep", "still going…", X + 30, 548, 84)); show("keep", 4.7, 5.95, -3)
H.append(note("keep2", "still going!", X + 30, 548, 84)); show("keep2", 7.97, 8.95, -3)
H.append(strip("big", "118 METRES", X, 296, 178, "red", CREAM, pad=(32, 13, 24))); show("big", 9.02, 11.2, -1.8, "slam")
head("odd", ["NOW THE", "STRANGE PART"], 11.28, 12.42, size=122, bgs=("cream", "red"))
head("roof", ["IT'S ON A ROOF"], 12.47, 14.95, size=122, bgs=("cream",))
H.append(strip("flr", '<span id="flr-n">1</span> FLOORS UP', X + 14, 458, 146, "mustard")); show("flr", 13.0, 15.0, 1.1)
head("how", ["SO HOW", "DOES IT FIT?"], 15.0, 16.2, size=122, gap=.05)
head("fold", ["YOU FOLD IT", "ROUND 3 SIDES"], 16.18, 18.5, size=122, bgs=("red", "cream"), at=[16.18, 16.86])
head("edge", ["THE CITY STARTS", "WHERE THE WATER ENDS"], 18.8, 20.75, size=96, bgs=("cream", "blue"), at=[18.72, 19.2])
head("brg", ["A BRIDGE INTO", "PAVILION KL MALL"], 22.1, 24.45, size=108, bgs=("cream", "mustard"), at=[22.1, 23.2])
head("name", ["PAVILION SQUARE"], 24.75, 29.62, size=138, bgs=("red",), how="left")
H.append(strip("grp", "BY THE GROUP BEHIND PAVILION KL", X + 14, 478, 58, "cream", pad=(22, 9, 14))); show("grp", 25.78, 29.66, .8)
H.append(f'<div id="photo" class="ph" style="left:452px;top:712px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:210px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 26.75, 29.7, 2.4, "drop")
H.append(strip("keys", "KEYS EXPECTED Q3 2029", X, 1060, 82, "mustard", pad=(26, 10, 16))); show("keys", 27.52, 29.72, -1.4, "slam")
# the sheet with the ask: slides in over the tower, slides off to show the dive again
rag = lambda w, h, j=26: "polygon(" + ",".join([f"{x}px {rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{w - rnd.uniform(0, j):.0f}px {y}px" for y in range(40, h, 52)] + [f"{w - x}px {h - rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{rnd.uniform(0, j):.0f}px {h - y}px" for y in range(40, h, 52)]) + ")"
p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_blue.webp);transform:scale(.988)"></i></div>')
head("cta", ["COMMENT"], 29.9, 31.86, y=320, size=112, bgs=("cream",))
H.append(strip("pool", "“POOL”", X + 6, 456, 250, "mustard", pad=(34, 12, 30))); show("pool", 30.16, 31.9, -2.2, "slam")
H.append(note("plans", "for the floor plans", X + 24, 800, 100)); show("plans", 30.5, 31.88, -2.5)
wv = lambda x, y, w: f'<path d="M{x} {y}q{w / 4} {-w * .16:.0f} {w / 2} 0t{w / 2} 0"/>'
H.append('<svg id="waves" class="ov" viewBox="0 0 1080 1920" data-layout-ignore><g fill="none" stroke="#8fc0ee" stroke-width="13" stroke-linecap="round">' + "".join(wv(*q) for q in [(700, 940, 190), (90, 1010, 150), (330, 1360, 170), (820, 1330, 160), (120, 1580, 190), (560, 1640, 210), (850, 1560, 130), (380, 1770, 160), (40, 1290, 120), (860, 360, 140), (900, 700, 120)]) + "</g></svg>")
H.append('<div id="sw" class="sw" data-layout-allow-overlap><img id="swl0" src="assets/img/sw_leg.webp" style="left:96px;top:326px"><img id="swl1" src="assets/img/sw_leg.webp" style="left:152px;top:326px"><img id="swa0" src="assets/img/sw_arm.webp" style="left:64px;top:-104px"><img id="swa1" src="assets/img/sw_arm.webp" style="left:192px;top:-104px"><img src="assets/img/sw_body.webp" style="left:0;top:0;width:330px"></div>')
T += [f'tl.set("#{q}", {{ opacity: 0 }}, 0); tl.set("#{q}", {{ opacity: 1 }}, 29.62); tl.fromTo("#{q}", {{ x: {1320 if q == "waves" else 520} }}, {{ x: {0 if q == "waves" else -100}, duration: .42, ease: "power3.out" }}, 29.6); tl.to("#{q}", {{ x: -1500, duration: .42, ease: "power2.in" }}, 31.78);' for q in ("waves",)]
T += ['tl.set("#sw", { opacity: 0, rotation: 82 }, 0); tl.set("#sw", { opacity: 1 }, 29.75); tl.fromTo("#sw", { x: -760, y: 110 }, { x: 330, y: 60, duration: 2.03, ease: "steps(24)" }, 29.75); tl.to("#sw", { x: -1300, duration: .42, ease: "power2.in" }, 31.78);',
      'tl.fromTo("#swa0", { rotation: 0 }, { rotation: -720, duration: 2.4, ease: "steps(29)" }, 29.75); tl.fromTo("#swa1", { rotation: 180 }, { rotation: 900, duration: 2.4, ease: "steps(29)" }, 29.75);'] + [f'tl.fromTo("#swl{q}", {{ rotation: {-7 + 14 * q} }}, {{ rotation: {7 - 14 * q}, duration: .16, repeat: 13, yoyo: true, ease: "steps(2)" }}, 29.75);' for q in (0, 1)]
H.append('<img id="fb" class="fb" src="assets/img/ball.webp" alt="" data-layout-allow-overlap>')
T += ['tl.set("#cta", { opacity: 0 }, 0); tl.set("#cta", { opacity: 1 }, 29.6); tl.fromTo("#cta", { x: 1320, rotation: 3 }, { x: 0, rotation: 0, duration: .42, ease: "power3.out" }, 29.6); tl.to("#cta", { x: -1420, rotation: -3, duration: .42, ease: "power2.in" }, 31.78);',
      'tl.set("#fb", { opacity: 0 }, 0); tl.set("#fb", { opacity: 1 }, 31.0); tl.fromTo("#fb", { x: 1150, rotation: 0 }, { x: 560, rotation: -260, duration: .42, ease: "none" }, 31.0); tl.fromTo("#fb", { y: 330 }, { y: 885, duration: .42, ease: "power2.in" }, 31.0); tl.to("#fb", { x: -700, rotation: -760, duration: .8, ease: "none" }, 31.42); tl.to("#fb", { y: 790, duration: .32, ease: "power2.out" }, 31.42); tl.to("#fb", { y: 1080, duration: .48, ease: "power2.in" }, 31.74); tl.set("#fb", { opacity: 0 }, 32.22);']
for n, (bg, t0) in enumerate((("cream", 18.5), ("red", 24.52))):  # a torn sheet sweeps past and hides the cut
    p = rag(1300, 2140); H.append(f'<div id="wipe{n}" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM if bg != "cream" else "#e7dcc4"}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);transform:scale(.985)"></i></div>')
    T.append(f'tl.set("#wipe{n}", {{ opacity: 0 }}, 0); tl.set("#wipe{n}", {{ opacity: 1 }}, {t0 - .24:.2f}); tl.fromTo("#wipe{n}", {{ x: 1330, rotation: 4 }}, {{ x: 0, rotation: 0, duration: .24, ease: "power2.out" }}, {t0 - .24:.2f}); tl.to("#wipe{n}", {{ x: -1440, rotation: -4, duration: .28, ease: "power2.in" }}, {t0 + .03:.2f}); tl.set("#wipe{n}", {{ opacity: 0 }}, {t0 + .32:.2f});')
H += [x.replace('id="hook', 'id="loop') for x in H if x.startswith('<div id="hook')]   # the same two torn strips, so the last frame meets the first
for n in (0, 1): show(f"loop{n}", 32.3 + n * .12, 99, (-1.6, 1.1)[n])
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Caveat Brush"; src: url("assets/fonts/CaveatBrush.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .nt {{ position: absolute; white-space: nowrap; font-family: "Caveat Brush"; line-height: 1; text-shadow: 0 4px 0 rgba(22,16,10,.45), 0 0 18px rgba(22,16,10,.35); }}
    .ph {{ position: absolute; width: 532px; }} .ph img {{ position: relative; width: 532px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 21px/1 "Libre Franklin"; letter-spacing: .06em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .ov {{ position: absolute; inset: 0; width: 100%; height: 100%; }} .sw {{ position: absolute; left: 230px; top: 960px; width: 330px; height: 374px; }} .sw img {{ position: absolute; }} .sw img[id^=swl] {{ width: 92px; transform-origin: 50% 10%; }} .sw img[id^=swa] {{ width: 92px; transform-origin: 50% 90%; }}
    .fb {{ position: absolute; left: 0; top: 0; width: 250px; }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 500px; height: 66px; padding: 2px 14px; font: 600 26px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap>Paper model, for illustration only.<br>Standard football pitch: 105 m.</div>
    <div id="brand" data-layout-allow-overlap><img src="assets/img/logo.svg" alt="senanghomes" /></div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(T)}
    tl.set({{}}, {{}}, {FILM});
    window.__timelines = window.__timelines || {{}}; window.__timelines["heads"] = tl;
    }})();
  </script>
</template>
''')

groups = []
for vid, s0 in START.items():
    cur = []; words = json.loads((R / f"assets/vo/{vid}.words.json").read_text())
    for n, w in enumerate(words):
        cur.append((w["text"], round(s0 + w["start"], 2), round(s0 + w["end"], 2))); chars = sum(len(x[0]) + 1 for x in cur); nxt = len(words[n + 1]["text"]) if n + 1 < len(words) else 99
        if w["text"][-1] in ".?!:" or (w["text"][-1] == "," and len(cur) > 1) or chars + nxt > 23: groups.append(cur); cur = []
    if cur: groups.append(cur)
B, J = [], []
for i, g in enumerate(groups):
    a = max(g[0][1] - .04, 0); b = min(g[-1][2] + .22, FILM); b = min(b, groups[i + 1][0][1] - .04) if i + 1 < len(groups) else b
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b - a:.2f}" data-track-index="0"><span class="b" id="cb{i}"><i class="s" style="clip-path:{torn(5, 8)}"></i><i class="p" style="clip-path:{torn(5, 8)}"></i>' + " ".join(f'<span class="t" id="cw{i}-{n}">{html.escape(w[0])}</span>' for n, w in enumerate(g)) + "</span></div>")
    J.append(f'    tl.set("#cb{i}", {{ rotation: {(-1, .7, -.4, 1)[i % 4]} }}, 0);')
    J += [f'    tl.set("#cw{i}-{n}", {{ color: "#F7C04A" }}, {w[1]:.2f}); tl.set("#cw{i}-{n}", {{ color: "{CREAM}" }}, {w[2]:.2f});' for n, w in enumerate(g)]
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 100px; width: 800px; top: 1430px; height: 96px; text-align: center; }}
    .b {{ position: relative; display: inline-block; color: {CREAM}; font: 700 50px/1.1 "Libre Franklin"; padding: 16px 32px 19px; white-space: nowrap; }}
    .b i {{ position: absolute; inset: 0; }} .s {{ background: rgba(22,16,10,.34); transform: translate(5px, 8px); }} .p {{ background: {INK}; }} .t {{ position: relative; z-index: 1; }}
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
''')
host = lambda i, z, k: f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="0" data-duration="{FILM}" data-track-index="{z}" data-track-kind="{k}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.36"></audio>'] if (R / "assets/bgm/track.mp3").exists() else []
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{min(dur(f"assets/sfx/{f}"), round(FILM - t, 2))}" data-track-index="{11 + i % 5}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>The Fold: Pavilion Square, Kuala Lumpur</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #EFB136; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #EFB136; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
{host("stage3d", 1, "graphics")}
{host("heads", 3, "graphics")}
{host("captions", 5, "captions")}
{chr(10).join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
print(len(groups), "captions;", [" ".join(w[0] for w in g) for g in groups])
