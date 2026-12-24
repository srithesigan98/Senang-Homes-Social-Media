#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 35.95
START = {"vo01": .10, "vo02": 3.05, "vo03": 5.95, "vo04": 9.75, "vo05": 13.10, "vo06": 16.90, "vo07": 20.00, "vo08": 24.75, "vo09": 27.15, "vo10": 32.70}
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "CaveatBrush", "LibreFranklin"))
dur = lambda f: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", R / f], capture_output=True, text=True).stdout), 3)
rnd = random.Random(47)

# paper parts ----------------------------------------------------------------------------------
def torn(j=7, step=5.5, sides=3):
    """clip-path for a hand-torn strip: ragged along the top and bottom, nearly straight at the sides"""
    xs = [0]
    while xs[-1] < 100 - step: xs.append(xs[-1] + rnd.uniform(.55, 1.35) * step)
    top = [f"{x:.1f}% {rnd.uniform(0, j):.1f}px" for x in xs] + [f"calc(100% - {rnd.uniform(0, sides):.1f}px) {rnd.uniform(0, j):.1f}px"]
    side = [f"calc(100% - {rnd.uniform(0, sides):.1f}px) {p}%" for p in (30, 62)]
    bot = [f"{100 - x:.1f}% calc(100% - {rnd.uniform(0, j):.1f}px)" for x in xs] + [f"{rnd.uniform(0, sides):.1f}px calc(100% - {rnd.uniform(0, j):.1f}px)"]
    return "polygon(" + ", ".join(top + side + bot + [f"{rnd.uniform(0, sides):.1f}px {p}%" for p in (60, 28)]) + ")"

def strip(i, text, x, y, size, bg="cream", ink=INK, font="Anton", pad=(26, 10, 26, 16), w=None, align="left", ls=0, cls=""):
    """a torn paper label. bg is one of assets/img/p_*.webp. x is the left edge, or the centre when align is 'center'"""
    p = torn()
    st = f"left:{x}px;top:{y}px;font:{size}px/1 {font};color:{ink};padding:{pad[0]*0+pad[1]}px {pad[0]}px {pad[3]}px;letter-spacing:{ls}px;" + (f"width:{w}px;" if w else "") + ("margin-left:-600px;" if False else "")
    inner = f'<i class="sh" style="clip-path:{p}"></i><i class="rm" style="clip-path:{torn(6)}"></i><i class="fc" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp)"></i><b id="{i}-t">{text}</b>'
    if align == "center": return f'<div class="ctr" style="left:{x}px;top:{y}px"><div id="{i}" class="st {cls}" style="position:relative;{st.split("px;", 2)[2]}">{inner}</div></div>'
    return f'<div id="{i}" class="st {cls}" style="{st}">{inner}</div>'

img = lambda i, src, x, y, w, ex="": f'<img id="{i}" class="i" src="assets/img/{src}.webp" alt="" style="left:{x}px;top:{y}px;width:{w}px;{ex}" />'
def cut(i, x, y, w, h, pts, bg, ex="", shadow=True):
    """a piece of coloured paper cut to a polygon given in px"""
    p = "polygon(" + ", ".join(f"{a:.0f}px {b:.0f}px" for a, b in pts) + ")"
    return f'<div id="{i}" class="ct" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{ex}">' + (f'<i style="clip-path:{p};background:rgba(22,16,10,.3);transform:translate(8px,12px)"></i>' if shadow else "") + f'<i style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp)"></i></div>'
def rag(w, step=46, j=11): return [(min(x, w), rnd.uniform(0, j)) for x in range(0, w + step, step)]
def cloud(i, x, y, w, bg="cream"):
    import math
    pts = []
    for cx, cy, r in ((.18, .70, .17), (.40, .42, .26), (.66, .50, .22), (.85, .72, .15)):
        pts += [((cx + r * math.cos(a)) * w, (cy + r * math.sin(a) * 1.25) * w * .5) for a in [math.pi + k * math.pi / 5 for k in range(6)]]
    return cut(i, x, y, w, int(w * .5), pts + [(w * .98, w * .46), (w * .03, w * .45)], bg)
