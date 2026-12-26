#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(110)
FILM = 40.7; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .08, "vo02": 3.5, "vo03": 6.7, "vo04": 10.4, "vo05": 13.35, "vo06": 19.35, "vo07": 21.85, "vo08": 24.15, "vo09": 29.95, "vo10": 34.75, "vo11": 38.3}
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
    p = torn(); return (f'<div id="{i}" class="st" style="left:{x}px;top:{y}px;font:{size}px/1 {font};color:{ink};padding:{pad[1]}px {pad[0]}px {pad[2]}px" data-layout-allow-overlap data-layout-allow-overflow><i class="sh" style="clip-path:{p}"></i>'
                        f'<i class="rm" style="clip-path:{torn(6)}"></i><i class="fc" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp)"></i><b>{text}</b></div>')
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

def flip(i, vals, t0, t1, x, y, size, b, bg="red", ink=CREAM, tail="", pad=(32, 12, 26), r=-1.4, how="up"):   # a strip whose number counts up
    q = "".join(f'<u id="{i}v{n}">{v}{tail}</u>' for n, v in enumerate(vals)); H.append(strip(i, f'<s>{vals[-1]}{tail}</s>{q}', x, y, size, bg, ink, pad=pad)); show(i, t0, b, r, how); st = (t1 - t0 - .2) / (len(vals) - 1)
    for n in range(len(vals)):
        a = 0 if n == 0 else round(t0 + .2 + n * st, 3); T.append(f'tl.set("#{i}v{n}", {{ opacity: {1 if n == 0 else 0} }}, 0);' + (f' tl.set("#{i}v{n}", {{ opacity: 1 }}, {a});' if n else "") + (f' tl.set("#{i}v{n}", {{ opacity: 0 }}, {round(t0 + .2 + (n + 1) * st, 3)});' if n < len(vals) - 1 else ""))
def pic(i, src, x, y, w, a, b, r0=0, frm="y:900", to="y:900", d=.4, ex=""):   # a printed cut-out laid over the stage
    f, o = (dict([q.split(":")]) for q in (frm, to)); k, v = next(iter(f.items())); k2, v2 = next(iter(o.items()))
    H.append(f'<img id="{i}" class="pup" src="assets/img/{src}.webp" alt="" style="left:{x}px;top:{y}px;width:{w}px" data-layout-allow-overlap data-layout-allow-overflow>')
    T.append(f'tl.set("#{i}", {{ opacity: 0, rotation: {r0}, transformOrigin: "50% 90%" }}, 0); tl.set("#{i}", {{ opacity: 1 }}, {a}); tl.fromTo("#{i}", {{ {k}: {v} }}, {{ {k}: 0, duration: {d}, ease: "back.out(1.5)" }}, {a}); tl.to("#{i}", {{ {k2}: {v2}, duration: .28, ease: "power2.in" }}, {round(b - .28, 2)}); tl.set("#{i}", {{ opacity: 0 }}, {b});')

def wipe(i, a, bg):   # a sheet of paper crosses the frame; the stage changes scene underneath
    q = rag(1300, 2140); H.append(f'<div id="{i}" class="sheet wp" data-layout-allow-overflow><i class="ps" style="clip-path:{q};background:{CREAM}"></i><i class="ps" style="clip-path:{q};background-image:url(assets/img/p_{bg}.webp);transform:scale(.986)"></i></div>')
    T.append(f'tl.set("#{i}", {{ opacity: 0 }}, 0); tl.set("#{i}", {{ opacity: 1 }}, {a}); tl.fromTo("#{i}", {{ x: 1330, rotation: 2 }}, {{ x: -1330, rotation: -2, duration: .3, ease: "none" }}, {round(a - .01, 2)}); tl.set("#{i}", {{ opacity: 0 }}, {round(a + .3, 2)});')
rag = lambda w, h, j=26: "polygon(" + ",".join([f"{x}px {rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{w - rnd.uniform(0, j):.0f}px {y}px" for y in range(40, h, 52)] + [f"{w - x}px {h - rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{rnd.uniform(0, j):.0f}px {h - y}px" for y in range(40, h, 52)]) + ")"

