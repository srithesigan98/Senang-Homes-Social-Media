#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 34.5
START = {"vo01": .10, "vo02": 2.92, "vo03": 5.20, "vo04": 10.15, "vo05": 15.82, "vo06": 23.45, "vo07": 27.72, "vo08": 30.60}
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "SpecialElite", "CaveatBrush", "LibreFranklin"))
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

# small parts ---------------------------------------------------
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
gp = lambda i, x, y, w, h, body, ex="": f'<div id="{i}" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{ex}">{body}</div>'
rules = lambda x, y, n, w, gap=30: "".join(f'<i class="rl" style="left:{x}px;top:{y + k * gap}px;width:{w * (1 if k % 3 else .8):.0f}px"></i>' for k in range(n))
def eye(i, cx, cy, d):
    """a paper eye. tools/motion.js moves the pupil (-pu) and the lid (-lid)"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px"><i id="{i}-pu" style="left:{d * .24:.1f}px;top:{d * .24:.1f}px;width:{d * .40:.1f}px;height:{d * .40:.1f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def oval(i, cx, cy, w, h, c="#121416", rim=7): return f'<div id="{i}" class="gp" style="left:{cx - w / 2:.0f}px;top:{cy - h / 2:.0f}px;width:{w}px;height:{h}px;border-radius:50%;background:{c};border:{rim}px solid {CREAM}"></div>'
# the word, one paper tile to a letter. E, R, A and S keep their colours in every word, so BERAS and TERAS rhyme with CHERAS on sight
COL = dict(C="cream", H="red", E="mustard", R="cream", A="teal", S="red", B="kraft", T="kraft")
def tiles(p, s, x, y, w, h):
    fs = h * .86; q = lambda: rnd.uniform(0, 7)
    return "".join(gp(f"{p}{k}", x + k * w, y, w, h, cut(f"{p}{k}c", 3, 0, round(w) - 6, round(h), [(q(), q()), (w - 6 - q(), q()), (w - 6 - q(), h - q()), (q(), h - q())], COL[c]) + PP(c, 0, (h - fs) / 2 - fs * .02, round(fs), CREAM if COL[c] in ("red", "teal") else INK, f"width:{w}px;text-align:center")).replace("<div ", "<div data-layout-allow-overlap data-layout-allow-occlusion ", 1).replace("<b ", "<b data-layout-allow-overlap data-layout-allow-occlusion ", 1) for k, c in enumerate(s))
tree = lambda p, n, x, y, w: img(p, f"tree{n}", x, y, w, "transform-origin:50% 96%;")
def trou(p, x, y, w, stand=False):
    """the trousers: eight running poses on top of each other, one shows at a time, and a standing one"""
    h = w * 892 / 972; sw = w * .50
    return gp(p, x, y, w, h, "".join(img(f"{p}{k}", f"tr{k}", 0, 0, w) for k in range(8)) + (img(f"{p}s", "trs", (w - sw) / 2, h * .97 - sw * 681 / 508, sw) if stand else ""), "transform-origin:50% 92%;")
def puff(p, x, y, w):
    """dust off a heel: three little clouds of paper"""
    return gp(p, x, y, w, w * .6, "".join(cloud(f"{p}{k}", dx * w, dy * w, round(w * s)) for k, (dx, dy, s) in enumerate(((.42, .12, .56), (.12, .22, .42), (0, .02, .30)))), "transform-origin:100% 80%;")
mouth_ = lambda p, cx, cy, w: oval(p + "-mo", cx, cy, w, round(w * .56), rim=5)
def sack(p, x, y, w): h = w * 858 / 599; return gp(p, x, y, w, h, img(p + "-i", "sack", 0, 0, w) + eye(p + "a", w * .36, h * .50, round(w * .19)) + eye(p + "b", w * .64, h * .50, round(w * .19)) + mouth_(p, w * .5, h * .645, round(w * .16)), "transform-origin:50% 100%;")
def logv(p, x, y, w): h = w * 856 / 538; return gp(p, x, y, w, h, img(p + "-i", "logv", 0, 0, w) + eye(p + "a", w * .47, h * .40, round(w * .20)) + eye(p + "b", w * .76, h * .40, round(w * .20)) + mouth_(p, w * .62, h * .55, round(w * .17)), "transform-origin:55% 100%;")
def plate(i, n, x, y, s=126, bg="ink"): return gp(i, x, y, s, s, cut(i + "c", 0, 0, s, s, [(4, 2), (s - 3, 5), (s, s - 4), (2, s)], bg) + PP(str(n), 0, s * .10, round(s * .78), CREAM if bg == "ink" else INK, f"width:{s}px;text-align:center"), "transform-origin:50% 50%;")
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
disc = lambda i, cx, cy, r, bg: cut(i, cx - r, cy - r, 2 * r, 2 * r, [(r + (r - rnd.uniform(0, 5)) * math.cos(a / 30 * 6.283), r + (r - rnd.uniform(0, 5)) * math.sin(a / 30 * 6.283)) for a in range(30)], bg)
dashes = lambda i, y, w=130, gap=270, n=9, c=CREAM, sw=12, o=.75: f'<svg id="{i}" class="ov" viewBox="0 0 1080 1920">{"".join(f'<path d="M{x * gap} {y}h{w}" stroke="{c}" stroke-width="{sw}" opacity="{o}"/>' for x in range(-2, n))}</svg>'
speed = lambda i, ys, c=CREAM: svg(i, "".join(f'<path d="M{x} {y}h{w}" stroke="{c}" stroke-width="9" stroke-linecap="round" opacity=".8"/>' for x, y, w in ys))

# 1. hook: an empty pair of trousers runs down a street at night. The first and last frames match ---------------------------------------------------
SH = 392
s1 = scene("s1", "navy", f"""<svg id="sr1" class="ov" viewBox="0 0 1080 1920">{"".join(f'<path d="M{x - r} {y}h{2 * r}M{x} {y - r}v{2 * r}" stroke="{CREAM}" stroke-width="6" stroke-linecap="round" opacity=".8"/>' for x, y, r in ((986, 330, 13), (950, 440, 9), (40, 700, 11), (1010, 780, 12), (60, 120, 10), (560, 90, 12), (300, 60, 9)))}</svg>{disc("mo1", 880, 612, 116, "mustard")}
<div id="st1" class="gp" style="left:0;top:0;width:3600px;height:1920px">{"".join(img(f"sh1{n}", f"shop{n % 4}", n * SH - 40, 1576 - SH * (880 if n % 4 == 0 else 848 if n % 4 == 2 else 816) / 499, SH) for n in range(9))}{eye("ey1a", 3 * SH + 232, 1366, 58)}{eye("ey1b", 3 * SH + 302, 1366, 58)}</div>
{cut("g1", -80, 1550, 1260, 90, rag(1260) + [(1260, 90), (0, 90)], "kraft")}{cut("g1b", -80, 1616, 1260, 600, rag(1260) + [(1260, 600), (0, 600)], "ink")}{dashes("ln1", 1846, 150)}
{speed("sp1", ((-30, 1090, 190), (-60, 1230, 260), (-10, 1390, 150), (20, 1520, 210)))}{puff("pf1", 300, 1640, 340)}{trou("tr1", -40, 800, 1130)}
{tiles("w1", "CHERAS", 100, 262, 132, 190)}{strip("h1a", "NAMED AFTER", 104, 466, 96, "cream", pad=(26, 6, 26, 14))}{strip("h1b", "TROUSERS?", 104, 588, 158, "red", CREAM, pad=(32, 8, 32, 24))}
{strip("h1e", "IF SOMETHING", 104, 266, 128, "cream", pad=(28, 8, 28, 18))}{strip("h1f", "RUNS PAST…", 104, 414, 150, "mustard", pad=(32, 8, 32, 22))}{strip("h1g", "LISTEN.", 104, 280, 210, "red", CREAM, pad=(36, 10, 36, 30))}
{note("n1a", "cheroh…", 60, 1180, 104, CREAM)}{note("n1b", "cheras…", 330, 1010, 140, CREAM)}{note("n1c", "cheroh!", 60, 740, 220, "#f7c04a")}""")

# 2 and 6. the line-up: a height chart, and three suspects ------------------------------------------------------------------------------------------
def lineup(n, body):
    wall = "".join(f'<path d="M-10 {y}H1090" stroke="{INK}" stroke-width="{7 if k % 2 == 0 else 3}" opacity=".5"/>' for k, y in enumerate(range(760, 1500, 92)))
    return scene(f"s{n}", "teal", f"""<svg id="hc{n}" class="ov" viewBox="0 0 1080 1920">{wall}</svg>{"".join(PP(str(200 - 20 * k), 16, 766 + 184 * k, 44, INK, "opacity:.55") for k in range(4))}
{cut(f"g{n}", -80, 1500, 1260, 520, rag(1260) + [(1260, 520), (0, 520)], "ink")}{sack(f"sa{n}", 40, 954, 420)}{logv(f"lo{n}", 380, 990, 356)}{trou(f"tz{n}", 487, 818, 780, True)}
{plate(f"pa{n}", 1, 172, 1600, 150, "cream")}{plate(f"pb{n}", 2, 494, 1600, 150, "cream")}{plate(f"pc{n}", 3, 802, 1600, 150, "mustard")}{body}<div id="fl{n}" class="sc" style="background:#fffdf5;opacity:0"></div>""")
s2 = lineup(2, strip("h2a", "3 SUSPECTS.", 104, 266, 168, "mustard", pad=(34, 8, 34, 26)) + strip("h2b", "NO PROOF.", 104, 482, 168, "red", CREAM, pad=(34, 8, 34, 26)))
def bub(i, t, x, y, w, bg):
    h = 128; return gp(i, x, y, w, h + 44, cut(i + "c", 0, 0, w, h + 44, [(4, 4), (w - 3, 0), (w, h - 4), (w * .60, h), (w * .50, h + 42), (w * .42, h), (0, h - 3)], bg) + PP(t, 0, 14, 92, CREAM if bg == "red" else INK, f"width:{w}px;text-align:center"), "transform-origin:50% 100%;")
s6 = lineup(6, strip("h6a", "WHO DID IT?", 104, 266, 150, "cream", pad=(32, 8, 32, 22)) + strip("h6b", "NOBODY KNOWS.", 104, 456, 132, "ink", CREAM, pad=(32, 8, 32, 22)) + strip("h6c", "ONLY ONE SAYS", 104, 266, 122, "cream", pad=(28, 8, 28, 18)) + strip("h6d", "THE WHOLE NAME.", 104, 410, 122, "red", CREAM, pad=(30, 8, 30, 20)) + bub("b61", "BERAS", 120, 780, 246, "cream") + bub("b62", "TERAS", 438, 804, 246, "cream") + bub("b63", "CHERAS", 734, 744, 300, "mustard"))

# 3. suspect one: rice ------------------------------------------------------------------------------------------------------------------------------------
TW, TY, TH = 158, 648, 218
PADS = [(x, 1232 + (k % 2) * 16, 330, k % 3) for k, x in enumerate(range(-90, 1000, 218))] + [(x, 1484 + (k % 2) * 18, 400, (k + 1) % 3) for k, x in enumerate(range(-150, 1000, 262))] + [(x, 1656 + (k % 2) * 14, 440, (k + 2) % 3) for k, x in enumerate(range(-60, 1000, 290))]
pad = lambda n: (lambda x, y, w, k: img(f"pd{n}", f"pad{k}", x, y, w, "transform-origin:50% 100%;"))(*PADS[n])
ring = lambda i, cx, cy: svg(i, ink(i + "p", f"M{cx + 20} {cy - 136}C{cx - 120} {cy - 160} {cx - 128} {cy + 20} {cx - 96} {cy + 92}C{cx - 40} {cy + 176} {cx + 92} {cy + 150} {cx + 106} {cy + 20}C{cx + 112} {cy - 84} {cx + 50} {cy - 150} {cx - 34} {cy - 126}", RED, 17))
s3 = scene("s3", "sky", f"""{disc("mo3", 930, 1010, 116, "mustard")}{"".join(pad(n) for n in range(5))}{cut("g3", -80, 1500, 1260, 520, rag(1260) + [(1260, 520), (0, 520)], "leaf")}{sack("sa3", 290, 990, 480)}{plate("pa3", 1, 724, 1410, 150)}{"".join(pad(n) for n in range(5, len(PADS)))}
{tiles("e3", "BERAS", 104, TY, TW, TH)}{ring("ri3", 104 + TW / 2, TY + TH / 2)}{note("n3", "should be CH", 226, 890, 100, INK)}
{strip("h3a", "SUSPECT 1", 104, 266, 112, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h3b", "RICE.", 104, 402, 200, "leaf", CREAM, pad=(36, 10, 36, 28))}{strip("h3c", "RICE", 104, 266, 128, "leaf", CREAM, pad=(28, 8, 28, 18))}{strip("h3d", "IN MALAY IS…", 104, 412, 128, "cream", pad=(28, 8, 28, 18))}{strip("h3e", "1 SOUND OFF.", 104, 330, 170, "red", CREAM, pad=(34, 8, 34, 26))}""")

# 4. suspect two: a tree in a stream, and its hard heart ---------------------------------------------------------------------------------------------------------
RV = [(560, -260), (600, 60), (520, 420), (560, 800), (640, 1100), (560, 1400), (470, 1750), (500, 2200)]
s4 = scene("s4", "leaf", f"""{band("rv4", RV, 262)}<svg id="rp4" class="ov" viewBox="0 0 1080 1920">{"".join(f'<path d="M{x} {y}q24 -20 48 0t48 0" fill="none" stroke="{CREAM}" stroke-width="7" stroke-linecap="round" opacity=".6"/>' for x, y in ((400, 620), (560, 700), (480, 1180), (660, 1250), (420, 1330), (560, 1560), (360, 1700), (520, 1830)))}</svg>
{"".join(tree(f"t4{n}", k, x, y, w) for n, (k, x, y, w) in enumerate(((0, -90, 500, 260), (2, 880, 560, 270), (1, -120, 1120, 280), (0, 900, 1090, 260))))}
{gp("lg4", 60, 740, 960, 468, img("lg4i", "logh", 0, 0, 960) + eye("lg4a", 400, 210, 92) + eye("lg4b", 530, 224, 92) + oval("lg4-mo", 470, 312, 84, 46, rim=5), "transform-origin:50% 60%;")}
<svg id="ro4" class="ov" viewBox="0 0 1080 1920">{"".join(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>' for c, w in ((INK, 20), ("#e8cf9c", 12)) for d in ("M330 830C300 900 330 1000 420 1160L520 1420", "M680 850C740 940 700 1080 640 1200L560 1420"))}</svg>
{gp("pw4", 0, 0, 1080, 1920, "".join(pawn(f"mn4{n}", x, y, 150, ("red", "cream", "blue", "teal", "kraft", "forest", "mustard")[n % 7]) for n, (x, y) in enumerate(((290, 1420), (440, 1400), (590, 1420), (210, 1570), (360, 1560), (520, 1570), (680, 1560)))), "transform-origin:50% 88%;")}{plate("pb4", 2, 880, 1420, 150)}
{gp("sl4", 150, 984, 780, 778, img("sl4i", "slice", 0, 0, 780) + disc("sl4h", 389, 389, 124, "red") + PP("HARD", 262, 338, 104, CREAM, "width:254px;text-align:center"), "transform-origin:50% 50%;")}
{tiles("e4", "TERAS", 104, TY, TW, TH)}{ring("ri4", 104 + TW / 2, TY + TH / 2)}{note("n4", "should be CH", 226, 878, 100, CREAM)}
{strip("h4a", "SUSPECT 2", 104, 266, 112, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h4b", "A TREE.", 104, 402, 200, "mustard", pad=(36, 10, 36, 28))}{strip("h4c", "THE HARD HEART", 104, 266, 122, "cream", pad=(28, 8, 28, 18))}{strip("h4d", "OF A TREE IS…", 104, 410, 122, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h4e", "ALSO", 104, 266, 122, "cream", pad=(28, 8, 28, 18))}{strip("h4f", "1 SOUND OFF.", 104, 410, 160, "red", CREAM, pad=(32, 8, 32, 24))}""")

# 5. suspect three: Tok Perimbun, and the noise his trousers made ----------------------------------------------------------------------------------------------------------
s5 = scene("s5", "blue", f"""{disc("mo5", 830, 700, 170, "mustard")}<div id="tl5" class="gp" style="left:0;top:0;width:3600px;height:1920px">{"".join(tree(f"t5{n}", n % 3, n * 360 - 60, 1020 + (n % 2) * 40, 330) for n in range(10))}</div>{cut("g5", -80, 1500, 1260, 520, rag(1260) + [(1260, 520), (0, 520)], "forest")}{dashes("ln5", 1800, 110, c="#6f9d57", sw=16, o=1)}
{speed("sp5", ((-20, 1080, 200), (-60, 1210, 280), (-10, 1330, 170), (-40, 1450, 240)))}{puff("pf5", 300, 1610, 330)}{trou("tr5", 0, 826, 1070, True)}{plate("pc5", 3, 780, 1330, 150)}
{strip("h5a", "SUSPECT 3", 104, 266, 112, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h5b", "TOK PERIMBUN.", 104, 402, 150, "cream", pad=(32, 8, 32, 22))}{strip("h5c", "SILAT MASTER.", 104, 594, 128, "mustard", pad=(28, 8, 28, 18))}{strip("h5d", "SO FAST…", 104, 300, 190, "mustard", pad=(36, 10, 36, 28))}
{strip("h5e", "CHEROH,", 104, 262, 104, "ink", CREAM, pad=(26, 6, 26, 14))}{tiles("c5", "CHERAS", 112, 398, 112, 154)}{strip("h5f", "CHEROH,", 104, 566, 104, "ink", CREAM, pad=(26, 6, 26, 14))}{tiles("d5", "CHERAS", 104, 704, 142, 200)}""")

# 7. comment: the trousers got away, and they are pulling a banner ---------------------------------------------------------------------------------------------------------------------
s7 = scene("s7", "red", f"""<div id="tl7" class="gp" style="left:0;top:0;width:3600px;height:1920px">{"".join(img(f"p7{n}", f"pad{n % 3}", n * 230 - 60, 1340 + (n % 2) * 24, 300) for n in range(14))}</div>{cut("g7", -80, 1560, 1260, 460, rag(1260) + [(1260, 460), (0, 460)], "ink")}{dashes("ln7", 1790, 150)}
<svg id="rp7" class="ov" viewBox="0 0 1080 1920">{"".join(f'<path d="M{a}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>' for c, w in ((INK, 14), ("#fbf6ea", 8)) for a in ("800 640C880 760 850 880 846 1060", "806 900C840 930 846 960 846 1060"))}</svg>
{gp("ba7", 40, 560, 780, 400, cut("ba7c", 0, 0, 780, 400, [(0, 26), (200, 6), (420, 26), (640, 4), (778, 20), (770, 390), (560, 372), (330, 394), (120, 376), (6, 392), (44, 210)], "cream") + tiles("w7", "CHERAS", 72, 58, 112, 190) + note("n7", "we’ll send you the home there", 78, 280, 60, INK), "transform-origin:100% 50%;")}
{speed("sp7", ((250, 1150, 180), (200, 1290, 240), (290, 1430, 150)))}{puff("pf7", 380, 1590, 290)}{trou("tr7", 396, 916, 830)}
{strip("h7a", "COMMENT", 104, 286, 190, "ink", CREAM, pad=(34, 8, 34, 26))}""")

order = [s2, s3, s4, s5, s6, s7, s1]  # later scenes slide in over earlier ones; the hook comes back last
grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f"""<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #203a63; }}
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
    const FILM = {FILM};
{(R / "tools/motion.js").read_text()}
    window.__timelines = window.__timelines || {{}}; window.__timelines["film"] = tl;
    }})();
  </script>
</template>
""")