tape = lambda x, y, r, w=130: f'<i class="tp" style="left:{x}px;top:{y}px;width:{w}px;transform:rotate({r}deg)"></i>'
ink = lambda i, d, c=RED, sw=12, ex="": f'<path id="{i}" d="{d}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {ex}/>'
svg = lambda i, body, ex="": f'<svg id="{i}" class="ov" viewBox="0 0 1080 1920" {ex}>{body}</svg>'
note = lambda i, t, x, y, s, c=INK, ex="": f'<div id="{i}" class="nt" style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</div>'


def sheet(i, bg):
    """a scene's background: a sheet of craft paper with a torn edge on every side, so it can slide in over the last one"""
    pts = [(x, rnd.uniform(0, 26)) for x in range(0, 1301, 52)] + [(1300 - rnd.uniform(0, 26), y) for y in range(40, 2140, 52)] + [(1300 - x, 2140 - rnd.uniform(0, 26)) for x in range(0, 1301, 52)] + [(rnd.uniform(0, 26), 2140 - y) for y in range(40, 2140, 52)]
    p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in pts) + ")"
    return f'<i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-10px,-10px)"></i><i class="ps" style="clip-path:{p};background:#fbf4e4"></i><i id="{i}" class="ps" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);transform:scale(.988)"></i>'
ground = lambda i, bg, y=1700: cut(i, -80, y, 1260, 420, rag(1260) + [(1260, 420), (0, 420)], bg)
def scene(i, bg, body): return f'<div id="{i}" class="sc"><div id="{i}-in" class="sc" style="overflow:visible">{sheet(i + "-bg", bg)}{body}</div></div>'

# small parts ---------------------------------------------------------------------------------------------------------------------
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
gp = lambda i, x, y, w, h, body, ex="": f'<div id="{i}" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{ex}">{body}</div>'
box = lambda w, h: [(0, 0), (w, 0), (w, h), (0, h)]
def eye(i, cx, cy, d):
    """a paper eye. tools/motion.js moves the pupil (-pu) and the lid (-lid)"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px"><i id="{i}-pu" style="left:{d * .24:.1f}px;top:{d * .24:.1f}px;width:{d * .40:.1f}px;height:{d * .40:.1f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def horse(p, x, y, w, silk="r"):
    """Muybridge's galloping horse: ten photos of one stride, one shown at a time by gallop() in tools/motion.js, with a paper eye on top"""
    h = w * 694 / 900
    return gp(p, x, y, w, h, "".join(f'<img id="{p}{n}" class="i" src="assets/img/h{silk}{n}.webp" alt="" style="left:0;top:0;width:{w}px" />' for n in range(10)) + eye(p + "e", w * .80, h * .25, max(18, round(w * .062))), "transform-origin:50% 96%;")
def towers(p, x, y, w, face=True):
    """the Twin Towers: an eye on each, and the skybridge for a mouth"""
    h = w * 1379 / 827
    return gp(p, x, y, w, h, img(p + "-i", "tw", 0, 0, w) + (eye(p + "a", w * .285, h * .43, round(w * .155)) + eye(p + "b", w * .70, h * .43, round(w * .155)) if face else ""), "transform-origin:50% 100%;")
def rail(i, y, gap=240, h=170, c="cream", bar=22):
    """a racecourse rail: the bar stands still, the posts run past"""
    n = 1080 // gap + 3
    return gp(i, 0, y, 1080, h, gp(i + "p", 0, 0, 1080, h, "".join(cut(f"{i}p{k}", k * gap - 40, 8, 20, h, box(20, h), c) for k in range(n))) + cut(i + "b", -40, 0, 1180, bar, box(1180, bar), c))
def pawn(i, x, y, w, bg):
    """one of the crowd: a head and two shoulders"""
    r = w * .27; h = w * 1.25
    return cut(i, x, y, round(w), round(h), [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(6)] + [(w * .68, r * 1.95), (w * .95, r * 2.5), (w, h), (0, h), (w * .05, r * 2.5), (w * .32, r * 1.95)] + [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(9, 14)], bg)
def block(i, x, y, w, h, n, roof):
    """a condo: a printed facade cut out with a white scissor edge"""
    e = [(0, roof), (w * .3, roof), (w * .3, 0), (w * .7, 0), (w * .7, roof), (w, roof), (w, h), (0, h)]; p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in e) + ")"
    return gp(i, x, y, w, h, f'<i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(9px,10px)"></i><i class="fu" style="clip-path:{p};background:#fbf6ea"></i><i class="fu" style="inset:9px 9px 0 9px;clip-path:polygon(' + ",".join(f"{max(0, min(a, w) - (9 if a else 0) - (9 if a == w else 0)):.0f}px {b:.0f}px" for a, b in e) + f');background-image:url(assets/img/bld{n}.webp);background-size:340px 680px"></i>', "transform-origin:50% 100%;")
