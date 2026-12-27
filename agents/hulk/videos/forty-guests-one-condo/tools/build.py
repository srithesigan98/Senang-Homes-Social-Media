#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(40)
FILM = 43.2; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .08, "vo02": 3.4, "vo03": 6.8, "vo04": 10.7, "vo05": 16.1, "vo06": 18.2, "vo07": 24.2, "vo08": 28.85, "vo09": 32.2, "vo10": 37.15, "vo11": 40.8}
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

def steps(i, vals, x, y, size, b, bg="red", ink=CREAM, pad=(32, 12, 26), r=-1.4, how="slam"):   # a strip whose words change at given times
    q = "".join(f'<u id="{i}v{n}">{v}</u>' for n, (_, v) in enumerate(vals)); H.append(strip(i, f'<s>{max((v for _, v in vals), key=len)}</s>{q}', x, y, size, bg, ink, pad=pad)); show(i, vals[0][0], b, r, how)
    for n, (a, _) in enumerate(vals): T.append(f'tl.set("#{i}v{n}", {{ opacity: {1 if n == 0 else 0} }}, 0);' + (f' tl.set("#{i}v{n}", {{ opacity: 1 }}, {a}); tl.fromTo("#{i}", {{ scale: 1.14 }}, {{ scale: 1, duration: .16, ease: "power2.out", immediateRender: false }}, {a});' if n else "") + (f' tl.set("#{i}v{n}", {{ opacity: 0 }}, {vals[n + 1][0]});' if n < len(vals) - 1 else ""))
def sheet(i, bg, a, b):   # a full sheet of paper that stays: the stage rests underneath
    p = rag(1300, 2140); H.append(f'<div id="{i}" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);transform:scale(.988)"></i></div>')
    T.append(f'tl.set("#{i}", {{ opacity: 0 }}, 0); tl.set("#{i}", {{ opacity: 1 }}, {a}); tl.fromTo("#{i}", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .3, ease: "power3.out" }}, {a}); tl.to("#{i}", {{ x: -1420, rotation: -3, duration: .4, ease: "power2.in" }}, {b}); tl.set("#{i}", {{ opacity: 0 }}, {round(b + .42, 2)});')
one = lambda i, t, y, s, a, b, bg="cream", ink=INK, r=-1.4, how="up", dx=0: (H.append(strip(i, t, X + dx, y, s, bg, ink, pad=(30, 12, 22))), show(i, a, b, r, how))

