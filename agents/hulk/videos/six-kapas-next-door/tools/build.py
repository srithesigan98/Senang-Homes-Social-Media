#!/usr/bin/env python3
"""Builds compositions/heads.html (torn paper headlines), captions.html and index.html from the voice timings."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; rnd = random.Random(11)
FILM = 38.1; INK, CREAM, RED = "#1D2023", "#FBF6EA", "#E4512B"
START = {"vo01": .10, "vo02": 2.10, "vo03": 7.75, "vo04": 10.75, "vo05": 14.05, "vo06": 16.55, "vo07": 19.95, "vo08": 23.5, "vo09": 28.9, "vo10": 33.1}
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

def cross(i, y, w, a, b, x=X - 10, r=-1.6):   # a red pencil line through a word
    H.append(f'<i id="{i}" class="cr0" style="left:{x}px;top:{y}px;width:{w}px"></i>'); T.append(f'tl.set("#{i}", {{ scaleX: 0, rotation: {r}, transformOrigin: "0% 50%" }}, 0); tl.to("#{i}", {{ scaleX: 1, duration: .16, ease: "power2.out" }}, {a}); tl.to("#{i}", {{ x: -1100, duration: .24, ease: "power2.in" }}, {round(b - .24, 2)}); tl.set("#{i}", {{ opacity: 0 }}, {b});')
def pic(i, src, x, y, w, a, b, r0=0, frm="y:900", to="y:900", d=.4, ex=""):   # a printed cut-out laid over the stage
    f, o = (dict([q.split(":")]) for q in (frm, to)); k, v = next(iter(f.items())); k2, v2 = next(iter(o.items()))
    H.append(f'<img id="{i}" class="pup" src="assets/img/{src}.webp" alt="" style="left:{x}px;top:{y}px;width:{w}px" data-layout-allow-overlap data-layout-allow-overflow>')
    T.append(f'tl.set("#{i}", {{ opacity: 0, rotation: {r0}, transformOrigin: "50% 90%" }}, 0); tl.set("#{i}", {{ opacity: 1 }}, {a}); tl.fromTo("#{i}", {{ {k}: {v} }}, {{ {k}: 0, duration: {d}, ease: "back.out(1.5)" }}, {a}); tl.to("#{i}", {{ {k2}: {v2}, duration: .28, ease: "power2.in" }}, {round(b - .28, 2)}); tl.set("#{i}", {{ opacity: 0 }}, {b});')

# the question
hk = (("WHAT IF NOBODY", 300, 116, "cream", INK, -1.4), ("LIVED NEXT DOOR?", 442, 118, "red", CREAM, .9))
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"hook{n}", t, X + 6 * n, y, s, bg, ink)); show(f"hook{n}", 0, 2.06 + n * .05, q)
# the list, crossed out one by one
for n, (t, a, c, w) in enumerate((("THE DRILL", 2.72, 3.2, 424), ("THE KARAOKE", 4.0, 4.7, 520), ("THE MIDNIGHT MOVER", 5.5, 6.92, 820))):
    y = 296 + 122 * n; H.append(strip(f"l{n}", t, X + 6 * n, y, 90, ("cream", "mustard", "cream")[n])); show(f"l{n}", a, round(7.6 + n * .05, 2), (-1.4, .9, -.8)[n]); cross(f"x{n}", y + 58, w, c, round(7.6 + n * .05, 2), X - 8 + 6 * n, (-2.2, .4, -1.4)[n])
# upstairs
H.append(strip("up", "THE ONE UPSTAIRS?", X, 296, 104, "cream")); show("up", 7.86, 10.62, -1.4)
H.append(strip("sorry", "SORRY.", X + 8, 424, 150, "red", CREAM, pad=(32, 12, 24))); show("sorry", 8.72, 10.68, 1.2, "slam")
# the corridor
H.append(strip("nb", "NOBODY NEEDS", X, 296, 104, "cream")); show("nb", 11.18, 12.68, -1.4); H.append(strip("co", "THE CORRIDOR", X + 8, 424, 118, "mustard")); show("co", 11.9, 12.72, .9)
H.append(strip("kp", "SO YOU KEEP IT", X, 300, 136, "red", CREAM, pad=(32, 12, 22))); show("kp", 12.82, 14.14, -1.6, "slam")
H.append(strip("ow", "YOUR OWN", X, 296, 104, "cream")); show("ow", 14.62, 16.42, -1.2); H.append(strip("lb", "LIFT LOBBY", X + 8, 424, 140, "mustard", pad=(30, 12, 22))); show("lb", 15.2, 16.46, .9, "slam")
# someone built it
H.append(strip("mu", "SOUNDS MADE UP?", X, 300, 118, "cream")); show("mu", 16.6, 17.42, -1.4)
H.append(strip("sb", "SOMEONE BUILT IT", X, 300, 122, "red", CREAM, pad=(30, 12, 20))); show("sb", 17.46, 18.46, -1.6, "slam")
H.append(strip("oh", "ON A HILL", X, 296, 112, "cream")); show("oh", 18.5, 19.86, -1.4); H.append(strip("ib", "IN BANGSAR", X + 8, 434, 140, "mustard", pad=(30, 12, 22))); show("ib", 19.02, 19.9, .9)
H.append(strip("tw", "2 TOWERS", X, 296, 104, "cream")); show("tw", 20.02, 23.42, -1.4); H.append(strip("hm", "19 HOMES", X + 456, 306, 104, "teal", CREAM)); show("hm", 20.92, 23.46, 1.1)
H.append(strip("ef", "1 ON EACH FLOOR", X + 6, 436, 124, "red", CREAM, pad=(30, 12, 20))); show("ef", 21.98, 23.5, -.8, "slam")
# the name, and what it means
H.append(strip("nm", "6 KAPAS", X, 292, 196, "cream", pad=(36, 12, 28))); show("nm", 24.06, 30.62, -1.6, "slam")
H.append(strip("kc", "KAPAS = COTTON", X + 10, 546, 84, "mustard")); show("kc", 25.2, 26.78, .9); T.append('tl.set("#kc", { clipPath: "inset(-20px 57% -20px -20px)" }, 0); tl.to("#kc", { clipPath: "inset(-20px -2% -20px -20px)", duration: .3, ease: "power2.out" }, 26.24);')
pic("cot", "cotton", -20, 640, 640, 25.08, 26.86, -5, "x:-800", "x:-900"); T.append('tl.to("#cot", { rotation: 3, duration: .55, ease: "sine.inOut", yoyo: true, repeat: 1 }, 25.5);')
H.append(f'<div id="ledge" data-layout-allow-overflow><i style="clip-path:{torn(9)};background-image:url(assets/img/p_teal.webp)"></i></div>'); T.append('tl.set("#ledge", { y: 700 }, 0); tl.to("#ledge", { y: 0, duration: .3, ease: "power3.out" }, 26.72); tl.to("#ledge", { y: 700, duration: .26, ease: "power2.in" }, 28.6); tl.set("#ledge", { opacity: 0 }, 28.9); tl.set("#ledge", { y: 700, opacity: 1 }, 33.0); tl.to("#ledge", { y: 0, duration: .34, ease: "power3.out" }, 33.3); tl.to("#ledge", { x: -1420, duration: .42, ease: "power2.in" }, 36.24);')
pic("plug", "me_plug", 196, 742, 700, 26.78, 28.16, 0, "y:760", "y:0", .3); pic("free", "me_free", 98, 742, 893, 28.14, 28.88, 0, "y:-26", "y:900", .2)
T.append('tl.to("#plug", { rotation: 4, duration: .12, ease: "steps(2)", yoyo: true, repeat: 3 }, 27.2);')   # Yes.
for n, (x0, dx, dy) in enumerate(((312, -200, -90), (584, 200, -90))):
    H.append(f'<img id="ear{n}" class="pup" src="assets/img/puff.webp" alt="" style="left:{x0}px;top:862px;width:196px" data-layout-allow-overlap>')
    T.append(f'tl.set("#ear{n}", {{ opacity: 0 }}, 0); tl.set("#ear{n}", {{ opacity: 1 }}, 26.78); tl.fromTo("#ear{n}", {{ y: 760 }}, {{ y: 0, duration: .3, ease: "back.out(1.5)" }}, 26.78); tl.to("#ear{n}", {{ scale: 1.16, duration: .1, yoyo: true, repeat: 3 }}, 27.42); tl.to("#ear{n}", {{ x: {dx}, y: {dy}, rotation: {60 if n else -60}, duration: .3, ease: "back.out(1.6)" }}, 28.12); tl.to("#ear{n}", {{ y: 900, duration: .28, ease: "power2.in" }}, 28.6); tl.set("#ear{n}", {{ opacity: 0 }}, 28.88);')
# the facts and the developer's picture
H.append(strip("fh", "FREEHOLD", X + 8, 548, 104, "mustard")); show("fh", 29.16, 30.66, .9)
H.append('<div id="photo" class="ph" style="left:92px;top:716px" data-layout-allow-overlap><i class="phs"></i><img src="assets/img/photo.webp" alt=""><i class="tp" style="left:180px;top:-20px;transform:rotate(-3deg)"></i><span class="cr">ARTIST’S IMPRESSION</span></div>'); show("photo", 29.3, 30.68, -2.2, "drop")
H.append(strip("fi", "FINISHED IN 2021", X + 40, 1176, 96, "red", CREAM, pad=(28, 10, 18))); show("fi", 29.78, 31.16, -1.4, "slam")
H.append(strip("wi", "WALK IN", X, 300, 112, "cream")); show("wi", 31.24, 33.24, -1.2); H.append(strip("li", "AND LISTEN", X + 8, 438, 112, "cream")); show("li", 31.76, 33.28, .8)
# the ask
rag = lambda w, h, j=26: "polygon(" + ",".join([f"{x}px {rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{w - rnd.uniform(0, j):.0f}px {y}px" for y in range(40, h, 52)] + [f"{w - x}px {h - rnd.uniform(0, j):.0f}px" for x in range(0, w + 1, 52)] + [f"{rnd.uniform(0, j):.0f}px {h - y}px" for y in range(40, h, 52)]) + ")"
A0, A1 = 33.02, 36.24; p = rag(1300, 2140)
H.append(f'<div id="cta" class="sheet" data-layout-allow-overflow><i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-12px,-8px)"></i><i class="ps" style="clip-path:{p};background:{CREAM}"></i><i class="ps" style="clip-path:{p};background-image:url(assets/img/p_red.webp);transform:scale(.988)"></i></div>')
T.append(f'tl.set("#cta", {{ opacity: 0 }}, 0); tl.set("#cta", {{ opacity: 1 }}, {A0}); tl.fromTo("#cta", {{ x: 1320, rotation: 3 }}, {{ x: 0, rotation: 0, duration: .42, ease: "power3.out" }}, {A0}); tl.to("#cta", {{ x: -1420, rotation: -3, duration: .42, ease: "power2.in" }}, {A1});')
H.append(strip("cta0", "COMMENT", X, 300, 100, "cream")); show("cta0", 33.3, 36.4, -1.4); H.append(strip("word", "“KAPAS”", X + 4, 428, 206, "mustard", pad=(34, 12, 28))); show("word", 33.56, 36.42, -2, "slam")
H.append(strip("det", "FOR THE DETAILS", X + 12, 690, 84, "ink", CREAM)); show("det", 34.06, 36.44, 1)
pic("host", "me_ear", 36, 818, 640, 33.62, 36.46, 0, "y:800", "x:-1200", .36); T.append('tl.to("#host", { rotation: 3, duration: .24, ease: "steps(3)", yoyo: true, repeat: 9 }, 34.0);')
H.append('<div id="fol" class="card" data-layout-allow-overlap><span><img src="assets/img/logo.svg" alt="senanghomes"></span><b>FOLLOW</b></div>'); show("fol", 35.12, 36.48, -2.4, "slam")
for n, (t, y, s, bg, ink, q) in enumerate(hk): H.append(strip(f"loop{n}", t, X + 6 * n, y, s, bg, ink)); show(f"loop{n}", round(36.98 + n * .5, 2), 99, q)
(R / "compositions/heads.html").write_text(f'''<template>
  <style>
    @font-face {{ font-family: Anton; src: url("assets/fonts/Anton.woff2"); }}
    @font-face {{ font-family: "Libre Franklin"; src: url("assets/fonts/LibreFranklin.woff2"); font-weight: 100 900; }}
    #root {{ position: absolute; inset: 0; overflow: hidden; pointer-events: none; }}
    .st {{ position: absolute; white-space: nowrap; }} .st i {{ position: absolute; inset: 0; }} .st b {{ position: relative; font-weight: 400; }}
    .st .sh {{ background: rgba(22,16,10,.36); transform: translate(7px, 11px); }} .st .rm {{ inset: -5px -4px; background: {CREAM}; }} .st .fc {{ background-size: 1300px 2140px; background-position: 30% 40%; }}
    .ph {{ position: absolute; width: 440px; }} .ph img {{ position: relative; width: 440px; display: block; }} .phs {{ position: absolute; inset: 0; background: rgba(22,16,10,.4); transform: translate(10px, 14px); }}
    .tp {{ position: absolute; width: 150px; height: 44px; background: rgba(240,222,170,.86); box-shadow: 0 3px 5px rgba(22,16,10,.25); }}
    .cr {{ position: absolute; right: 22px; bottom: 22px; background: {INK}; color: {CREAM}; font: 700 26px/1 "Libre Franklin"; letter-spacing: .03em; padding: 8px 11px; }}
    .sheet {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }} .ps {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .cr0 {{ position: absolute; z-index: 6; height: 20px; background: {RED}; box-shadow: 4px 6px 0 rgba(22,16,10,.3); clip-path: polygon(0 20%, 30% 0, 62% 14%, 100% 4%, 99% 84%, 60% 100%, 28% 82%, 1% 96%); }}
    .sheet {{ z-index: 2; }} .st, .ph {{ z-index: 5; }} #brand, #fine {{ z-index: 9; }}
    #ledge {{ position: absolute; z-index: 4; left: -60px; top: 1392px; width: 1200px; height: 660px; filter: drop-shadow(0 -8px 0 rgba(22,16,10,.28)); }} #ledge i {{ position: absolute; inset: 0; background-size: 1300px 2140px; }}
    .card {{ position: absolute; z-index: 6; left: 566px; top: 1010px; width: 400px; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.36)); padding: 26px 20px 22px; text-align: center; }} .card span {{ position: relative; display: block; }} .card img {{ width: 330px; display: block; margin: 0 auto; }} .card::before {{ content: ""; position: absolute; inset: 0; background: {CREAM}; }} .card b {{ position: relative; display: inline-block; margin-top: 18px; background: {INK}; color: {CREAM}; font: 400 54px/1 Anton; padding: 12px 30px 16px; }}
    .pup {{ position: absolute; z-index: 3; filter: drop-shadow(8px 12px 0 rgba(22,16,10,.3)); }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; background: {CREAM}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); display: flex; align-items: center; justify-content: center; }} #brand img {{ height: 48px; display: block; }}
    #fine {{ position: absolute; left: {X}px; top: 198px; width: 566px; height: 66px; padding: 2px 14px; font: 600 25px/31px "Libre Franklin"; color: {CREAM}; background: {INK}; box-shadow: 4px 6px 0 rgba(22,16,10,.32); }}
  </style>
  <div id="root" data-composition-id="heads" data-width="1080" data-height="1920">
    {(chr(10) + "    ").join(H)}
    <div id="fine" data-layout-allow-overlap>Paper model, simplified, not to scale.<br>One home per floor. Not a promise of silence.</div>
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

GROUPS = {"vo01": (3, 3), "vo02": (3, 3, 5, 4, 2, 2), "vo03": (3, 1, 4), "vo04": (3, 3, 4), "vo05": (4, 4), "vo06": (3, 3, 5), "vo07": (2, 2, 5), "vo08": (4, 3, 2, 1, 5), "vo09": (2, 3, 5, 2), "vo10": (2, 3, 3, 2, 2)}   # words per caption, broken where the sentence breathes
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.42"></audio>'] if (R / "assets/bgm/track.mp3").exists() else []
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="1"></audio>' for v, t in START.items()]
aud += [f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{min(dur(f"assets/sfx/{f}"), round(FILM - t, 2))}" data-track-index="{11 + i % 5}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>What if nobody lived next door? 6 Kapas, Bangsar</title>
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