def tree(i, n, x, y, w): return gp(i, x, y, w, w * {0: 827 / 464, 1: 836 / 412, 2: 871 / 458}[n], img(i + "-i", f"tree{n}", 0, 0, w), "transform-origin:50% 96%;")
ell = lambda rx, ry, n=44, j=0: [(rx + (rx + rnd.uniform(-j, j)) * math.cos(k / n * 6.2832), ry + (ry + rnd.uniform(-j, j)) * math.sin(k / n * 6.2832)) for k in range(n)]
clods = lambda p, x, y, n, bg: "".join(cut(f"{p}{k}", x, y, 40 + k % 3 * 14, 36 + k % 2 * 12, [(0, 8), (22, 0), (46, 14), (34, 40), (6, 34)], bg, shadow=False) for k in range(n))
def track(p, y):
    """grass, a sand track, a rail behind the horses"""
    return cut(p + "g", -80, y - 150, 1260, 1100, rag(1260) + [(1260, 1100), (0, 1100)], "leaf") + rail(p + "r", y - 210) + cut(p + "t", -80, y, 1260, 330, rag(1260, 46, 9) + [(1260, 330 - rnd.uniform(0, 9)), (900, 326), (600, 330), (300, 324), (0, 330)], "kraft")

# 1. hook: the Twin Towers are printed on a sheet of paper. Someone lifts the corner, and there is a racetrack under it ------------------------------
s1 = scene("s1", "sky", f"""{cloud("ck1", 40, 600, 300)}{cloud("ck2", 800, 700, 260)}{track("k1", 1400)}{horse("b1", 500, 1150, 520, "b")}{horse("a1", 10, 1190, 800)}{rail("f1", 1790, 300, 200, "cream", 30)}{gp("gr1", 0, 1290, 1080, 700, cut("gr1c", -80, 0, 1260, 700, rag(1260) + [(1260, 700), (0, 700)], "forest") + tree("t10", 0, -30, 60, 260) + tree("t11", 2, 210, 190, 230) + tree("t12", 1, 620, 170, 240) + tree("t13", 0, 850, 60, 270))}
{gp("ld1", 0, 0, 1080, 1920, cut("sl1b", 262, 1290, 546, 96, [(0, 0), (546, 0), (520, 52), (450, 70), (380, 92), (300, 78), (210, 96), (120, 74), (40, 58)], "kraft") + cut("sl1", 250, 1262, 570, 58, rag(570, 46, 8) + [(566, 44), (430, 56), (300, 46), (160, 58), (6, 42)], "forest") + towers("t1", 355, 688, 360) + gp("hd1", 758, 949, 640, 640, gp("hd1-in", 0, 0, 640, 640, img("hd1i", "h_pinch", 60, 0, 381, "transform:rotate(82deg);"))), "transform-origin:535px 1290px;")}
{strip("h1a", "THERE’S A RACETRACK", 104, 272, 104, "cream", pad=(28, 8, 28, 18))}{strip("h1b", "UNDER THE", 104, 424, 94, "ink", CREAM, pad=(24, 8, 24, 14))}{strip("h1b2", "TWIN TOWERS", 516, 420, 94, "red", CREAM, pad=(24, 8, 24, 14))}
{strip("h1c", "IF YOU EVER", 104, 270, 128, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h1d", "HEAR HOOVES…", 104, 430, 140, "cream", pad=(30, 8, 30, 20))}""")

