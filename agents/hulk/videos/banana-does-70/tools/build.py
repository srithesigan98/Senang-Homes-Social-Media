#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(11)
FILM = 38.4; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .08, "vo02": 4.02, "vo03": 7.12, "vo04": 9.72, "vo05": 11.82, "vo06": 14.84, "vo07": 18.72, "vo08": 23.44, "vo09": 27.3, "vo10": 32.58, "vo11": 36.2}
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

# the dare
hk = (("THIS BANANA SKIN", 296, 104, "cream", INK, -1.4), ("IS ABOUT TO DO", 416, 104, "mustard", INK, .8), ("70 KM/H", 548, 128, "red", CREAM, -1.2))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"hook{n}", t, X + 6 * n, y, s, bg, ink)); show(f"hook{n}", 0, 3.5 + n * .04, q)
T.append('tl.to("#hook2", { scale: 1.16, duration: .12, ease: "power2.out", yoyo: true, repeat: 1 }, 2.18); tl.to("#hook2", { scale: 1.1, duration: .1, ease: "power2.out", yoyo: true, repeat: 1 }, 2.7);')
# it waits
H.append(strip("wt", "FIRST, IT WAITS", X, 296, 118, "cream")); show("wt", 4.08, 7.1, -1.4)
H.append(strip("vl", "ON A CLOSED VALVE", X + 8, 436, 96, "mustard")); show("vl", 5.9, 7.14, .8)
# whoosh
H.append(strip("vo", "THE VALVE OPENS", X, 296, 118, "red", CREAM)); show("vo", 7.6, 8.6, -1.4, "slam")
H.append(strip("fp", "THE FANS PULL", X, 296, 118, "cream")); show("fp", 8.64, 9.8, -1.2)
H.append('<div id="fan" data-layout-allow-overlap><img src="assets/img/fan.webp" alt=""><img id="bl" src="assets/img/blade.webp" alt=""><b>AT THE OTHER END</b></div>'); T.append('tl.set("#fan", { opacity: 0, rotation: 3 }, 0); tl.set("#fan", { opacity: 1 }, 8.6); tl.fromTo("#fan", { x: 700 }, { x: 0, duration: .32, ease: "back.out(1.4)" }, 8.6); tl.to("#fan", { x: 760, duration: .24, ease: "power2.in" }, 9.6); tl.set("#fan", { opacity: 0 }, 9.86); tl.fromTo("#bl", { rotation: 0 }, { rotation: 1500, duration: 1.3, ease: "power2.in" }, 8.56);')
H.append(strip("ur", "UNDER THE ROAD", X, 296, 104, "cream")); show("ur", 9.9, 11.98, -1.4)
H.append(strip("ut", "UP TO", X + 8, 440, 72, "ink", CREAM)); show("ut", 10.02, 12.0, .8); flip("kmh", [9, 18, 27, 35, 44, 52, 61, 66, 70], 10.04, 11.06, X + 214, 420, 132, 12.04, tail=" KM/H", pad=(28, 10, 20), r=1)
# box, truck, gone
H.append(strip("bx", "1 SEALED BOX", X, 296, 112, "cream")); show("bx", 12.34, 14.96, -1.4); H.append(strip("tk", "1 TRUCK", X + 8, 430, 112, "mustard")); show("tk", 13.4, 15.0, .9)
H.append(strip("gn", "GONE.", X + 440, 446, 132, "red", CREAM, pad=(30, 12, 22))); show("gn", 14.18, 15.04, -2, "slam")
# Sweden
H.append(strip("hs", "A HOSPITAL IN SWEDEN", X, 296, 88, "cream")); show("hs", 15.1, 18.52, -1.2); H.append(strip("df", "DID IT FIRST", X + 8, 404, 104, "mustard")); show("df", 16.3, 18.56, .9)
H.append(strip("yr", "1961", X + 520, 440, 176, "red", CREAM, pad=(34, 12, 28))); show("yr", 17.38, 18.6, 3, "slam")
# 1,618 homes, and their bins
flip("cnt", [f"{round(1618 * n / 26):,}" for n in range(27)], 19.2, 21.5, X, 292, 196, 23.42); H.append(strip("hm", "HOMES", X + 500, 372, 112, "cream")); show("hm", 21.52, 23.46, 1.4, "slam")
H.append(strip("bn", "AND THEIR BINS", X + 8, 540, 96, "mustard")); show("bn", 22.2, 23.5, -.8)
# the name
H.append(strip("nm", "M ASPIRA", X, 292, 190, "cream", pad=(36, 12, 28))); show("nm", 23.62, 27.2, -1.6, "slam"); H.append(strip("td", "TAMAN DESA, KL", X + 8, 536, 84, "mustard")); show("td", 24.56, 26.2, .9)
H.append(strip("pi", "GETS THE PIPE INSTEAD", X + 8, 536, 84, "red", CREAM)); show("pi", 26.22, 27.24, .9)
# the show gallery, and the question
H.append(strip("sg", "THEY SHOW YOU", X, 296, 104, "cream")); show("sg", 27.5, 29.12, -1.4); H.append(strip("lo", "THE LOBBY", X + 8, 422, 140, "mustard", pad=(30, 12, 22))); show("lo", 28.4, 29.16, .9, "slam")
H.append(strip("aw", "ASK WHERE", X, 296, 118, "cream")); show("aw", 29.18, 30.5, -1.4); H.append(strip("rg", "THE RUBBISH GOES", X + 8, 434, 118, "red", CREAM)); show("rg", 29.54, 30.54, .9, "slam")
# the answer: the words and the picture are the developer's
H.append(strip("a1", "AUTOMATED WASTE", X, 296, 100, "cream")); show("a1", 30.54, 32.98, -1.2); H.append(strip("a2", "COLLECTION SYSTEM", X + 6, 414, 100, "mustard")); show("a2", 30.66, 33.0, .6)
H.append('<div id="photo" class="ph" style="left:548px;top:560px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:150px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 30.74, 33.04, 2.2, "drop")
H.append(strip("b1", "IT’S IN THE", X, 610, 84, "ink", CREAM)); show("b1", 31.1, 33.0, -2); H.append(strip("b2", "BROCHURE", X + 6, 714, 104, "red", CREAM)); show("b2", 31.24, 33.02, 1, "slam")
# the ask
rag = lambda w, h, j=26: "polygon(" + ",".join([f"{x}px {rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{w - rnd.uniform(0, j):.0f}px {y}px" for y in range(40, h, 52)] + [f"{w - x}px {h - rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{rnd.uniform(0, j):.0f}px {h - y}px" for y in range(40, h, 52)]) + ")"
A0, A1 = 32.6, 36.06; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_teal.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .4, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .42, ease: "power2.in" }}, {A1});')
H.append(strip("cta0", "COMMENT", X, 300, 100, "cream")); show("cta0", 32.78, 36.24, -1.4); H.append(strip("word", "“ASPIRA”", X + 4, 428, 200, "mustard", pad=(34, 12, 28))); show("word", 33.04, 36.26, -2, "slam")
H.append(strip("det", "FOR THE DETAILS", X + 12, 686, 84, "ink", CREAM)); show("det", 33.6, 36.28, 1)
H.append(f'<div id="ledge" data-layout-allow-overflow><i style="clip-path:{torn(9)};background-image:url(assets/img/p_red.webp)"></i></div>'); T.append('tl.set("#ledge", { y: 700 }, 0); tl.to("#ledge", { y: 0, duration: .34, ease: "power3.out" }, 32.86); tl.to("#ledge", { x: -1420, duration: .42, ease: "power2.in" }, 36.06);')
pic("host", "ban_wink", 28, 800, 590, 33.16, 36.3, 0, "y:800", "x:-1200", .36); T.append('tl.to("#host", { rotation: 4, duration: .24, ease: "steps(3)", yoyo: true, repeat: 9 }, 33.56);')
H.append('<div id="fol" class="card" data-layout-allow-overlap><span><img src="assets/img/logo.svg" alt="senanghomes"></span><b>FOLLOW</b></div>'); show("fol", 34.72, 36.32, -2.4, "slam")
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"loop{n}", t, X + 6 * n, y, s, bg, ink)); show(f"loop{n}", round(37.44 + n * .22, 2), 99, q)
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
    #fan {{ position: absolute; z-index: 4; left: 610px; top: 446px; width: 380px; height: 460px; }} #fan img {{ position: absolute; left: 0; top: 0; width: 380px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }} #fan #bl {{ left: 58px; top: 58px; width: 264px; filter: none; }} #fan b {{ position: absolute; left: 34px; top: 356px; white-space: nowrap; background: {INK}; color: {CREAM}; font: 400 42px/1 Anton; padding: 10px 18px 14px; }}
    .sheet {{ z-index: 2; }} .st, .ph {{ z-index: 5; }} #brand, #fine {{ z-index: 9; }}
    #ledge {{ position: absolute; z-index: 4; left: -60px; top: 1392px; width: 1200px; height: 660px; filter: drop-shadow(0 -8px 0 rgba(22,16,10,.28)); }} #ledge i {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .card {{ position: absolute; z-index: 6; left: 566px; top: 1010px; width: 400px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.36)); padding: 26px 20px 22px; text-align: center; }} .card span {{ position: relative; display: block; }} .card img {{ width: 330px; display: block; margin: 0 auto; }} .card::before {{ content: ""; position: absolute; inset: 0; background: {CREAM}; }} .card b {{ position: relative; display: inline-block; margin-top: 18px; background: {INK}; color: {CREAM}; font: 400 54px/1 Anton; padding: 12px 30px 16px; }}
    .pup {{ position: absolute; z-index: 3; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine p {{ position: absolute; left: 14px; top: 2px; white-space: nowrap; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 566px; height: 66px; padding: 2px 14px; font: 600 24px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap><p id="fa">How these systems usually work, simplified.<br>Up to 70 km/h, according to their makers.</p><p id="fb">1 yellow window = 1 home. Not the real layout.<br>Paper bins, for the joke. Details may change.</p><p id="fc">This show gallery and agent are made up.<br>The system: see the developer’s brochure.</p></div>
    <div id="brand" data-layout-allow-overlap><img src="assets/img/logo.svg" alt="senanghomes" /></div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(T)}
    for (const [i, a, b] of [["#fa", 0, 18.6], ["#fb", 18.6, 27.24], ["#fc", 27.24, 36.2], ["#fa", 36.2, 99]]) {{ tl.set(i, {{ opacity: a ? 0 : 1 }}, 0); tl.set(i, {{ opacity: 1 }}, a); tl.set(i, {{ opacity: 0 }}, b); }}
    tl.set("#fa", {{ opacity: 1 }}, 0); tl.set({{}}, {{}}, {FILM});
    window.__timelines = window.__timelines || {{}}; window.__timelines["heads"] = tl;
    }})();
  </script>
</template>
''')

GROUPS = {"vo01": (3, 4, 2), "vo02": (3, 3, 4), "vo03": (4, 4), "vo04": (3, 3), "vo05": (5, 2, 1), "vo06": (4, 3, 2), "vo07": (2, 2, 4), "vo08": (2, 3, 5), "vo09": (4, 2, 5, 3, 3), "vo10": (2, 3, 3), "vo11": (1, 3, 2)}   # words per caption, broken where the sentence breathes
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
    <title>This banana skin is about to do 70 km/h. M Aspira, Taman Desa</title>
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
