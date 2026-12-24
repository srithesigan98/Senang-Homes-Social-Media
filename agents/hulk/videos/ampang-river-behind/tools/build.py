#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 34.9
START = {"vo01": .10, "vo02": 2.15, "vo03": 3.85, "vo04": 8.75, "vo05": 12.30, "vo06": 15.50, "vo07": 17.90, "vo08": 22.10, "vo09": 26.40, "vo10": 28.85, "vo11": 31.55}
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "SpecialElite", "CaveatBrush", "LibreFranklin"))
dur = lambda f: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", R / f], capture_output=True, text=True).stdout), 3)
rnd = random.Random(31)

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

# small parts ---------------------------------------------------
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
gp = lambda i, x, y, w, h, body, ex="": f'<div id="{i}" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{ex}">{body}</div>'
rules = lambda x, y, n, w, gap=30: "".join(f'<i class="rl" style="left:{x}px;top:{y + k * gap}px;width:{w * (1 if k % 3 else .8):.0f}px"></i>' for k in range(n))
def eye(i, cx, cy, d):
    """a paper eye. tools/motion.js moves the pupil (-pu) and the lid (-lid)"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px"><i id="{i}-pu" style="left:{d * .24:.1f}px;top:{d * .24:.1f}px;width:{d * .40:.1f}px;height:{d * .40:.1f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def oval(i, cx, cy, w, h, c="#121416", rim=7): return f'<div id="{i}" class="gp" style="left:{cx - w / 2:.0f}px;top:{cy - h / 2:.0f}px;width:{w}px;height:{h}px;border-radius:50%;background:{c};border:{rim}px solid {CREAM}"></div>'
def can(p, x, y, w, face=False):
    """a tin can with TIN on its label. With a face it is the one who asks for the comment"""
    h = w * 645 / 443
    return gp(p, x, y, w, h, img(p + "-i", "can", 0, 0, w) + PP("TIN", 0, h * (.68 if face else .50), w * (.20 if face else .36), CREAM, f"width:{w * .83:.0f}px;text-align:center") + (eye(p + "a", w * .28, h * .53, round(w * .18)) + eye(p + "b", w * .55, h * .53, round(w * .18)) + oval(p + "-mo", w * .415, h * .64, round(w * .16), round(w * .09), rim=5) if face else ""), "transform-origin:50% 100%;")
def fish(p, x, y, w, bg="red", fin="mustard"):
    """a paper fish that swims to the right, with one eye"""
    h = w * .62; ell = [(.58 * w + .40 * w * math.cos(a / 22 * 6.283), .5 * h + .40 * h * math.sin(a / 22 * 6.283)) for a in range(22)]
    return gp(p, x, y, w, h, cut(p + "t", 0, 0, round(w), round(h), [(0, h * .08), (w * .16, h * .20), (w * .30, h * .5), (w * .16, h * .80), (0, h * .92), (w * .07, h * .5)], fin) + cut(p + "u", 0, 0, round(w), round(h), [(w * .40, h * .16), (w * .52, -h * .10), (w * .74, h * .14)], fin, shadow=False) + cut(p + "y", 0, 0, round(w), round(h), ell, bg) + cut(p + "g", 0, 0, round(w), round(h), [(w * .46, h * .5), (w * .60, h * .56), (w * .44, h * .80), (w * .38, h * .74)], fin, shadow=False) + eye(p + "a", w * .78, h * .40, round(w * .17)) + oval(p + "-mo", w * .93, h * .62, round(w * .10), round(w * .08), rim=4), "transform-origin:50% 50%;")
def block(i, x, y, w, h, n, roof):
    """a condo: a printed facade cut out with a white scissor edge"""
    e = [(0, roof), (w * .3, roof), (w * .3, 0), (w * .7, 0), (w * .7, roof), (w, roof), (w, h), (0, h)]; p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in e) + ")"
    return gp(i, x, y, w, h, f'<i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(9px,10px)"></i><i class="fu" style="clip-path:{p};background:#fbf6ea"></i><i class="fu" style="inset:9px 9px 0 9px;clip-path:polygon(' + ",".join(f"{max(0, min(a, w) - (9 if a else 0) - (9 if a == w else 0)):.0f}px {b:.0f}px" for a, b in e) + f');background-image:url(assets/img/bld{n}.webp);background-size:340px 680px"></i>', "transform-origin:50% 100%;")

# the word, one paper tile to a letter, nailed to a plank wall with a river behind it
WX, WY, WW, WH = 96, 860, 132, 206
TB = ("cream", "red", "cream", "forest", "cream", "red")
def tiles(p, s, x, y, w, h, bgs):
    fs = h * .86; q = lambda: rnd.uniform(0, 7)
    return "".join(gp(f"{p}{k}", x + k * w, y, w, h, cut(f"{p}{k}c", 3, 0, round(w) - 6, round(h), [(q(), q()), (w - 6 - q(), q()), (w - 6 - q(), h - q()), (q(), h - q())], bgs[k]) + PP(c, 0, (h - fs) / 2 - fs * .02, round(fs), CREAM if bgs[k] in ("red", "forest") else INK, f"width:{w}px;text-align:center")).replace("<div ", "<div data-layout-allow-overlap data-layout-allow-occlusion ", 1).replace("<b ", "<b data-layout-allow-overlap data-layout-allow-occlusion ", 1) for k, c in enumerate(s))
word = lambda p: tiles(p, "AMPANG", WX, WY, WW, WH, TB)
HOLE = lambda k: (WX + (k + .5) * WW, WY + WH * (.37 if k == 2 else .53))  # the counter of the P, or of an A
WALL = 752
KNOT = (984, 906)  # a knot hole in the planks beside the word: the first leak. Out of the P it turned the P into an R
wall = lambda p: "".join(img(f"{p}{n}", f"dam{n}", -41 + n * 368, WALL, 430) for n in range(3))
def crest(y0, amp, lam, w=1520, h=1100, ph=0): return [(x, amp + amp * math.sin(x / lam * 6.283 + ph) * (1 if x % 80 else .8)) for x in range(0, w + 1, 20)] + [(w, h), (0, h)]
def water(p, y): return cut(p + "b", -220, y - 34, 1520, 1100, crest(0, 20, 260, ph=1.4), "teal") + cut(p + "a", -220, y, 1520, 1100, crest(0, 24, 304), "blue") + svg(p + "f", "".join(f'<path d="M{x} {y + 74 + (n % 2) * 26}q30 -24 60 0t60 0" fill="none" stroke="{CREAM}" stroke-width="7" stroke-linecap="round" opacity=".7"/>' for n, x in enumerate(range(-60, 1100, 210))))
def jet(p, x, y, dx, y1, k=1.0):
    """water out of a hole: three drawings, one shows at a time. It lands dx to the side at height y1, in a splash"""
    H = y1 - y; out = []
    for n in range(3):
        L, Q = [], []
        for u in [v / 11 for v in range(12)]:
            cx, cy, hw = 200 + dx * u, 60 + H * u * u - 150 * u * (1 - u), k * (7 + 27 * u) + rnd.uniform(-2, 5)
            L.append((cx - hw, cy)); Q.append((cx + hw, cy))
        def streak():
            v = rnd.randrange(2, 9); o = rnd.uniform(-.55, .55); at_ = lambda m: (L[m][0] + Q[m][0]) / 2 + o * (Q[m][0] - L[m][0]) / 2
            return f'<path d="M{at_(v):.0f} {L[v][1]:.0f}L{at_(v + 1):.0f} {L[v + 1][1]:.0f}"/>'
        mid = "".join(streak() for _ in range(5 + round(k * 2)))
        ex, ey = 200 + dx, 60 + H
        sp = [(ex - 110 + v * 22, ey + 16 - (64 + rnd.uniform(-18, 26)) * k * (v % 2) * math.sin((v + .6) / 11.2 * 3.14)) for v in range(11)] + [(ex + 100, ey + 34), (ex - 100, ey + 34)]
        out.append(gp(f"{p}{n}", 0, 0, 400, H + 120, cut(f"{p}{n}c", 0, 0, 400, round(H + 130), L + Q[::-1], "blue") + f'<svg class="ov2" viewBox="0 0 400 {H + 130:.0f}" style="width:400px;height:{H + 130:.0f}px"><g stroke="{CREAM}" stroke-width="{4 + 2 * min(k, 2):.0f}" stroke-linecap="round" opacity=".85">{mid}</g></svg>' + cut(f"{p}{n}s", 0, 0, 400, round(H + 130), sp, "cream")))
    return gp(p, x - 200, y - 60, 400, H + 130, "".join(out), "transform-origin:200px 60px;")
def pawn(i, x, y, w, bg):
    """one of the men, from behind: a head, two shoulders and a straw hat"""
    r = w * .27; h = w * 1.25
    return gp(i, x, y, w, h, cut(i + "p", 0, 0, round(w), round(h), [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(6)] + [(w * .68, r * 1.95), (w * .95, r * 2.5), (w, h), (0, h), (w * .05, r * 2.5), (w * .32, r * 1.95)] + [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(9, 14)], bg) + img(i + "h", "hatside", -w * .12, -w * .30, round(w * 1.24)), "transform-origin:50% 100%;")
def band(i, pts, hw, bg="blue"):
    """a river seen from above: a ribbon of paper along a line of points, with a cream edge"""
    P = []
    for a, b, c, d in zip([pts[0]] + pts[:-2], pts[:-1], pts[1:], pts[2:] + [pts[-1]]):  # Catmull-Rom, eight steps to a piece
        P += [tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)) for t in [v / 8 for v in range(8)]]
    P.append(pts[-1]); L, Q, L2, Q2 = [], [], [], []
    for n, (x, y) in enumerate(P):
        (ax, ay), (bx, by) = P[max(0, n - 1)], P[min(len(P) - 1, n + 1)]; m = math.hypot(bx - ax, by - ay) or 1; nx, ny = -(by - ay) / m, (bx - ax) / m; j = rnd.uniform(-7, 7)
        for A, B, o in ((L, Q, hw + j), (L2, Q2, hw + j + 11)): A.append((x + nx * o + 300, y + ny * o + 300)); B.append((x - nx * o + 300, y - ny * o + 300))
    return cut(i + "r", -300, -300, 1700, 2600, L2 + Q2[::-1], "cream") + cut(i, -300, -300, 1700, 2600, L + Q[::-1], bg, shadow=False)
tree = lambda p, n, x, y, w: img(p, f"tree{n}", x, y, w, "transform-origin:50% 96%;")
boat = lambda p, x, y, w, n=10: img(p, f"boat{n}", x - w / 2, y - w * 1.08, w)

# 1. hook: the word is a dam, and it leaks. The traffic under it only makes sense at the end ---------------------------------------------------
ROAD = 1316
CARS = [(-250, 1350, 430, 1), (150, 1350, 430, 3), (550, 1350, 430, 2), (950, 1350, 430, 0), (-90, 1580, 560, 2), (450, 1580, 560, 0), (990, 1580, 560, 1)]
s1 = scene("s1", "sky", f"""{fish("fs1", 640, 600, 206)}{water("wa1", 690)}<div id="wl1" class="gp" style="left:0;top:0;width:1080px;height:1330px;transform-origin:50% 100%">{wall("dm1")}{oval("kn1", *KNOT, 50, 44, "#2a1a0c", 0)}{word("w1")}</div>
{cut("g1", -80, ROAD, 1260, 700, rag(1260) + [(1260, 700), (0, 700)], "ink")}<svg id="ln1" class="ov" viewBox="0 0 1080 1920">{"".join(f'<path d="M{x} 1590h110" stroke="{CREAM}" stroke-width="12" opacity=".75"/>' for x in range(-40, 1100, 220))}</svg>
{jet("jb1", *HOLE(3), 10, 1372, .62)}{jet("jc1", *HOLE(0), -6, 1372, .62)}{jet("jd1", WX + 5.55 * WW, WY + WH * .60, 40, 1372, .8)}
{"".join(gp(f"ca{n}", x, y, w, w * 493 / 885, img(f"ca{n}i", f"car{c}", 0, 0, w), "transform-origin:50% 100%;") for n, (x, y, w, c) in enumerate(CARS))}{jet("je1", *KNOT, -34, 1410, 1.05)}
{img("ck1", "cork", KNOT[0] - 46, KNOT[1] - 50, 92)}{img("ck2", "cork", HOLE(3)[0] - 34, HOLE(3)[1] - 36, 68)}{gp("hn1", HOLE(0)[0] - 92, HOLE(0)[1] - 14, 200, 1300, cut("hn1c", 6, 372, 188, 900, [(0, 0), (188, 0), (188, 900), (0, 900)], "red") + img("hn1h", "h_point", 0, 0, 200))}
{strip("h1a", "THERE’S A RIVER", 104, 266, 128, "cream", pad=(28, 8, 28, 18))}{strip("h1b", "BEHIND THIS WORD.", 104, 416, 118, "mustard", pad=(28, 8, 28, 18))}
{strip("h1c", "DON’T WORRY.", 104, 266, 128, "cream", pad=(28, 8, 28, 18))}{strip("h1d", "IT’S HOLDING.", 104, 412, 132, "leaf", CREAM, pad=(30, 8, 30, 20))}
{strip("h1e", "STUCK ON", 104, 266, 120, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h1f", "JALAN AMPANG…", 104, 408, 128, "cream", pad=(28, 8, 28, 18))}{strip("h1g", "REMEMBER…", 104, 330, 160, "mustard", pad=(32, 8, 32, 24))}""")

# 2. eighty-seven men: eight boats of ten and one of seven --------------------------------------------------------------------------------------
RV = [(450, -260), (460, -40), (560, 230), (590, 500), (510, 780), (460, 1060), (540, 1340), (580, 1600), (500, 1880), (460, 2160)]
def rx(y):
    for (x0, y0), (x1, y1) in zip(RV, RV[1:]):
        if y0 <= y <= y1: t = (y - y0) / (y1 - y0); t = t * t * (3 - 2 * t); return x0 + (x1 - x0) * t
    return RV[-1][0]
s2 = scene("s2", "leaf", f"""{band("rv2", RV, 268)}<svg id="rp2" class="ov" viewBox="0 0 1080 1920">{"".join(f'<path d="M{rx(y) + dx} {y}q24 -20 48 0t48 0" fill="none" stroke="{CREAM}" stroke-width="7" stroke-linecap="round" opacity=".55"/>' for n, y in enumerate(range(620, 1900, 150)) for dx in ((-210, 120) if n % 2 else (-60,)))}</svg>
{"".join(tree(f"t2{n}", k, x, y, w) for n, (k, x, y, w) in enumerate(((0, -60, 560, 250), (2, 840, 520, 260), (1, -110, 960, 280), (1, 850, 900, 260), (2, -70, 1390, 270), (0, 890, 1330, 260))))}
{"".join(boat(f"bo{n}", 0, 0, 150, 7 if n == 8 else 10) for n in range(9))}
{can("cn2", 560, 640, 330)}
{strip("h2a", "1857", 104, 266, 236, "ink", CREAM, pad=(36, 10, 36, 32))}{strip("h2b", "87 MEN", 104, 280, 236, "mustard", pad=(36, 10, 36, 32))}{strip("h2c", "LOOKING FOR TIN.", 104, 564, 104, "red", CREAM, pad=(26, 6, 26, 16))}""")

# 3. where the Gombak meets the Klang, and into the trees ------------------------------------------------------------------------------------------
s3 = scene("s3", "leaf", f"""{band("r3a", [(-200, 520), (-60, 560), (150, 650), (330, 810), (470, 1010), (520, 1120)], 104, "teal")}{band("r3b", [(1260, 560), (1130, 610), (900, 690), (720, 830), (560, 1010), (510, 1240), (440, 1560), (500, 1840), (500, 2200)], 128)}
{note("n3a", "Gombak", 84, 640, 78, INK, "transform:rotate(30deg);")}{note("n3b", "Klang", 800, 706, 78, CREAM, "transform:rotate(-22deg);")}{note("n3c", "today: the middle of KL", 560, 1290, 0.1, CREAM)}
{"".join(tree(f"t3{n}", k, x, y, w) for n, (k, x, y, w) in enumerate(((0, 420, 560, 170), (2, 560, 540, 160), (1, 860, 830, 230), (2, -50, 830, 250), (0, 60, 1230, 280), (1, 820, 1310, 270))))}
{boat("b30", 505, 1700, 130)}{boat("b31", 400, 1900, 130)}{boat("b32", 560, 2000, 130)}
<svg id="ci3" class="ov" viewBox="0 0 1080 1920">{ink("ci3a", "M520 860C660 850 720 930 700 1030C680 1120 560 1150 460 1130C350 1110 320 1000 380 930C420 880 480 860 560 872", RED, 15)}</svg>
{cut("jf3", -80, 760, 1260, 1240, rag(1260) + [(1260, 1240), (0, 1240)], "forest")}{"".join(tree(f"j3{n}", k, x, y, w) for n, (k, x, y, w) in enumerate(((0, -70, 590, 330), (1, 130, 560, 330), (2, 340, 590, 330), (0, 540, 560, 330), (1, 740, 585, 330), (2, 900, 560, 330))))}
{"".join(pawn(f"mn3{n}", 0, 1330 + (n % 2) * 60, 128, ("blue", "cream", "red", "teal", "kraft")[n % 5]) for n in range(9))}{"".join(tree(f"k3{n}", k, x, y, w) for n, (k, x, y, w) in enumerate(((1, -170, 1060, 440), (0, 790, 1040, 460))))}{cut("lf3", -80, 1640, 1260, 400, rag(1260, 40, 34) + [(1260, 400), (0, 400)], "leaf")}
{strip("h3a", "WHERE TWO", 104, 266, 112, "cream", pad=(28, 8, 28, 18))}{strip("h3b", "RIVERS MEET.", 104, 402, 140, "blue", CREAM, pad=(30, 8, 30, 20))}{strip("h3c", "INTO THE", 104, 266, 112, "cream", pad=(28, 8, 28, 18))}{strip("h3d", "JUNGLE.", 104, 402, 170, "mustard", pad=(34, 8, 34, 24))}""".replace(note("n3c", "today: the middle of KL", 560, 1290, 0.1, CREAM), ""))

# 4. eighty-seven hats, and eighteen a month later. No joke here, nothing bounces ---------------------------------------------------------------------
HATS = [(98 + (n % 10) * 90, 560 + (n // 10) * 96 + (150 if n >= 60 else 0)) for n in range(87)]
LEFT = set(random.Random(5).sample(range(87), 18))
s4 = scene("s4", "forest", f"""{"".join(f'<i class="hr" style="left:{x + 5}px;top:{y + 5}px"></i>' for x, y in HATS)}{"".join(img(f"ht{n}", "hat", x, y, 80) for n, (x, y) in enumerate(HATS))}{cut("g4", -80, 1640, 1260, 460, rag(1260, 40, 30) + [(1260, 460), (0, 460)], "ink")}{img("mz4", "mozz", 0, 0, 230)}
{strip("h4a", "WITHIN A MONTH", 104, 266, 112, "cream", pad=(28, 8, 28, 18))}{strip("h4b", "MOST HAD DIED.", 104, 402, 112, "ink", CREAM, pad=(28, 8, 28, 18))}""")

# 5. more men, and the tin --------------------------------------------------------------------------------------------------------------------------------
s5 = scene("s5", "mustard", f"""{band("rv5", [(540, -260), (560, 200), (520, 700), (560, 1200), (520, 1700), (540, 2200)], 372)}{"".join(boat(f"bm{n}", 0, 0, 158) for n in range(24))}{"".join(tree(f"t5{n}", k, x, y, w) for n, (k, x, y, w) in enumerate(((1, -130, 700, 260), (2, 930, 760, 260), (0, -120, 1250, 270), (1, 930, 1300, 270))))}
{gp("dl5", 40, 660, 1000, 628, img("dl5i", "dulang", 0, 0, 1000), "transform-origin:50% 50%;")}{strip("n5", "TIN ORE", 610, 1296, 96, "cream", pad=(24, 6, 24, 14))}<svg id="ar5" class="ov" viewBox="0 0 1080 1920">{ink("ar5a", "M700 1300C690 1200 660 1130 610 1080M600 1128L604 1074L656 1088", CREAM, 13)}</svg>
{strip("h5a", "MORE MEN CAME.", 104, 266, 120, "cream", pad=(28, 8, 28, 18))}{strip("h5b", "AND THEY", 104, 266, 112, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h5c", "FOUND IT.", 104, 402, 164, "red", CREAM, pad=(32, 8, 32, 24))}""")

# 6. tin needs water, so: dams. And what a dam is called ------------------------------------------------------------------------------------------------------
EB = ("mustard", "red", "cream", "forest", "cream", "red", "kraft", "kraft")
EW, EX = 110, 100
s6 = scene("s6", "sky", f"""{jet("po6", 470, -90, 30, 1000, 2.9)}{gp("dl6", 150, 800, 780, 490, img("dl6i", "dulang", 0, 0, 780), "transform-origin:50% 50%;")}{gp("wt6", 0, 0, 1080, 1920, water("wa6", 690))}
<div id="wl6" class="gp" style="left:0;top:0;width:1080px;height:1330px;transform-origin:50% 100%">{wall("dm6")}</div>{cut("g6", -80, ROAD, 1260, 700, rag(1260) + [(1260, 700), (0, 700)], "kraft")}{"".join(pawn(f"mn6{n}", -30 + n * 128 + (64 if n > 8 else 0) - (1152 if n > 8 else 0), (1390 if n < 9 else 1570) + (n * 5 % 3) * 16, 122 if n < 9 else 138, ("red", "cream", "blue", "teal", "forest")[n % 5]) for n in range(17))}
{tiles("e6", "EMPANGAN", EX, WY + 14, EW, 172, EB)}{tiles("a6", "A", EX, WY + 14, EW, 172, ("cream",))}
{strip("h6a", "TIN NEEDS", 104, 266, 120, "cream", pad=(28, 8, 28, 18))}{strip("h6b", "A LOT OF WATER.", 104, 408, 134, "blue", CREAM, pad=(28, 8, 28, 18))}{strip("h6c", "DAMS.", 104, 266, 250, "mustard", pad=(38, 10, 38, 34))}{strip("h6e", "A DAM", 104, 266, 120, "cream", pad=(28, 8, 28, 18))}{strip("h6f", "IN MALAY IS…", 104, 408, 128, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h6g", "OVER THE", 104, 266, 120, "cream", pad=(28, 8, 28, 18))}{strip("h6h", "YEARS…", 104, 408, 150, "ink", CREAM, pad=(32, 8, 32, 22))}""")

# 7. the wall goes, the name stays. The word sits in its own layer, so nothing here can move it --------------------------------------------------------------------
BL = [(-30, 700, 250, 0, 60), (190, 590, 250, 1, 90), (420, 660, 230, 2, 50), (620, 560, 260, 4, 100), (850, 640, 260, 5, 70)]
s7 = scene("s7", "teal", f"""{"".join(block(f"b7{n}", x, y, w, 1760 - y, b, r) for n, (x, y, w, b, r) in enumerate(BL))}{gp("wt7", 0, 0, 1080, 1920, water("wa7", 690))}<div id="wl7" class="gp" style="left:0;top:0;width:1080px;height:1330px">{wall("dm7")}</div>{ground("g7", "ink", 1688)}{cut("m7g", -80, ROAD, 1260, 700, rag(1260) + [(1260, 700), (0, 700)], "kraft")}{gp("dl7", 60, 1400, 420, 264, img("dl7i", "dulang", 0, 0, 420))}{"".join(img(f"hs7{n}", "hatside", x, y, 230) for n, (x, y) in enumerate(((500, 1420), (760, 1500), (560, 1610))))}
{strip("h7a", "THE MINES", 104, 266, 116, "cream", pad=(28, 8, 28, 18))}{strip("h7b", "ARE GONE.", 104, 406, 150, "red", CREAM, pad=(32, 8, 32, 22))}{strip("h7c", "THE NAME", 104, 266, 116, "cream", pad=(28, 8, 28, 18))}{strip("h7d", "STAYED.", 104, 406, 150, "blue", CREAM, pad=(32, 8, 32, 22))}""")

# 8. comment -------------------------------------------------------------------------------------------------------------------------------------------------------------------
s8 = scene("s8", "red", f"""{ground("g8", "ink", 1740)}{cut("bu8", 54, 540, 940, 720, [(10, 8), (450, 0), (930, 10), (940, 590), (400, 594), (270, 716), (286, 596), (0, 590)], "mustard")}
{strip("c8a", "COMMENT", 104, 286, 170, "ink", CREAM, pad=(30, 8, 30, 22))}{note("c8n", "we’ll send you the homes there", 118, 1010, 66, INK)}
{can("k8", 70, 1260, 400, True)}{gp("hn8", 620, 1300, 300, 1300, cut("hn8c", 10, 560, 280, 900, [(0, 0), (280, 0), (280, 900), (0, 900)], "teal") + img("hn8h", "h_point", 0, 0, 300))}""")
wd = f'<div id="wd" class="sc" data-layout-allow-overlap><div id="wd-in" class="gp" style="left:0;top:0;width:1080px;height:1920px;transform-origin:50% 50%">{word("w9")}</div></div>'

order = [s2, s3, s4, s5, s6, s7, s8, wd, s1]  # later scenes slide in over earlier ones; the hook comes back last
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
    .hr {{ position: absolute; width: 70px; height: 70px; border: 5px dashed rgba(251,246,234,.42); border-radius: 50%; }}
    .fu {{ position: absolute; inset: 0; }} .mo {{ position: absolute; background: #121416; }}
    .ey {{ border-radius: 50%; background: {CREAM}; border: 7px solid {INK}; overflow: hidden; }} .ey i {{ position: absolute; border-radius: 50%; background: {INK}; }} .ey u {{ position: absolute; left: -10px; right: -10px; top: -7px; background: #b9b2a0; border-bottom: 7px solid {INK}; }}
  </style>
  <div id="root" data-composition-id="film" data-width="1080" data-height="1920">
{chr(10).join(order)}
{grain}
  </div>
  <script>
    (() => {{
    const FILM = {FILM}, KEEP = {sorted(LEFT)};
{(R / "tools/motion.js").read_text()}
    window.__timelines = window.__timelines || {{}}; window.__timelines["film"] = tl;
    }})();
  </script>
</template>
""")

# captions -----------------------------------------------------------------------------------------------
BREAKS = {"vo01": [-6], "vo02": [-4], "vo03": [-4, 5, -3], "vo04": [2, -4, 2, -3], "vo05": [-3, -5, 2], "vo06": [-4, -4], "vo07": [5, -5, 4, -1], "vo08": [6, -1, -3, 2, -1], "vo09": [-4, -3], "vo10": [-2, 3, 3], "vo11": [3, -5, -1]}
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
    <div id="ill" class="clip il" data-start="0" data-duration="3.56" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 4</div>
    <div id="ill1" class="clip il" data-start="4.0" data-duration="4.4" data-track-index="1">Sent by Raja Abdullah of Klang and<br>Raja Juma’at of Lukut.</div>
    <div id="ill2" class="clip il" data-start="8.9" data-duration="3.05" data-track-index="1">The Klang and the Gombak. Today<br>it’s the middle of Kuala Lumpur.</div>
    <div id="ill3" class="clip il" data-start="12.4" data-duration="2.8" data-track-index="1">About 69 of the 87,<br>by most accounts.</div>
    <div id="ill4" class="clip il" data-start="15.6" data-duration="2.05" data-track-index="1">The first tin was exported<br>in 1859.</div>
    <div id="ill5" class="clip il" data-start="18.0" data-duration="4.0" data-track-index="1">Miners’ dams like these<br>gave the town its name.</div>
    <div id="ill6" class="clip il" data-start="22.2" data-duration="3.9" data-track-index="1">Some credit the miners’ accent,<br>others an older spelling.</div>
    <div id="ill7" class="clip il" data-start="31.66" data-duration="3.24" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 4</div>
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
    <title>There’s a river behind this word</title>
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