# 2. 1896 ----------------------------------------------------------------------------------------------------------------------------------------------------------
CR = [(x0 + n * 92, y, 84, ("teal", "cream", "red", "blue", "kraft", "mustard", "forest")[(n * 3 + r * 2) % 7]) for r, (y, x0) in enumerate(((700, 40), (790, -4), (884, 40))) for n in range(12)]
s2 = scene("s2", "sky", f"""{gp("gs2", 0, 560, 1080, 560, cut("gsb", 30, 110, 1020, 450, box(1020, 450), "cream") + "".join(cut(f"gsl{n}", 60 + n * 316, 60, 26, 500, box(26, 500), "ink") for n in range(4)))}
{"".join(pawn(f"pw{n}", x, y, w, c) for n, (x, y, w, c) in enumerate(CR))}{"".join(cut(f"gt{r}", 30, 792 + r * 93, 1020, 16, box(1020, 16), "kraft", shadow=False) for r in range(3))}
{cut("rf2", -20, 556, 1120, 130, [(60, 0), (1060, 0), (1120, 96)] + [(1120 - k * 40, 130 if k % 2 else 96) for k in range(1, 28)] + [(0, 96)], "red")}
{track("k2", 1330)}{horse("m2", 520, 985, 480, "m")}{horse("b2", 40, 1000, 520, "b")}{horse("a2", 200, 1130, 760)}{rail("f2", 1730, 300, 240, "cream", 30)}
{strip("h2a", "1896", 104, 262, 210, "ink", CREAM, pad=(36, 10, 36, 30))}{strip("h2b", "HORSES RACED HERE", 104, 262, 118, "cream", pad=(30, 8, 30, 20))}""")

# 3. a hundred acres from above, and the city that grew round it -----------------------------------------------------------------------------------------------------------
OX, OY, RX, RY = 540, 1220, 482, 372
BL = [(-60, 1210, 190, 0, 60, 470), (950, 1150, 190, 1, 90, 520), (-40, 1560, 230, 2, 50, 420), (890, 1530, 240, 4, 100, 460), (170, 1640, 220, 5, 70, 330), (660, 1650, 230, 0, 60, 330), (410, 1690, 230, 2, 80, 300), (-50, 890, 170, 4, 50, 330), (960, 860, 170, 5, 60, 330)]
s3 = scene("s3", "leaf", f"""{tree("t30", 0, 14, 760, 130)}{tree("t31", 1, 920, 770, 120)}{tree("t32", 2, 20, 1500, 140)}{tree("t33", 0, 930, 1490, 140)}{tree("t34", 1, 230, 1610, 130)}{tree("t35", 2, 420, 1660, 140)}{tree("t36", 0, 600, 1640, 130)}{tree("t37", 1, 770, 1620, 130)}
{cut("ov3", OX - RX, OY - RY, 2 * RX, 2 * RY, ell(RX, RY, j=5), "kraft")}{cut("ol3", OX - RX + 104, OY - RY + 104, 2 * RX - 208, 2 * RY - 208, ell(RX - 104, RY - 104, j=4), "cream", shadow=False)}{cut("oi3", OX - RX + 120, OY - RY + 120, 2 * RX - 240, 2 * RY - 240, ell(RX - 120, RY - 120, j=4), "leaf", shadow=False)}
{cut("rd3", -60, 632, 1200, 104, [(0, 8), (600, 0), (1200, 6), (1200, 98), (600, 104), (0, 96)], "ink")}{"".join(cut(f"rl3{n}", -20 + n * 124, 680, 70, 10, box(70, 10), "cream", shadow=False) for n in range(10))}{strip("rn3", "JALAN AMPANG", 596, 640, 66, "blue", CREAM, pad=(22, 6, 22, 12))}
{gp("ac3", 290, 970, 500, 180, PP("0", 0, 0, 150, CREAM, "width:280px;text-align:right", "ac3n") + PP("ACRES", 300, 62, 76, CREAM))}
{"".join(horse(f"c3{n}", 0, 0, 190, "rbm"[n]) for n in range(3))}{"".join(block(f"b3{n}", x, y, w, h, b, r) for n, (x, y, w, b, r, h) in enumerate(BL))}
{strip("h3a", "ALL OF THIS WAS GRASS", 104, 270, 104, "cream", pad=(28, 8, 28, 18))}{strip("h3b", "THEN CAME", 104, 270, 104, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h3c", "THE CITY", 104, 398, 150, "red", CREAM, pad=(32, 8, 32, 22))}""")