# the hook: forty people, one stool
hk = (("40 GUESTS.", 292, 172, "red", CREAM, -1.4), ("WHERE DO THEY SIT?", 508, 98, "cream", INK, .8))
for n, (t, y, s, bg, ink, q) in enumerate(hk): one(f"hook{n}", t, y, s, 0, 3.34 + n * .04, bg, ink, q, dx=6 * n)
wipe("w1", 3.26, "mustard")
# eighty shoes
one("sh", "FIRST, THE SHOES", 296, 104, 3.56, 6.24); flip("cnt", [round(80 * n / 26) for n in range(27)], 4.04, 5.7, X + 6, 424, 210, 6.28, r=1); one("al", "ALL THE WAY TO THE LIFT", 700, 70, 4.6, 6.32, "ink", CREAM, -.8)
# the lift
one("mx", "THE LIFT TAKES 13", 290, 100, 6.72, 10.52); steps("tr", [(7.0, "TRIP 1"), (8.36, "TRIP 2"), (8.78, "TRIP 3"), (9.2, "TRIP 4"), (9.6, "TRIP 5")], X + 6, 416, 128, 10.56, "red", CREAM, (32, 12, 24), 1)
wipe("w2", 10.5, "red")
# the flat
one("i1", "INSIDE?", 296, 104, 10.76, 12.98); one("i2", "650 SQ FT", 424, 190, 11.1, 13.02, "red", CREAM, .9, "slam", 6)
one("e1", "SHARED BY 40", 296, 104, 13.06, 14.34); one("e2", "16 SQ FT EACH", 424, 146, 13.2, 14.38, "red", CREAM, .9, "slam", 6)
one("m1", "LESS THAN THIS MATTRESS", 296, 80, 14.46, 15.98)
wipe("w3", 15.94, "teal")
one("u1", "SO UNCLE GETS", 296, 104, 16.32, 18.06); one("u2", "THE BATHTUB", 424, 140, 17.1, 18.1, "red", CREAM, .9, "slam", 6)
wipe("w4", 18.02, "red")
# the walls move
one("n0", "NOW TRY IT HERE", 296, 112, 18.24, 19.24)
one("n1", "ASA", 292, 224, 19.32, 21.1, "red", CREAM, -1.6, "slam"); one("n2", "SRI PETALING", 566, 92, 20.0, 21.14, "cream", INK, .9, dx=8)
one("t1", "THIS HOME HAS", 296, 96, 21.2, 24.06); flip("sz", [f"{round(650 + 2039 * (n / 22) ** .8):,}" for n in range(23)], 21.6, 22.8, X + 6, 414, 158, 24.1, tail=" SQ FT", r=.9)
one("s1", "SAME 40 GUESTS", 296, 96, 24.16, 25.62); one("s2", "67 SQ FT EACH", 414, 146, 24.3, 25.66, "red", CREAM, .9, "slam", 6)
one("p1", "A PING-PONG TABLE", 296, 104, 25.76, 28.66); one("p2", "PER GUEST", 424, 160, 26.94, 28.7, "red", CREAM, .9, "slam", 6)
wipe("w5", 28.66, "mustard")
# a lobby of your own
one("l1", "PRIVATE LIFT LOBBY", 296, 98, 29.24, 32.1); one("l2", "80 SHOES. SORTED.", 418, 98, 31.0, 32.14, "red", CREAM, .9, "slam", 6)
# the keys, and four Rayas of practice
sheet("wait", "mustard", 32.05, 37.06)
one("k1", "KEYS EXPECTED", 296, 104, 32.36, 34.72); one("k2", "EARLY 2030", 424, 160, 33.3, 34.76, "red", CREAM, .9, "slam", 6)
H.append('<div id="photo" class="ph" style="left:140px;top:752px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:320px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">SHOW GALLERY</span></div>'); show("photo", 32.5, 34.74, 1.4, "drop")
one("r1", "TIME TO PRACTISE", 296, 104, 34.84, 37.1)
P = [(34.96, "27", "2027: BURNT"), (35.5, "28", "2028: SMOKY"), (36.02, "29", "2029: SOUP"), (36.52, "30", "2030: PERFECT")]; steps("yr", [(a, t) for a, _, t in P], X + 6, 424, 122, 37.14, "red", CREAM, (32, 12, 24), .9)
for n, (a, k, _) in enumerate(P):
    e = P[n + 1][0] if n < 3 else 37.12; H.append(f'<img id="pot{k}" class="pup" src="assets/img/pot{k}.webp" alt="" style="left:146px;top:640px;width:788px" data-layout-allow-overlap data-layout-allow-overflow>')
    T.append(f'tl.set("#pot{k}", {{ opacity: 0, transformOrigin: "50% 90%" }}, 0); tl.set("#pot{k}", {{ opacity: 1 }}, {a}); tl.fromTo("#pot{k}", {{ scale: {.7 if n == 0 else .93} }}, {{ scale: 1, duration: .24, ease: "back.out(3)" }}, {a}); ' + (f'tl.set("#pot{k}", {{ opacity: 0 }}, {e});' if n < 3 else f'tl.to("#pot{k}", {{ x: -1200, duration: .28, ease: "power2.in" }}, 36.94); tl.set("#pot{k}", {{ opacity: 0 }}, 37.24);'))
