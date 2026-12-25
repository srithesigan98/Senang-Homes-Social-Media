#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(110)
FILM = 37.2; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .08, "vo02": 2.95, "vo03": 7.2, "vo04": 10.1, "vo05": 13.2, "vo06": 18.4, "vo07": 21.1, "vo08": 24.6, "vo09": 29.4, "vo10": 32.9}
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
hk = (("MEET YOUR", 296, 128, "cream", INK, -1.4), ("NEIGHBOURS", 440, 150, "mustard", INK, .8))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"hook{n}", t, X + 6 * n, y, s, bg, ink, pad=(30, 12, 22))); show(f"hook{n}", 0, 2.84 + n * .04, q)
H.append(strip("all", "ALL 110 OF THEM", X + 10, 622, 118, "red", CREAM)); show("all", 1.1, 2.9, -1.2, "slam")
wipe("w1", 2.74, "red")
# door to door
H.append(strip("hl", "SAY HELLO", X, 296, 128, "cream")); show("hl", 3.0, 5.44, -1.4); H.append(strip("ed", "AT EVERY DOOR", X + 8, 440, 104, "mustard")); show("ed", 3.62, 5.48, .8)
H.append(strip("om", "1 MINUTE EACH", X + 14, 566, 84, "ink", CREAM)); show("om", 4.2, 5.52, -.8)
flip("run", [6, 14, 24, 33, 43, 52, 61, 70, 78, 86, 92, 98, 104, 107, 110], 5.5, 6.0, X, 292, 168, 7.2, tail=" DOORS", pad=(34, 12, 26)); H.append(strip("ho", "= 1 H 50 MIN", X + 8, 528, 128, "cream")); show("ho", 6.02, 7.22, .9, "slam")
wipe("w2", 7.1, "mustard")
# a thousand homes
H.append(strip("nt", "NOW TRY THAT", X, 296, 112, "cream")); show("nt", 7.4, 10.0, -1.4); H.append(strip("th", "IN A CONDO WITH", X + 8, 424, 84, "mustard")); show("th", 7.92, 10.04, .8); H.append(strip("k1", "1,000 HOMES", X + 4, 534, 152, "red", CREAM, pad=(32, 12, 24))); show("k1", 8.74, 10.08, -1.6, "slam")
H.append(strip("nn", "999 DOORS", X, 296, 112, "cream")); show("nn", 10.16, 12.56, -1.4); H.append(strip("hm", "= 16 H 39 MIN", X + 6, 430, 128, "red", CREAM, pad=(30, 12, 22))); show("hm", 10.5, 12.6, .8, "slam"); H.append(strip("mb", "MORE BISCUITS", X + 12, 590, 84, "mustard")); show("mb", 11.72, 12.64, -1)
# the name, and the count
H.append(strip("n1", "ONE ELEVEN", X, 292, 168, "cream", pad=(36, 12, 28))); show("n1", 13.5, 15.5, -1.6, "slam"); H.append(strip("n2", "MENERUNG, BANGSAR", X + 8, 508, 84, "mustard")); show("n2", 14.14, 15.54, .9)
H.append(strip("tw", "1 TOWER", X, 296, 112, "cream")); show("tw", 15.62, 18.24, -1.4); flip("cnt", [round(111 * n / 24) for n in range(25)], 15.94, 17.72, X, 430, 196, 18.28); H.append(strip("hs", "HOMES", X + 372, 508, 112, "mustard")); show("hs", 17.6, 18.32, 1.4, "slam")
# the pool, the line, the land
H.append(strip("ev", "EVERYONE", X, 296, 128, "cream")); show("ev", 18.8, 20.9, -1.4); H.append(strip("sh", "YOU SHARE THE POOL WITH", X + 8, 438, 76, "mustard")); show("sh", 19.3, 20.94, .8)
H.append(strip("mr", "MRT", X, 292, 168, "blue", CREAM, pad=(36, 12, 28))); show("mr", 21.26, 22.86, -1.6, "slam"); H.append(strip("nd", "RIGHT NEXT DOOR", X + 8, 508, 96, "cream")); show("nd", 21.86, 22.9, .8)
H.append(strip("ld", "AND THE LAND?", X, 296, 118, "cream")); show("ld", 22.98, 24.34, -1.4)
# who builds it: the developer's own picture, then what they built before
H.append('<div id="photo" class="ph" style="left:190px;top:606px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:270px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 24.42, 26.14, 1.6, "drop")
H.append(strip("by", "IT’S BY BRDB", X, 296, 140, "red", CREAM, pad=(32, 12, 24))); show("by", 24.84, 26.12, -1.4, "slam")
H.append(strip("tb", "THEY BUILT THIS", X, 296, 112, "cream")); show("tb", 26.22, 29.14, -1.4); H.append(strip("bk", "BACK IN 1990", X + 8, 428, 112, "mustard")); show("bk", 27.94, 29.18, .9, "slam")
# the ask
A0, A1 = 29.16, 32.5; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_teal.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .3, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .4, ease: "power2.in" }}, {A1}); tl.set("#cta", {{ opacity: 0 }}, {A1 + .42});')
H.append(strip("cta0", "COMMENT", X, 300, 100, "cream")); show("cta0", 29.42, 32.64, -1.4); H.append(strip("word", "“ELEVEN”", X + 4, 428, 200, "mustard", pad=(34, 12, 28))); show("word", 29.78, 32.66, -2, "slam")
H.append(strip("det", "FOR THE DETAILS", X + 12, 686, 84, "ink", CREAM)); show("det", 30.32, 32.68, 1)
H.append(f'<div id="ledge" data-layout-allow-overflow><i style="clip-path:{torn(9)};background-image:url(assets/img/p_red.webp)"></i></div>'); T.append(f'tl.set("#ledge", {{ y: 700, opacity: 0 }}, 0); tl.set("#ledge", {{ opacity: 1 }}, 29.36); tl.to("#ledge", {{ y: 0, duration: .34, ease: "power3.out" }}, 29.38); tl.to("#ledge", {{ x: -1420, duration: .42, ease: "power2.in" }}, {A1}); tl.set("#ledge", {{ opacity: 0 }}, {A1 + .44});')
pic("host", "me_plate", 20, 742, 620, 29.6, 32.72, 0, "y:800", "x:-1200", .36); T.append('tl.to("#host", { rotation: 3, duration: .24, ease: "steps(3)", yoyo: true, repeat: 9 }, 30.0);')
H.append('<div id="fol" class="card" data-layout-allow-overlap><span><img src="assets/img/logo.svg" alt="senanghomes"></span><b>FOLLOW</b></div>'); show("fol", 31.36, 32.74, -2.4, "slam")
# the last door, and round again
H.append(strip("an", "AND NO. 111?", X, 296, 128, "cream")); show("an", 33.06, 34.82, -1.4)
H.append(strip("ty", "THAT ONE’S YOURS", X, 296, 112, "red", CREAM)); show("ty", 34.86, 36.42, -1.4, "slam"); H.append(strip("go", "GO ON. OPEN IT.", X + 8, 430, 96, "mustard")); show("go", 35.8, 36.46, .8)
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"loop{n}", t, X + 6 * n, y, s, bg, ink, pad=(30, 12, 22))); show(f"loop{n}", round(36.62 + n * .16, 2), 99, q)
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; display: inline-block; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 700px; }} .ph img {{ position: relative; width: 700px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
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
    <div id="fine" data-layout-allow-overlap><p id="fa">Made-up neighbours, made-up block.<br>The sum: 1 minute at each of the other doors.</p><p id="fb">Paper model, simplified. Not to scale, not the<br>real layout. Under construction (Dec 2026).</p><p id="fc">Freehold land, commercial title under HDA.<br>Details may change. Ask us for the latest.</p></div>
    <div id="brand" data-layout-allow-overlap><img src="assets/img/logo.svg" alt="senanghomes" /></div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
    {(chr(10) + "    ").join(T)}
    for (const [i, a, b] of [["#fb", 13.3, 29.3], ["#fc", 29.3, 36.5]]) {{ tl.set(i, {{ opacity: a ? 0 : 1 }}, 0); tl.set(i, {{ opacity: 1 }}, a); tl.set(i, {{ opacity: 0 }}, b); }}
    tl.set("#fa", {{ opacity: 1 }}, 0); tl.set("#fa", {{ opacity: 0 }}, 13.3); tl.set("#fa", {{ opacity: 1 }}, 36.5); tl.set({{}}, {{}}, {FILM});
    window.__timelines = window.__timelines || {{}}; window.__timelines["heads"] = tl;
    }})();
  </script>
</template>
''')

GROUPS = {"vo01": (3, 4), "vo02": (5, 3, 3, 4), "vo03": (3, 3, 3), "vo04": (3, 3), "vo05": (5, 2, 2, 2), "vo06": (3, 2, 4), "vo07": (6, 3, 2), "vo08": (3, 2, 3, 3), "vo09": (2, 3, 3), "vo10": (4, 3, 2, 2)}   # words per caption, broken where the sentence breathes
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
    <title>Meet your neighbours. All 110 of them. One Eleven Menerung, Bangsar</title>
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