# 4. the last race --------------------------------------------------------------------------------------------------------------------------------------------------------------
s4 = scene("s4", "mustard", f"""{track("k4", 1040)}{cut("fp4a", 726, 470, 34, 740, box(34, 740), "ink")}{gp("bn4", 420, 500, 640, 150, cut("bn4p", 0, 0, 640, 140, [(0, 0), (636, 5), (640, 136), (4, 140)], "red") + PP("LAST RACE", 0, 16, 108, CREAM, "width:640px;text-align:center"), "transform-origin:50% 0%;")}
{horse("a4", 60, 670, 700)}{gp("rb4", 742, 900, 380, 60, cut("rb4a", 0, 0, 200, 34, box(200, 34), "red"), "transform-origin:0 50%;")}{gp("rc4", 542, 900, 200, 60, cut("rc4a", 0, 0, 200, 34, box(200, 34), "red"), "transform-origin:100% 50%;")}
{cut("gf4", -80, 1310, 1260, 700, rag(1260) + [(1260, 700), (0, 700)], "forest")}{rail("f4", 1290, 300, 300, "cream", 30)}{"".join(cut(f"cf4{n}", 742, 900, 26 + n % 3 * 8, 34, box(26 + n % 3 * 8, 34), ("red", "cream", "teal", "blue")[n % 4], shadow=False) for n in range(16))}
{"".join(pawn(f"pf4{n}", x, y, w, ("teal", "cream", "red", "blue", "kraft", "sky", "leaf")[(n * 3 + r * 2) % 7]) for r, (y, x0, w) in enumerate(((1440, -40, 170), (1560, -120, 210), (1710, -60, 250))) for n, x in [(r * 10 + k, x0 + k * w * 1.02) for k in range(int(1240 // w) + 1)])}
{strip("h4a", "AUGUST", 104, 270, 160, "cream", pad=(32, 8, 32, 22))}{strip("h4b", "1992", 610, 270, 160, "ink", CREAM, pad=(32, 8, 32, 22))}""")

# 5. moving day --------------------------------------------------------------------------------------------------------------------------------------------------------------------
s5 = scene("s5", "teal", f"""{cloud("ck51", 60, 520, 280)}{cut("g5", -80, 1070, 1260, 950, rag(1260) + [(1260, 950), (0, 950)], "leaf")}{cut("rd5", -80, 1100, 1260, 210, rag(1260, 60, 6) + [(1260, 206), (0, 210)], "kraft")}
{gp("sg5", 590, 484, 450, 660, cut("sg5s", 204, 160, 34, 490, box(34, 490), "ink") + cut("sg5p", 0, 0, 450, 200, [(0, 6), (366, 0), (450, 99), (366, 200), (2, 194)], "blue") + PP("SUNGAI BESI", 22, 58, 82, CREAM), "transform-origin:50% 100%;")}
{horse("m5", -60, 830, 400, "m")}{horse("b5", 170, 800, 440, "b")}{gp("mv5", 340, 690, 600, 463, horse("a5", 0, 0, 600) + gp("cs5", 100, 78, 172, 155, img("cs5i", "brief", 0, 0, 172), "transform-origin:50% 100%;"))}
{tree("t50", 0, -20, 1290, 330)}{tree("t51", 2, 250, 1400, 280)}{tree("t52", 1, 520, 1330, 320)}{tree("t53", 0, 800, 1290, 340)}
{strip("h5a", "MOVING DAY", 104, 270, 160, "cream", pad=(34, 8, 34, 24))}""")

# 6. the digging, and what came up ---------------------------------------------------------------------------------------------------------------------------------------------------
s6 = scene("s6", "sky", f"""{rail("r6", 1290, 240, 170)}{cut("g6", -80, 1420, 1260, 600, rag(1260) + [(1260, 600), (0, 600)], "leaf")}{cut("so6", -80, 1492, 1260, 500, rag(1260) + [(1260, 500), (0, 500)], "kraft")}
{cut("ho6", 236, 1400, 620, 150, ell(310, 75, 26, 7), "ink", shadow=False)}{towers("t6", 214, 460, 640)}{gp("cv6", 0, 1474, 1080, 460, cut("cv6a", 190, 0, 712, 460, [(60, 14), (140, 40), (260, 58), (420, 58), (560, 38), (650, 12), (712, 0), (712, 460), (0, 460), (0, 0)], "kraft", shadow=False))}
{clods("cl6", 520, 1420, 12, "kraft")}{gp("sp6", 430, 900, 200, 670, img("sp6i", "spade", 0, 0, 200), "transform-origin:50% 100%;")}
{strip("h6a", "MARCH", 104, 270, 180, "cream", pad=(32, 8, 32, 24))}{strip("h6b", "1993", 636, 270, 180, "ink", CREAM, pad=(32, 8, 32, 24))}{strip("h6c", "WORLD’S TALLEST", 104, 270, 128, "red", CREAM, pad=(30, 8, 30, 20))}""")