# the ask
A0, A1 = 37.04, 40.5; sheet("cta", "teal", A0, A1)
one("c0", "COMMENT", 300, 100, 37.3, 40.64); H.append(strip("word", "“RENDANG”", X + 4, 424, 186, "mustard", pad=(34, 12, 28))); show("word", 37.6, 40.66, -2, "slam"); one("det", "FOR THE DETAILS", 664, 84, 38.2, 40.68, "ink", CREAM, 1, dx=12)
H.append(f'<div id="ledge" data-layout-allow-overflow><i style="clip-path:{torn(9)};background-image:url(assets/img/p_red.webp)"></i></div>'); T.append(f'tl.set("#ledge", {{ y: 700, opacity: 0 }}, 0); tl.set("#ledge", {{ opacity: 1 }}, 37.24); tl.to("#ledge", {{ y: 0, duration: .34, ease: "power3.out" }}, 37.26); tl.to("#ledge", {{ x: -1420, duration: .42, ease: "power2.in" }}, {A1}); tl.set("#ledge", {{ opacity: 0 }}, {A1 + .44:.2f});')
pic("cpot", "pot30", 560, 990, 400, 38.0, 40.74, 0, "y:700", "x:-1200", .36)
pic("host", "host_ladle", -96, 730, 700, 37.5, 40.72, 0, "y:800", "x:-1200", .36); T.append('tl.to("#host", { rotation: 3, duration: .24, ease: "steps(3)", yoyo: true, repeat: 9 }, 37.95);')
H.append('<div id="fol" class="card" data-layout-allow-overlap><span><img src="assets/img/logo.svg" alt="senanghomes"></span><b>FOLLOW</b></div>'); show("fol", 39.3, 40.74, -2.4, "slam")
# somebody is at the door, and round again
one("wt", "WAIT.", 296, 150, 40.86, 42.2); one("wh", "WHO’S AT THE DOOR?", 484, 96, 41.2, 42.24, "red", CREAM, .9)
for n, (t, y, s, bg, ink, q) in enumerate(hk): one(f"loop{n}", t, y, s, round(42.34 + n * .16, 2), 99, bg, ink, q, dx=6 * n)
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; display: inline-block; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 800px; }} .ph img {{ position: relative; width: 800px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 26px/1 "Libre Franklin"; letter-spacing: .03em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .st s {{ text-decoration: none; opacity: 0; }} .st u {{ position: absolute; left: 0; top: 0; text-decoration: none; }}
    .sheet {{ z-index: 2; }} .wp {{ z-index: 7; }} .st, .ph {{ z-index: 5; }} #brand, #fine {{ z-index: 9; }}
    #ledge {{ position: absolute; z-index: 4; left: -60px; top: 1392px; width: 1200px; height: 660px; filter: drop-shadow(0 -8px 0 rgba(22,16,10,.28)); }} #ledge i {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .card {{ position: absolute; z-index: 6; left: 566px; top: 806px; width: 400px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.36)); padding: 26px 20px 22px; text-align: center; }} .card span {{ position: relative; display: block; }} .card img {{ width: 330px; display: block; margin: 0 auto; }} .card::before {{ content: ""; position: absolute; inset: 0; background: {CREAM}; }} .card b {{ position: relative; display: inline-block; margin-top: 18px; background: {INK}; color: {CREAM}; font: 400 54px/1 Anton; padding: 12px 30px 16px; }}
    .pup {{ position: absolute; z-index: 3; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine p {{ position: absolute; left: 14px; top: 2px; white-space: nowrap; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 566px; height: 66px; padding: 2px 14px; font: 600 24px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap><p id="fa">Made-up guests in a made-up condo: 650 sq ft,<br>a lift for 13. The sums are ours.</p><p id="fb">650 ÷ 40 = about 16 sq ft each.<br>A single mattress is about 18.7 sq ft.</p><p id="fc">The bigger of the 2 layouts on our list. Area<br>to scale, not the real floor plan.</p><p id="fd">2,689 ÷ 40 = 67 sq ft, walls included.<br>A ping-pong table is 45 sq ft.</p><p id="fe">Under construction (Dec 2026). Dates and<br>details may change. Ask us for the latest.</p></div>
    <div id="brand" data-layout-allow-overlap><img src="assets/img/logo.svg" alt="senanghomes" /></div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(T)}
    for (const [i, a, b] of [["#fb", 10.64, 18.16], ["#fc", 18.16, 24.1], ["#fd", 24.1, 28.8], ["#fe", 28.8, 40.56]]) {{ tl.set(i, {{ opacity: 0 }}, 0); tl.set(i, {{ opacity: 1 }}, a); tl.set(i, {{ opacity: 0 }}, b); }}
    tl.set("#fa", {{ opacity: 1 }}, 0); tl.set("#fa", {{ opacity: 0 }}, 10.64); tl.set("#fa", {{ opacity: 1 }}, 40.56); tl.set({{}}, {{}}, {FILM});
    window.__timelines = window.__timelines || {{}}; window.__timelines["heads"] = tl;
    }})();
  </script>
</template>
''')

GROUPS = {"vo01": (4, 2, 3, 2), "vo02": (3, 3, 3, 3), "vo03": (4, 3, 4), "vo04": (1, 3, 2, 3, 2), "vo05": (3, 2), "vo06": (4, 2, 2, 3, 1), "vo07": (2, 4, 2, 4), "vo08": (3, 2, 3, 4), "vo09": (3, 3, 3, 2, 2), "vo10": (2, 3, 2, 1), "vo11": (1, 4)}   # words per caption, broken where the sentence breathes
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
    <title>40 guests are coming. Where do they sit? ASA, Sri Petaling</title>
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