# the hook
hk = (("YOU CAN WALK", 296, 128, "cream", INK, -1.4), ("TO TOKYO", 440, 150, "mustard", INK, .8))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"hook{n}", t, X + 6 * n, y, s, bg, ink, pad=(30, 12, 22))); show(f"hook{n}", 0, 3.4 + n * .04, q)
H.append(strip("sl", "IN SLIPPERS", X + 14, 622, 104, "red", CREAM)); show("sl", 2.5, 3.46, -1.2, "slam")
# the first 420 metres
H.append(strip("we", "WELL. YOU WALK", X, 296, 112, "cream")); show("we", 3.54, 6.6, -1.4); H.append(strip("tf", "THE FIRST", X + 8, 424, 96, "mustard")); show("tf", 4.24, 6.64, .8)
flip("m", [0, 20, 45, 70, 95, 120, 150, 180, 205, 230, 260, 290, 315, 340, 360, 380, 400, 412, 420], 4.5, 6.05, X, 540, 140, 6.68, tail=" METRES", pad=(32, 12, 24))
H.append(strip("lb", "LINK BRIDGES", X, 296, 118, "cream")); show("lb", 6.76, 8.66, -1.4); H.append(strip("cw", "COVERED WALKWAYS", X + 8, 432, 96, "blue", CREAM)); show("cw", 7.72, 8.7, .8)
H.append(strip("ya", "AND YOU’RE AT", X, 296, 100, "cream")); show("ya", 8.76, 10.3, -1.4)
# wheels, wings
H.append(strip("ev", "EVERYTHING", X, 296, 128, "cream")); show("ev", 11.02, 13.24, -1.4); H.append(strip("hw", "HAS WHEELS", X + 8, 440, 128, "mustard")); show("hw", 11.58, 13.28, .8); H.append(strip("ow", "OR WINGS", X + 4, 584, 118, "red", CREAM)); show("ow", 12.55, 13.32, -1.4, "slam")
H.append(strip("sa", "SOME AIRLINES", X, 296, 112, "cream")); show("sa", 13.42, 15.8, -1.4); H.append(strip("ts", "TAKE YOUR SUITCASE", X + 8, 424, 88, "mustard")); show("ts", 14.08, 15.84, .8); H.append(strip("rt", "RIGHT THERE", X + 4, 536, 104, "red", CREAM)); show("rt", 15.1, 15.88, -1.2, "slam")
# the train, the plane
H.append(strip("at", "AIRPORT TRAIN", X, 296, 118, "cream")); show("at", 16.44, 19.26, -1.4); flip("mi", list(range(0, 29, 2)), 17.34, 17.95, X + 4, 432, 128, 19.3, tail=" MIN", pad=(28, 12, 22)); H.append(strip("ns", "NON-STOP", X + 434, 456, 88, "mustard")); show("ns", 18.42, 19.34, 1.6, "slam")
H.append(strip("of", "1 FLIGHT", X, 292, 160, "cream", pad=(34, 12, 26))); show("of", 19.4, 21.46, -1.6, "slam"); H.append(strip("sh", "ABOUT 7 HOURS", X + 8, 500, 104, "mustard")); show("sh", 20.18, 21.5, .8)
H.append(strip("he", "HELLO, TOKYO", X, 296, 132, "cream")); show("he", 21.92, 23.86, -1.4); H.append(strip("nl", "NICE SLIPPERS", X + 8, 444, 128, "red", CREAM)); show("nl", 23.0, 23.9, .9, "slam")
wipe("w1", 23.92, "red")
# the condo
H.append(strip("n1", "SENTRAL SUITES", X, 296, 134, "cream", pad=(32, 12, 24))); show("n1", 24.48, 25.66, -1.6, "slam"); H.append(strip("n2", "KL SENTRAL, KUALA LUMPUR", X + 8, 468, 68, "mustard")); show("n2", 24.62, 25.7, .9)
H.append(strip("tw", "3 TOWERS", X, 296, 112, "cream")); show("tw", 25.76, 28.9, -1.4); flip("cnt", [f"{round(1434 * n / 26):,}" for n in range(27)], 26.4, 28.38, X, 428, 176, 28.94, pad=(32, 12, 24)); H.append(strip("hs", "HOMES", X + 436, 498, 104, "mustard")); show("hs", 28.4, 28.98, 1.4, "slam")
H.append(strip("ai", "AND IT’S", X, 296, 128, "cream")); show("ai", 29.0, 29.8, -1.4)
wipe("w2", 29.84, "mustard")
# don't take our word for it
H.append(strip("dt", "DON’T TAKE", X, 296, 112, "cream")); show("dt", 30.1, 31.62, -1.4); H.append(strip("ow2", "OUR WORD FOR IT", X + 8, 424, 100, "red", CREAM)); show("ow2", 30.5, 31.66, .8, "slam")
H.append('<div id="photo" class="ph" style="left:210px;top:590px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:250px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 30.04, 31.68, 1.6, "drop")
H.append(strip("by", "BRING YOUR SLIPPERS", X, 296, 96, "cream")); show("by", 31.74, 32.68, -1.4)
H.append(strip("tt", "TIME THE WALK", X, 296, 132, "mustard")); show("tt", 32.72, 34.8, -1.4); H.append(strip("bb", "BEFORE YOU BUY", X + 8, 444, 112, "red", CREAM)); show("bb", 33.66, 34.84, .9, "slam")
# the ask
A0, A1 = 34.66, 37.86; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_teal.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .3, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .4, ease: "power2.in" }}, {A1}); tl.set("#cta", {{ opacity: 0 }}, {A1 + .42});')
H.append(strip("cta0", "COMMENT", X, 300, 100, "cream")); show("cta0", 34.86, 37.98, -1.4); H.append(strip("word", "“SENTRAL”", X + 4, 428, 176, "mustard", pad=(34, 12, 26))); show("word", 35.2, 38.0, -2, "slam")
H.append(strip("det", "FOR THE DETAILS", X + 12, 660, 84, "ink", CREAM)); show("det", 35.7, 38.02, 1)
H.append(f'<div id="ledge" data-layout-allow-overflow><i style="clip-path:{torn(9)};background-image:url(assets/img/p_red.webp)"></i></div>'); T.append(f'tl.set("#ledge", {{ y: 700, opacity: 0 }}, 0); tl.set("#ledge", {{ opacity: 1 }}, 34.82); tl.to("#ledge", {{ y: 0, duration: .34, ease: "power3.out" }}, 34.84); tl.to("#ledge", {{ x: -1420, duration: .42, ease: "power2.in" }}, {A1}); tl.set("#ledge", {{ opacity: 0 }}, {A1 + .44});')
pic("host", "yo_hi", 60, 734, 486, 35.02, 38.04, 0, "y:800", "x:-1200", .36); T.append('tl.to("#host", { rotation: 3, duration: .24, ease: "steps(3)", yoyo: true, repeat: 9 }, 35.4);')
H.append('<div id="fol" class="card" data-layout-allow-overlap><span><img src="assets/img/logo.svg" alt="senanghomes"></span><b>FOLLOW</b></div>'); show("fol", 36.86, 38.06, -2.4, "slam")
# passport, suitcase, and round again
tick = '<svg viewBox="0 0 60 60" style="display:inline-block;width:.78em;height:.78em;margin-left:.22em;vertical-align:-.06em"><path d="M8 34L24 50L54 10" fill="none" stroke="#3f9c93" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>'
H.append(strip("pa", "PASSPORT" + tick, X, 296, 108, "cream")); show("pa", 38.32, 40.12, -1.4); H.append(strip("su", "SUITCASE" + tick, X + 8, 420, 108, "cream")); show("su", 38.86, 40.16, .8); H.append(strip("so", "SHOES?", X + 4, 546, 168, "red", CREAM, pad=(34, 12, 26))); show("so", 39.55, 40.2, -1.8, "slam")
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"loop{n}", t, X + 6 * n, y, s, bg, ink, pad=(30, 12, 22))); show(f"loop{n}", round(40.16 + n * .12, 2), 99, q)
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; display: inline-block; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 660px; }} .ph img {{ position: relative; width: 660px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 26px/1 "Libre Franklin"; letter-spacing: .03em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .st s {{ text-decoration: none; opacity: 0; }} .st u {{ position: absolute; left: 0; top: 0; text-decoration: none; }}
    .sheet {{ z-index: 2; }} .wp {{ z-index: 7; }} .st, .ph {{ z-index: 5; }} #brand, #fine {{ z-index: 9; }}
    #ledge {{ position: absolute; z-index: 4; left: -60px; top: 1392px; width: 1200px; height: 660px; filter: drop-shadow(0 -8px 0 rgba(22,16,10,.28)); }} #ledge i {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .card {{ position: absolute; z-index: 6; left: 566px; top: 1010px; width: 400px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.36)); padding: 26px 20px 22px; text-align: center; }} .card span {{ position: relative; display: block; }} .card img {{ width: 330px; display: block; margin: 0 auto; }} .card::before {{ content: ""; position: absolute; inset: 0; background: {CREAM}; }} .card b {{ position: relative; display: inline-block; margin-top: 18px; background: {INK}; color: {CREAM}; font: 400 54px/1 Anton; padding: 12px 30px 16px; }}
    .pup {{ position: absolute; z-index: 3; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine p {{ position: absolute; left: 14px; top: 2px; white-space: nowrap; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 566px; height: 66px; padding: 2px 14px; font: 600 24px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap><p id="fa">About 420 m to KL Sentral station. The rest is<br>train and plane. Paper model, not to scale.</p><p id="fb">KLIA Ekspres to Terminal 1. Bag drop: selected<br>airlines. Check trains and flights first.</p><p id="fc">Paper towers: 1 window = 1 home, simplified.<br>Leasehold to 2115. Details may change.</p></div>
    <div id="brand" data-layout-allow-overlap><img src="assets/img/logo.svg" alt="senanghomes" /></div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(T)}
    for (const [i, a, b] of [["#fb", 9.9, 24.05], ["#fc", 24.05, 38.05]]) {{ tl.set(i, {{ opacity: 0 }}, 0); tl.set(i, {{ opacity: 1 }}, a); tl.set(i, {{ opacity: 0 }}, b); }}
    tl.set("#fa", {{ opacity: 1 }}, 0); tl.set("#fa", {{ opacity: 0 }}, 9.9); tl.set("#fa", {{ opacity: 1 }}, 38.05); tl.set({{}}, {{}}, {FILM});
    window.__timelines = window.__timelines || {{}}; window.__timelines["heads"] = tl;
    }})();
  </script>
</template>
''')

GROUPS = {"vo01": (5, 3, 2), "vo02": (1, 4, 2), "vo03": (2, 2, 3, 2), "vo04": (2, 3, 2), "vo05": (3, 2, 2, 4, 2, 1), "vo06": (2, 3), "vo07": (2, 2), "vo08": (4, 2, 2, 3), "vo09": (4, 3, 3, 4, 3), "vo10": (2, 3, 3), "vo11": (1, 1, 1)}   # words per caption, broken where the sentence breathes
groups = []
for vid, s0 in START.items():
    words = [(w["text"], round(s0 + w["start"], 2), round(s0 + w["end"], 2)) for w in json.loads((R / f"assets/vo/{vid}.words.json").read_text())]; assert sum(GROUPS[vid]) == len(words), (vid, len(words))
    for n in GROUPS[vid]: groups.append(words[:n]); words = words[n:]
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.37"></audio>'] if (R / "assets/bgm/track.mp3").exists() else []
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{min(dur(f"assets/sfx/{f}"), round(FILM - t, 2))}" data-track-index="{11 + i % 5}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>You can walk to Tokyo from this condo. In slippers. Sentral Suites, KL Sentral</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #a9d6d0; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #a9d6d0; }}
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