# 7. the horses left, the address stayed ---------------------------------------------------------------------------------------------------------------------------------------------------
s7 = scene("s7", "mustard", f"""{towers("t7", 664, 660, 390)}{cut("g7", -80, 1300, 1260, 700, rag(1260) + [(1260, 700), (0, 700)], "ink")}{"".join(cut(f"ln7{n}", -60 + n * 250, 1600, 150, 22, box(150, 22), "cream", shadow=False) for n in range(5))}
{gp("sg7", 60, 780, 580, 940, cut("sg7a", 96, 200, 32, 780, box(32, 780), "cream") + cut("sg7b", 452, 200, 32, 780, box(32, 780), "cream") + cut("sg7p", 0, 0, 580, 240, box(580, 240), "blue") + f'<i class="fu" style="inset:14px 14px 714px 14px;border:8px solid {CREAM}"></i>' + PP("JALAN AMPANG", 0, 74, 90, CREAM, "width:580px;text-align:center"), "transform-origin:50% 100%;")}
{horse("b7", 300, 1330, 460, "b")}{horse("a7", 120, 1250, 760)}{"".join(cloud(f"du7{n}", 60 + n * 190, 1540 + n % 2 * 70, 300 + n % 2 * 90, "kraft") for n in range(4))}
{strip("h7a", "THE HORSES", 104, 270, 118, "cream", pad=(28, 8, 28, 18))}{strip("h7b", "LEFT.", 104, 408, 156, "red", CREAM, pad=(28, 8, 28, 18))}{strip("h7c", "THE ADDRESS", 104, 270, 118, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h7d", "STAYED.", 104, 408, 156, "red", CREAM, pad=(28, 8, 28, 18))}""")

# 8. the race card: nine runners, names taped over (owner's rule: no project names on screen) ---------------------------------------------------------
BAR = [560, 430, 610, 520, 470, 590, 450, 640, 380]
ROW = [650 + n * 98 for n in range(5)] + [1278 + n * 98 for n in range(4)]
s8 = scene("s8", "forest", f"""{gp("cd8", 70, 440, 940, 1290, cut("cd8p", 0, 0, 940, 1290, [(0, 6), (470, 0), (936, 5), (940, 1282), (470, 1290), (3, 1284)], "cream") + PP("RACE CARD", 0, 26, 112, "#bf3413", "width:940px;text-align:center") + PP("KLCC / CITY CENTRE", 0, 148, 44, INK, "width:940px;text-align:center;letter-spacing:2px"), "transform-origin:50% 0%;")}
{"".join(gp(f"rw{n}", 120, y, 840, 90, cut(f"rw{n}c", 0, 0, 92, 84, [(2, 0), (90, 3), (88, 84), (0, 80)], ("red", "blue", "mustard")[n % 3]) + PP(str(n + 1), 0, 8, 66, CREAM if n % 3 < 2 else INK, "width:90px;text-align:center") + cut(f"rw{n}b", 124, 10, BAR[n], 64, [(0, 5), (BAR[n], 0), (BAR[n] - 6, 60), (5, 64)], "ink", shadow=False)) for n, y in enumerate(ROW))}
{horse("a8", 560, 1240, 400)}{strip("h8a", "TODAY’S RUNNERS", 104, 270, 124, "mustard", pad=(30, 8, 30, 20))}""")

# 9. comment ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
s9 = scene("s9", "red", f"""{ground("g9", "ink", 1700)}{cut("bu9", 74, 510, 930, 610, [(10, 8), (450, 0), (920, 10), (930, 470), (330, 474), (200, 600), (216, 476), (0, 470)], "cream")}
{"".join(gp(f"lt9{k}", 116 + k * 172, 590, 164, 210, cut(f"lt9{k}c", 0, 0, 158, 204, [(4, 0), (154, 5), (158, 200), (0, 204)], ("red", "blue", "mustard", "teal", "red")[k]) + PP(c, 0, 14, 172, INK if k == 2 else CREAM, "width:158px;text-align:center"), "transform-origin:50% 50%;") for k, c in enumerate("HORSE"))}
{note("c9n", "for the nine names", 176, 850, 82, INK)}{strip("c9a", "COMMENT", 104, 270, 160, "ink", CREAM, pad=(30, 8, 30, 22))}
{gp("pk9", -250, 1270, 860, 663, horse("a9", 0, 0, 860), "")}{gp("hn9", 680, 1290, 300, 1300, cut("hn9c", 10, 560, 280, 900, box(280, 900), "teal") + img("hn9h", "h_point", 0, 0, 300))}""")

