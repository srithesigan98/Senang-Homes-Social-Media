#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(38)
FILM = 43.2; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .08, "vo02": 2.67, "vo03": 6.12, "vo04": 9.23, "vo05": 12.05, "vo06": 15.33, "vo07": 19.04, "vo08": 22.98, "vo09": 28.14, "vo10": 31.87, "vo11": 35.91, "vo12": 39.81}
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
hk = (("THIS CAPYBARA", 296, 132, "cream", INK, -1.4), ("JUST QUIT", 442, 140, "mustard", INK, .8))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"hook{n}", t, X + 6 * n, y, s, bg, ink, pad=(30, 12, 22))); show(f"hook{n}", 0, 2.4 + n * .04, q)
H.append(strip("jp", "JAPAN", X + 420, 578, 118, "red", CREAM)); show("jp", 1.86, 2.46, -1.6, "slam")
# the job
H.append(strip("j1", "SITTING IN", X, 296, 118, "cream")); show("j1", 3.3, 4.62, -1.4); H.append(strip("j2", "HOT WATER", X + 6, 434, 150, "red", CREAM, pad=(32, 12, 24))); show("j2", 3.78, 4.66, 1, "slam")
H.append(strip("j3", "WITH", X, 296, 96, "cream")); show("j3", 4.68, 5.92, -1.4); flip("j4", list(range(1, 12)), 4.82, 5.5, X + 222, 284, 170, 5.94, pad=(34, 12, 26)); H.append(strip("j5", "COLLEAGUES", X + 4, 504, 120, "mustard")); show("j5", 5.3, 5.96, .8)
wipe("w1", 5.96, "blue")
# the new office
H.append(strip("o1", "HIS NEW OFFICE?", X, 296, 118, "cream")); show("o1", 6.22, 7.14, -1.4)
H.append(strip("o2", "KUALA LUMPUR’S", X, 296, 108, "cream")); show("o2", 7.2, 9.0, -1.4); H.append(strip("o3", "FINANCIAL", X + 6, 424, 128, "mustard")); show("o3", 7.98, 9.04, .8); H.append(strip("o4", "DISTRICT", X + 380, 548, 128, "red", CREAM)); show("o4", 8.48, 9.08, -1.4, "slam")
# the plans
H.append(strip("p1", "HE’D SEEN", X, 296, 118, "cream")); show("p1", 9.24, 10.4, -1.4); H.append(strip("p2", "THE PLANS", X + 6, 434, 118, "mustard")); show("p2", 9.76, 10.44, .8)
H.append(strip("p3", "AN ONSEN", X, 296, 160, "red", CREAM, pad=(34, 12, 26))); show("p3", 10.62, 11.96, -1.4, "slam"); H.append(strip("p4", "IN A TOWER", X + 6, 482, 118, "cream")); show("p4", 11.14, 11.98, .8)
# four rooms
H.append(strip("d1", "PERFECT", X, 296, 150, "red", CREAM, pad=(32, 12, 24))); show("d1", 12.62, 13.26, -1.4, "slam")
H.append(strip("d2", "YOURS TO BOOK", X, 296, 118, "cream")); show("d2", 13.32, 15.16, -1.4); H.append(strip("d3", "ALL TO YOURSELF", X + 6, 434, 118, "mustard")); show("d3", 14.22, 15.2, .8)
H.append(strip("i1", "THE ICE BATH?", X, 296, 118, "cream")); show("i1", 15.4, 17.1, -1.4); H.append(strip("i2", "NOPE", X + 6, 434, 150, "blue", CREAM, pad=(34, 12, 26))); show("i2", 16.36, 17.14, 1, "slam")
H.append(strip("i3", "HE GOT", X, 296, 100, "cream")); show("i3", 17.18, 18.88, -1.4); H.append(strip("i4", "COLD FEET", X + 6, 414, 146, "blue", CREAM, pad=(32, 12, 24))); show("i4", 17.58, 18.92, .8, "slam"); H.append(strip("i5", "ALL FOUR", X + 400, 582, 104, "mustard")); show("i5", 18.18, 18.94, -1.6, "slam")
H.append(strip("s1", "THE SAUNA?", X, 296, 118, "cream")); show("s1", 19.08, 20.42, -1.4); H.append(strip("s2", "TOASTY", X + 470, 434, 118, "red", CREAM)); show("s2", 19.98, 20.46, 1.2, "slam")
H.append(strip("s3", "THEN THE", X, 296, 88, "cream")); show("s3", 20.5, 21.5, -1.4); H.append(strip("s4", "SALT ROOM", X + 6, 402, 140, "mustard", pad=(32, 12, 24))); show("s4", 20.84, 21.54, .8, "slam")
H.append(strip("s5", "BASICALLY,", X, 296, 112, "cream")); show("s5", 21.62, 22.82, -1.4); H.append(strip("s6", "HE’S SOUP", X + 6, 426, 172, "red", CREAM, pad=(34, 12, 26))); show("s6", 22.3, 22.86, 1, "slam")
wipe("w2", 22.82, "mustard")
# Beverly
H.append(strip("n1", "BEVERLY", X, 296, 176, "cream", pad=(36, 12, 28))); show("n1", 23.34, 25.6, -1.6, "slam"); H.append(strip("n2", "RESIDENCE", X + 8, 500, 118, "mustard")); show("n2", 23.74, 25.64, .9); H.append(strip("n3", "TRX, KL", X + 520, 512, 96, "ink", CREAM)); show("n3", 24.6, 25.66, -1.2)
H.append('<div id="photo" class="ph" style="left:84px;top:770px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:160px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 23.5, 25.68, -2, "drop")
H.append(strip("f1", "FREEHOLD", X, 296, 130, "red", CREAM)); show("f1", 25.74, 26.36, -1.4, "slam"); flip("f2", [20, 40, 60, 80, 100, 120, 140, 160, 180, 200], 26.36, 27.3, X, 296, 138, 27.94, bg="cream", ink=INK, tail=" METRES", pad=(30, 12, 22), r=-1.4); H.append(strip("f3", "FROM THE MALL", X + 6, 452, 112, "mustard")); show("f3", 27.08, 27.98, .8)
wipe("w3", 27.98, "sky")
# the wait
H.append(strip("w4", "BUT IT’S DUE IN", X, 296, 118, "cream")); show("w4", 28.2, 29.84, -1.4);
H.append(strip("w6", "SO HE’S WAITING", X, 296, 118, "cream")); show("w6", 29.98, 30.92, -1.4); H.append(strip("w7", "IN A BUCKET", X, 296, 128, "red", CREAM)); show("w7", 31.0, 31.84, -1.4, "slam")
H.append(strip("e1", "THE SAME GROUP", X, 296, 110, "cream")); show("e1", 31.94, 33.5, -1.4); H.append(strip("e2", "FINISHED ONE EQUINE", X + 6, 424, 96, "mustard")); show("e2", 32.66, 33.54, .8)
H.append(strip("e3", "15 MONTHS", X, 296, 140, "red", CREAM, pad=(32, 12, 24))); show("e3", 33.66, 35.02, -1.4, "slam"); H.append(strip("e4", "EARLY", X + 566, 330, 118, "mustard")); show("e4", 34.44, 35.04, 1.2, "slam")
tick = '<svg viewBox="0 0 60 60" style="display:inline-block;width:.74em;height:.74em;margin-left:.22em;vertical-align:-.04em"><path d="M8 34L24 50L54 10" fill="none" stroke="#3f9c93" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>'
H.append(strip("e5", "HE CHECKED" + tick, X, 296, 128, "cream")); show("e5", 35.1, 35.9, -1.4)
# the ask
A0, A1 = 35.85, 39.6; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_teal.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .3, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .4, ease: "power2.in" }}, {A1}); tl.set("#cta", {{ opacity: 0 }}, {A1 + .42:.2f});')
H.append(strip("cta0", "COMMENT", X, 300, 100, "cream")); show("cta0", 36.02, 39.7, -1.4); H.append(strip("word", "“BEVERLY”", X + 4, 428, 176, "mustard", pad=(34, 12, 26))); show("word", 36.36, 39.72, -2, "slam")
H.append(strip("det", "FOR THE FLOOR PLANS", X + 12, 660, 84, "ink", CREAM)); show("det", 37.0, 39.74, 1)
H.append(f'<div id="ledge" data-layout-allow-overflow><i style="clip-path:{torn(9)};background-image:url(assets/img/p_red.webp)"></i></div>'); T.append(f'tl.set("#ledge", {{ y: 700, opacity: 0 }}, 0); tl.set("#ledge", {{ opacity: 1 }}, 36.0); tl.to("#ledge", {{ y: 0, duration: .34, ease: "power3.out" }}, 36.02); tl.to("#ledge", {{ x: -1420, duration: .42, ease: "power2.in" }}, {A1}); tl.set("#ledge", {{ opacity: 0 }}, {A1 + .44:.2f});')
pic("host", "c_host", 62, 770, 520, 36.2, 39.78, 0, "y:800", "x:-1200", .36); pic("roll", "roll", 520, 872, 156, 36.96, 39.76, 12, "y:900", "x:-1200", .3); T.append('tl.to("#host", { rotation: 1.8, duration: .24, ease: "steps(3)", yoyo: true, repeat: 11 }, 36.6); tl.to("#roll", { rotation: 20, duration: .24, ease: "steps(3)", yoyo: true, repeat: 7 }, 37.3);')
H.append('<div id="fol" class="card" data-layout-allow-overlap><span><img src="assets/img/logo.svg" alt="senanghomes"></span><b>FOLLOW</b></div>'); show("fol", 38.3, 39.8, -2.4, "slam")
# back at the hot spring, and round again
H.append(strip("z1", "BACK IN JAPAN", X, 296, 118, "cream")); show("z1", 39.98, 41.9, -1.4); H.append(strip("z2", "THEY KEEP ASKING", X + 6, 434, 104, "mustard")); show("z2", 40.84, 41.94, .8)
H.append(strip("z3", "WHERE", X, 296, 118, "cream")); show("z3", 41.98, 42.72, -1.4); H.append(strip("z4", "DID HE GO?", X + 6, 434, 150, "red", CREAM, pad=(32, 12, 24))); show("z4", 42.16, 42.76, 1, "slam")
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"loop{n}", t, X + 6 * n, y, s, bg, ink, pad=(30, 12, 22))); show(f"loop{n}", round(42.78 + n * .06, 2), 99, q)
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; display: inline-block; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 440px; }} .ph img {{ position: relative; width: 440px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 26px/1 "Libre Franklin"; letter-spacing: .03em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .st s {{ text-decoration: none; opacity: 0; }} .st u {{ position: absolute; left: 0; top: 0; text-decoration: none; }}
    .sheet {{ z-index: 2; }} .wp {{ z-index: 7; }} .st, .ph {{ z-index: 5; }} #brand, #fine {{ z-index: 9; }}
    #ledge {{ position: absolute; z-index: 4; left: -60px; top: 1392px; width: 1200px; height: 660px; filter: drop-shadow(0 -8px 0 rgba(22,16,10,.28)); }} #ledge i {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .card {{ position: absolute; z-index: 6; left: 566px; top: 1196px; width: 400px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.36)); padding: 26px 20px 22px; text-align: center; }} .card span {{ position: relative; display: block; }} .card img {{ width: 300px; display: block; margin: 0 auto; }} .card::before {{ content: ""; position: absolute; inset: 0; background: {CREAM}; }} .card b {{ position: relative; display: inline-block; margin-top: 12px; background: {INK}; color: {CREAM}; font: 400 48px/1 Anton; padding: 10px 26px 14px; }}
    .pup {{ position: absolute; z-index: 3; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine p {{ position: absolute; left: 14px; top: 2px; white-space: nowrap; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 566px; height: 66px; padding: 2px 14px; font: 600 24px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap><p id="fa">A made-up story. But zoo capybaras in Japan<br>really do bathe with yuzu in winter.</p><p id="fb">Planned facilities, temperatures as listed for<br>the project. Imagined rooms. May change.</p><p id="fc">Not built yet. Paper model, simplified, not to<br>scale. About 200 m, as listed for the project.</p><p id="fd">Expected Q2 2032, may change. One Equine is a<br>different project; the group’s own statement.</p></div>
    <div id="brand" data-layout-allow-overlap><img src="assets/img/logo.svg" alt="senanghomes" /></div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(T)}
    for (const [i, a, b] of [["#fb", 9.08, 22.96], ["#fc", 22.96, 28.12], ["#fd", 28.12, 39.7]]) {{ tl.set(i, {{ opacity: 0 }}, 0); tl.set(i, {{ opacity: 1 }}, a); tl.set(i, {{ opacity: 0 }}, b); }}
    tl.set("#fa", {{ opacity: 1 }}, 0); tl.set("#fa", {{ opacity: 0 }}, 9.08); tl.set("#fa", {{ opacity: 1 }}, 39.7); tl.set({{}}, {{}}, {FILM});
    window.__timelines = window.__timelines || {{}}; window.__timelines["heads"] = tl;
    }})();
  </script>
</template>
''')

GROUPS = {"vo01": (2, 3), "vo02": (2, 4, 3), "vo03": (3, 2, 2), "vo04": (4, 2, 3), "vo05": (1, 3, 3), "vo06": (3, 1, 4, 2), "vo07": (2, 1, 4, 3), "vo08": (4, 2, 1, 2, 3), "vo09": (5, 3, 3), "vo10": (3, 3, 3, 2), "vo11": (2, 4, 3), "vo12": (3, 3, 4)}   # words per caption, broken where the sentence breathes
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.36"></audio>'] if (R / "assets/bgm/track.mp3").exists() else []
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{min(dur(f"assets/sfx/{f}"), round(FILM - t, 2))}" data-track-index="{11 + i % 5}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>This capybara just quit Japan. Beverly Residence, TRX</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #a9cfd6; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #a9cfd6; }}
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