# captions -----------------------------------------------------------------------------------------------
BREAKS = {"vo01": [-9], "vo02": [-7], "vo03": [-3, 3, -6, -3], "vo04": [-4, 4, -8, -4], "vo05": [-7, 3, 3, 3, -4], "vo06": [-14], "vo07": [-4, 3, 3], "vo08": [-8]}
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
    <div id="ill" class="clip il" data-start="0" data-duration="2.66" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 5</div>
    <div id="ill1" class="clip il" data-start="2.98" data-duration="1.98" data-track-index="1">Stories people tell about<br>Cheras. None is proven.</div>
    <div id="ill2" class="clip il" data-start="5.3" data-duration="4.6" data-track-index="1">The story: Chinese settlers said<br>beras their own way.</div>
    <div id="ill3" class="clip il" data-start="10.26" data-duration="5.34" data-track-index="1">Locals say the stream was<br>called Sungai Teras.</div>
    <div id="ill4" class="clip il" data-start="15.94" data-duration="7.3" data-track-index="1">A legend still told<br>in Cheras.</div>
    <div id="ill5" class="clip il" data-start="23.58" data-duration="3.94" data-track-index="1">There are more: an Indian<br>dynasty, a banana plantation.</div>
    <div id="ill7" class="clip il" data-start="30.74" data-duration="3.76" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 5</div>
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
    <title>Cheras may be named after a pair of trousers</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #203a63; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #203a63; }}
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