order = [s2, s3, s4, s5, s6, s7, s8, s9, s1]  # later scenes slide in over earlier ones; the hook comes back last
grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f"""<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #b9d8d3; }}
    .sc, .ov {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }} .sc {{ overflow: hidden; }} .ov {{ overflow: visible; }}
    .gp, .i, .st, .ct, .nt, .tx, .ctr, .ln, .lit, .tw, .fl, .pr {{ position: absolute; display: block; }}
    .bg {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; }}
    .gn {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; opacity: 0; }}
    .ctr {{ display: flex; justify-content: center; width: 0; }}
    .st {{ white-space: nowrap; }} .st b, .tx {{ position: relative; font-weight: 400; }} .tx {{ position: absolute; color: {INK}; }}
    .st i {{ position: absolute; inset: 0; background-size: 1300px 2140px; }} .st .sh {{ background: rgba(22,16,10,.34); transform: translate(8px, 12px); }} .st .rm {{ inset: -5px; background: #fffaf0; }}
    .ct i {{ position: absolute; inset: 0; }} .nt {{ font-family: CaveatBrush; line-height: .92; white-space: nowrap; }}
    .lit {{ border-radius: 50%; mix-blend-mode: multiply; opacity: 0; }} .ln {{ height: 9px; background: #8d8676; }}
    .tw {{ left: 0; top: -1800px; width: 1920px; height: 1800px; }} .tw img {{ position: absolute; left: 0; top: 0; width: 1920px; }}
    .fl {{ left: 0; width: 222px; height: 22px; opacity: 0; mix-blend-mode: multiply; }} .pr {{ width: 246px; height: 26px; border-radius: 13px; background: {INK}; }}
    .tp {{ position: absolute; height: 46px; background: rgba(250,238,196,.72); box-shadow: 2px 4px 5px rgba(22,16,10,.22); }}
    .ps {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; background-size: 1300px 2140px; }} .ov2 {{ position: absolute; left: 0; top: 0; overflow: visible; }}
    .pp {{ position: absolute; font-family: Anton; color: {INK}; white-space: nowrap; line-height: 1; }} .rl {{ position: absolute; height: 7px; background: #b9b2a0; }} .bx {{ position: absolute; width: 92px; height: 92px; border: 9px solid {INK}; }}
    .fu {{ position: absolute; inset: 0; }} .mo {{ position: absolute; background: #121416; }}
    .ey {{ border-radius: 50%; background: {CREAM}; border: 7px solid {INK}; overflow: hidden; }} .ey i {{ position: absolute; border-radius: 50%; background: {INK}; }} .ey u {{ position: absolute; left: -10px; right: -10px; top: -7px; background: #b9b2a0; border-bottom: 7px solid {INK}; }}
  </style>
  <div id="root" data-composition-id="film" data-width="1080" data-height="1920">
{chr(10).join(order)}
{grain}
  </div>
  <script>
    (() => {{
    const FILM = {FILM};
{(R / "tools/motion.js").read_text()}
    window.__timelines = window.__timelines || {{}}; window.__timelines["film"] = tl;
    }})();
  </script>
</template>
""")

# captions -----------------------------------------------------------------------------------------------
BREAKS = {"vo01": [-8], "vo02": [-5], "vo03": [5, 4], "vo04": [6, 4, 2], "vo05": [-4, 5], "vo06": [4, 5], "vo07": [3, 3, 3, -6], "vo08": [-6], "vo09": [4, 3, -2, 3, 4], "vo10": [-6, 4, 1]}
groups = []
for vid, cuts in BREAKS.items():
    words, n = json.loads((R / f"assets/vo/{vid}.words.json").read_text()), 0
    assert sum(map(abs, cuts)) == len(words), (vid, len(words))
    for c in cuts:
        if c > 0: groups.append([(w["text"], round(START[vid] + w["start"], 2), round(START[vid] + w["end"], 2)) for w in words[n:n + c]])
        n += abs(c)
B, J = [], []
for i, g in enumerate(groups):
    a = max(g[0][1] - .04, 0); b = g[-1][2] + .14
    if i + 1 < len(groups): b = min(b, groups[i + 1][0][1] - .04)
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b" id="cb{i}"><i class="s" style="clip-path:{torn(5, 8)}"></i><i class="p" style="clip-path:{torn(5, 8)}"></i>' + " ".join(f'<span class="t" id="cw{i}-{n}">{html.escape(w[0])}</span>' for n, w in enumerate(g)) + "</span></div>")
    J.append(f'    tl.set("#cb{i}", {{ rotation: {(-.8, .7, -.4, .9)[i % 4]} }}, 0);')
    J += [f'    tl.set("#cw{i}-{n}", {{ color: "#f7c04a" }}, {w[1]:.2f}); tl.set("#cw{i}-{n}", {{ color: "{CREAM}" }}, {w[2]:.2f});' for n, w in enumerate(g)]
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 60px; width: 800px; top: 1158px; height: 96px; text-align: center; }}
    .b {{ position: relative; display: inline-block; color: {CREAM}; font: 700 50px/1.1 LibreFranklin; letter-spacing: -.5px; padding: 17px 32px 19px; white-space: nowrap; }}
    .b i {{ position: absolute; inset: 0; z-index: 0; }} .s {{ background: rgba(22,16,10,.35); transform: translate(6px, 9px); }} .p {{ background: {INK}; }} .t {{ position: relative; z-index: 1; }}
    .il {{ position: absolute; left: 56px; top: 150px; height: 88px; background: {CREAM}; color: {INK}; font: 700 28px/1.22 LibreFranklin; letter-spacing: -.4px; padding: 9px 16px; white-space: nowrap; box-shadow: 6px 9px 0 rgba(22,16,10,.28); }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(B)}
    <div id="ill" class="clip il" data-start="0" data-duration="2.87" data-track-index="1">The Selangor Turf Club raced here<br>from 1896 to 1992.</div>
    <div id="ill1" class="clip il" data-start="3.1" data-duration="2.62" data-track-index="1">The horse: real photos of a gallop,<br>E. Muybridge, 1880s, USA.</div>
    <div id="ill2" class="clip il" data-start="5.95" data-duration="6.95" data-track-index="1">Drawn, not to scale.<br>Some sources say 70 acres.</div>
    <div id="ill3" class="clip il" data-start="22.75" data-duration="1.8" data-track-index="1">The world’s tallest buildings<br>from 1998 to 2004.</div>
    <div id="ill4" class="clip il" data-start="27.2" data-duration="2.25" data-track-index="1">Projects listed on senanghomes.com,<br>December 2026.</div>
    <div id="ill5" class="clip il" data-start="32.95" data-duration="3.0" data-track-index="1">The Selangor Turf Club raced here<br>from 1896 to 1992.</div>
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

# index and sound ---------------------------------------------------------------------------------------
SFX = json.loads((R / "tools/sfx.json").read_text()) if (R / "tools/sfx.json").exists() else []
host = lambda i, z, kd: f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="0" data-duration="{FILM}" data-track-index="{z}" data-track-kind="{kd}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.2" data-fade-in="0.1" data-fade-out="0.4"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="0.98"></audio>' for v, t in START.items()]
lanes, LEN = [], {f: dur(f"assets/sfx/{f}.mp3") for f, _, _ in SFX}
for i, (f, t, v) in enumerate(SFX):  # first free lane, so no two effects share one
    d = min(LEN[f], round(FILM - t, 2)); n = next((j for j, e in enumerate(lanes) if e <= t), len(lanes))
    lanes[n:n + 1] = [t + d + .01]
    aud.append(f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{d}" data-track-index="{21 + n}" data-volume="{v}"></audio>')
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>There is a racetrack under the Twin Towers</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #b9d8d3; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #b9d8d3; }}
      /* owner's rule (2026-12-23): the logo sits top right on every video */
      #logo {{ position: absolute; right: 64px; top: 150px; width: 368px; height: 88px; z-index: 8; background: #fffdf5; box-shadow: 6px 9px 0 rgba(22,16,10,.28); overflow: hidden; }}
      #logo img {{ position: absolute; left: -3px; top: 6px; width: 374px; height: 74.8px; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
{host("film", 1, "graphics")}
{host("captions", 5, "captions")}
      <div id="logo" class="clip" data-start="0" data-duration="{FILM}" data-track-index="8" data-track-kind="graphics"><img src="assets/img/logo.svg" alt="Senang Homes" /></div>
{chr(10).join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
print(len(groups), "captions:", [" ".join(w[0] for w in g) for g in groups])
