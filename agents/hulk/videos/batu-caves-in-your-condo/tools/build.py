#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 43.2
START = {"vo01": .10, "vo02": 2.95, "vo03": 6.80, "vo04": 10.85, "vo05": 15.55, "vo06": 18.45, "vo07": 22.05, "vo08": 26.25, "vo09": 31.90, "vo10": 35.50, "vo11": 39.30}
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

# small parts -----------------------------------------------------------------------------------------------
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
gp = lambda i, x, y, w, h, body, ex="": f'<div id="{i}" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{ex}">{body}</div>'
def eye(i, cx, cy, d):
    """a paper eye. tools/motion.js moves the pupil (-pu) and the lid (-lid)"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px"><i id="{i}-pu" style="left:{d * .24:.1f}px;top:{d * .24:.1f}px;width:{d * .40:.1f}px;height:{d * .40:.1f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def oval(i, cx, cy, w, h, c="#121416", rim=7): return f'<div id="{i}" class="gp" style="left:{cx - w / 2:.0f}px;top:{cy - h / 2:.0f}px;width:{w}px;height:{h}px;border-radius:50%;background:{c};border:{rim}px solid {CREAM}"></div>'
def block(i, x, y, w, h, n, roof):
    """a condo: a printed facade cut out with a white scissor edge"""
    e = [(0, roof), (w * .3, roof), (w * .3, 0), (w * .7, 0), (w * .7, roof), (w, roof), (w, h), (0, h)]; p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in e) + ")"
    return gp(i, x, y, w, h, f'<i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(9px,10px)"></i><i class="fu" style="clip-path:{p};background:#fbf6ea"></i><i class="fu" style="inset:9px 9px 0 9px;clip-path:polygon(' + ",".join(f"{max(0, min(a, w) - (9 if a else 0) - (9 if a == w else 0)):.0f}px {b:.0f}px" for a, b in e) + f');background-image:url(assets/img/bld{n}.webp);background-size:340px 680px"></i>', "transform-origin:50% 100%;")
def pawn(i, x, y, w, bg):
    """one of the crowd: a head and two shoulders"""
    r = w * .27; h = w * 1.25
    return cut(i, x, y, round(w), round(h), [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(6)] + [(w * .68, r * 1.95), (w * .95, r * 2.5), (w, h), (0, h), (w * .05, r * 2.5), (w * .32, r * 1.95)] + [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(9, 14)], bg)

BAND = ["#e4512b", "#f08a2c", "#efb136", "#6aa84f", "#3f9c93", "#3b6fb5", "#7b5aa6", "#e27d9b"]  # the 16 bands of the stairs, as in tools/props/sprites.py
YB = [1.0, 0.9228, 0.8476, 0.7744, 0.7031, 0.6337, 0.5663, 0.5009, 0.4374, 0.3759, 0.3163, 0.2587, 0.2031, 0.1494, 0.0976, 0.0478, 0.0]  # where each band starts, from sprites.py
def monkey(p, x, y, w, poses, mo="#7a2415"):
    """the macaque. poses are pictures stacked on each other (tools/motion.js shows one at a time); the eyes and the mouth are paper and move"""
    k = w / 568; e = round(62 * k)
    return gp(p, x, y, w, 688 * k, "".join(img(f"{p}-{n}", f"mk_{n}", 0, 0, w, "" if i == 0 else "opacity:0;") for i, n in enumerate(poses)) + eye(p + "a", 230 * k, 212 * k, e) + eye(p + "b", 318 * k, 212 * k, e) + oval(p + "-mo", 274 * k, 292 * k, round(56 * k), round(38 * k), mo, 3), "transform-origin:50% 96%;")
def hill(p, x, y, w, col=True, ex=""):
    """the limestone hill, with its 272 painted steps as a second picture on top, so they can be painted from the bottom up"""
    k = w / 1268
    return gp(p, x, y, w, w, img(p + "-h", "hill", 0, 0, w) + (img(p + "-s", "stair", 424 * k, 680 * k, 460 * k) if col else ""), f"transform-origin:50% 100%;{ex}")
SX = lambda x, w: x + 654 / 1268 * w  # the middle of the stairs
def facade(i, x, y, w, h, n, back=False):
    e = f'<i class="fu" style="background:rgba(22,16,10,.32);transform:translate(10px,12px)"></i><i class="fu" style="background:#fbf6ea"></i>'
    return gp(i, x, y, w, h, e + f'<i class="fu" id="{i}-f" style="inset:10px;background-image:url(assets/img/bld{n}.webp);background-size:350px 700px"></i><i class="fu" id="{i}-b" style="inset:10px;opacity:0;background-image:url(assets/img/p_kraft.webp)"></i>', "transform-origin:0% 60%;")
YEL = ("mustard", "red", "mustard", "cream", "mustard", "kraft")
rect = lambda i, x, y, w, h, bg, ex="", sh=False: cut(i, x, y, w, h, [(0, 0), (w, 0), (w, h), (0, h)], bg, ex, sh)

# 1. hook: the front of a condo comes off, and there is a hill in it ---------------------------------------------------------------------
TX, TY, TW, TH = 170, 740, 740, 960
s1 = scene("s1", "sky", f"""{cloud("cl10", -90, 640, 380)}{cloud("cl11", 800, 560, 400)}{block("bk10", -40, 1010, 210, 700, 0, 50)}{block("bk11", 930, 920, 230, 790, 5, 70)}{ground("g1", "leaf", 1690)}
{gp("tw1", TX, TY, TW, TH, f'<i class="fu" style="background:rgba(22,16,10,.32);transform:translate(12px,14px)"></i><i class="fu" style="background:#fbf6ea"></i>' + rect("tw1i", 14, 14, TW - 28, TH - 14, "ink") + "".join(f'<i class="mo" style="left:14px;top:{TH - 160 * n}px;width:{TW - 28}px;height:9px;background:#3a4046"></i>' for n in range(1, 6)), "transform-origin:50% 100%;")}
{hill("hl1", 130, 880, 820)}{monkey("mk1", 424, 716, 230, ("wave", "cheer"))}
{facade("fc1", TX, TY, TW, TH, 4)}{gp("hd1", TX + TW - 200, 1180, 1200, 300, cut("hd1c", 330, 60, 900, 170, [(0, 0), (900, 0), (900, 170), (0, 170)], "teal") + img("hd1i", "h_L", 40, -70, 250, "transform:rotate(90deg);"), "transform-origin:10% 50%;")}
{strip("h1a", "THERE’S A", 104, 262, 92, "cream", pad=(26, 6, 26, 14))}{strip("h1b", "BATU CAVES", 104, 372, 158, "mustard", pad=(32, 8, 32, 24))}{strip("h1c", "INSIDE YOUR CONDO", 104, 560, 98, "red", CREAM, pad=(28, 6, 28, 16))}""")

# 2. the real one: 272 steps, painted from the bottom up -------------------------------------------------------------------------------------
HW = 1200; HX = SX(0, HW)
s2 = scene("s2", "sky", f"""{cloud("cl20", -120, 560, 420)}{cloud("cl21", 800, 470, 460)}{hill("hl2", 540 - HX, 500, HW)}{ground("g2", "leaf", 1672)}
{"".join(pawn(f"pn2{n}", 540 - 26, 1600, 52, YEL[n % 6]) for n in range(9))}{monkey("mk2", 40, 1330, 310, ("stand", "up", "point"))}
{strip("h2a", "THE REAL ONE", 104, 262, 104, "cream", pad=(28, 6, 28, 16))}{strip("h2b", "272", 104, 392, 210, "red", CREAM, pad=(34, 8, 34, 30), w=352, align="left")}{strip("h2c", "STEPS", 474, 470, 128, "mustard", pad=(28, 8, 28, 18))}""")

# 3. Thaipusam: night, a full moon, and people going up. No jokes and no monkey in this one ------------------------------------------------------
def climb(p, x, w, y):   # where the crowd stands: three lanes, 13 rows, smaller towards the top. tools/motion.js moves each row up into the next
    out = []
    for r in range(13):
        for l in range(3): out.append(pawn(f"{p}{r}_{l}", 0, 0, 60, YEL[(r * 2 + l * 3) % 6]))
    return "".join(out)
lampat = [(s, n) for n in range(7) for s in (-1, 1)]
def lampxy(s, n): f = n / 6.4; return 540 + s * (250 - 150 * f), 1660 - 470 * f - 40 * n * (1 - f) * .2, 86 - 46 * f
s3 = scene("s3", "navy", f"""{"".join(f'<i class="mo" style="left:{x}px;top:{y}px;width:{q}px;height:{q}px;border-radius:50%;background:#fbf0cf"></i>' for x, y, q in ((80, 700, 7), (210, 860, 6), (330, 640, 8), (900, 1010, 7), (1010, 690, 6), (120, 1000, 8), (980, 880, 8), (640, 610, 6)))}
{gp("mn3", 700, 600, 300, 300, img("mn3i", "moon", 0, 0, 300), "transform-origin:50% 50%;")}{hill("hl3", 540 - HX, 560, HW, ex="filter:brightness(.62) saturate(.85);")}{ground("g3", "ink", 1716)}
{"".join(gp(f"lp3{i}", x - w / 2, y - w * .7, w, w, img(f"lp3{i}i", "lamp", 0, 0, round(w)), "transform-origin:50% 90%;") for i, (x, y, w) in enumerate(lampxy(s, n) for s, n in lampat))}{climb("cr3_", 540, HW, 1730)}
{strip("h3a", "THAIPUSAM", 104, 262, 158, "mustard", pad=(32, 8, 32, 24))}{strip("h3b", "SINCE 1892", 104, 456, 120, "red", CREAM, pad=(28, 8, 28, 18))}
{strip("h3c", "A BLESSED", 104, 262, 104, "cream", pad=(28, 6, 28, 16))}{strip("h3d", "THAIPUSAM", 104, 388, 158, "mustard", pad=(32, 8, 32, 24))}{strip("h3e", "TO EVERYONE MAKING THE CLIMB", 104, 584, 66, "red", CREAM, pad=(24, 6, 24, 12))}""")

# 4. one step, by law ----------------------------------------------------------------------------------------------------------------------------------
CM, GY = 24, 1650  # 24 px to a centimetre; the ground
s4 = scene("s4", "mustard", f"""{img("cd4", "bld4", 30, GY - 790, 400, "transform-origin:50% 100%;")}{gp("sp4", 560, GY - 30 * CM, 640, 30 * CM, rect("sp4a", 0, 0, 640, 30 * CM, "red", sh=True) + rect("sp4b", -26, 0, 666, 42, "cream", sh=True) + "".join(f'<i class="mo" style="left:{x}px;top:42px;width:7px;height:{30 * CM - 42}px;background:#b33a1c"></i>' for x in (190, 400)), "transform-origin:50% 100%;")}
{gp("rl4", 410, GY - 906 * .8 - 11, 126, 752, img("rl4i", "ruler", 0, 0, 126), "transform-origin:50% 100%;")}{ground("g4", "ink", GY)}
{monkey("mk4", 40, GY - 440, 360, ("stand", "cheer", "point"))}<svg id="ln4" class="ov" viewBox="0 0 1080 1920">{ink("ln4a", f"M414 {GY - 18 * CM}H800", INK, 12)}</svg>
{gp("fs4", 640, -900, 380, 1100, cut("fs4c", 66, 0, 250, 700, [(0, 0), (250, 0), (250, 700), (0, 700)], "teal") + img("fs4i", "h_fist", 0, 640, 380), "transform-origin:50% 100%;")}
{gp("st4", 600, 1380, 420, 170, cut("st4p", 0, 0, 420, 162, [(2, 4), (416, 0), (420, 158), (0, 162)], "cream") + f'<i class="fu" style="inset:12px 12px 20px 12px;border:9px solid #bf3413"></i>' + PP("BY LAW", 0, 24, 112, "#bf3413", "width:420px;text-align:center"), "transform-origin:50% 50%;")}
{strip("h4a", "ONE STEP", 104, 262, 112, "cream", pad=(28, 8, 28, 18))}{strip("h4b", "18 CM MAX", 104, 398, 170, "red", CREAM, pad=(34, 8, 34, 26))}""")

# 5. one floor: 17 steps, one at a time -------------------------------------------------------------------------------------------------------------------
BX, BW, BH, BG = 96, 45, 36, 1610
s5 = scene("s5", "teal", f"""{rect("sl5", BX + 17 * BW, BG - 17 * BH, 400, 44, "cream", sh=True)}{"".join(gp(f"ba5{n}", BX + n * BW, BG - (n + 1) * BH, BW + 1, (n + 1) * BH, f'<i class="fu" style="background:{BAND[n % 8]}"></i><i class="fu" style="height:9px;bottom:auto;background:#fff8e6"></i><i class="fu" style="left:auto;width:3px;background:rgba(22,16,10,.28)"></i>' + PP(str(n + 1), 0, BH * (n + 1) - 34 if n == 0 else 16, 25 if n < 9 else 23, INK, f"width:{BW}px;text-align:center").replace("<b ", "<b data-layout-allow-occlusion "), "transform-origin:50% 100%;") for n in range(17))}
{ground("g5", "ink", BG)}<svg id="dm5" class="ov" viewBox="0 0 1080 1920">{ink("dm5a", f"M930 {BG - 6}V{BG - 17 * BH + 60}M908 {BG - 30}L930 {BG - 6}L952 {BG - 30}M908 {BG - 17 * BH + 84}L930 {BG - 17 * BH + 60}L952 {BG - 17 * BH + 84}", CREAM, 11)}</svg>{strip("t5", "3 M", 862, 1330, 88, "cream", pad=(22, 6, 22, 14))}
{monkey("mk5", BX - 80, BG - 262, 210, ("run0", "run1", "cheer"))}
{strip("h5a", "1 FLOOR", 104, 262, 130, "cream", pad=(30, 8, 30, 20))}{strip("h5b", "= 17 STEPS", 104, 420, 170, "red", CREAM, pad=(34, 8, 34, 26))}""")

# 6. the steps of the hill become the staircase of a condo, one band a floor -----------------------------------------------------------------------------------
FH, FY, FX, FW, RB = 60, 1690, 480, 520, 960
def band(n):
    a, b = YB[n + 1], YB[n]; h = (b - a) * RB
    return gp(f"bn6{n}", 60, FY - RB + a * RB, 330, h, f'<i class="fu" style="background-image:url(assets/img/stair.webp);background-size:330px {RB}px;background-position:0 -{a * RB:.1f}px"></i>', "transform-origin:50% 50%;")
s6 = scene("s6", "blue", f"""{cloud("cl60", 700, 520, 420)}{hill("hl6", -30, 1210, 490)}{"".join(band(n) for n in range(16))}
{"".join(gp(f"fr6{n}", FX, FY - (n + 1) * FH, FW, FH, rect(f"fr6{n}a", 0, 0, FW, FH, "ink") + f'<i class="mo" style="left:-8px;top:{FH - 7}px;width:{FW + 16}px;height:7px;background:{CREAM}"></i><i class="mo" style="left:-8px;top:0;width:10px;height:{FH}px;background:{CREAM}"></i><i class="mo" style="left:{FW - 2}px;top:0;width:10px;height:{FH}px;background:{CREAM}"></i>' + img(f"fr6{n}f", f"fl{n:02d}", 4, -32 + (FH - 60), 460) + PP(str(n + 1), FW - 62, 13, 32, CREAM, "width:56px;text-align:center"), "transform-origin:50% 100%;") for n in range(16))}
{ground("g6", "leaf", FY - 4)}{monkey("mk6", 640, FY - 214, 180, ("run0", "run1", "cheer", "stand"))}
{strip("h6a", "16 FLOORS UP", 104, 262, 110, "cream", pad=(28, 8, 28, 18))}{strip("h6b", "272", 104, 398, 190, "red", CREAM, pad=(32, 8, 32, 28), w=320)}{strip("h6c", "AGAIN.", 440, 464, 124, "mustard", pad=(28, 8, 28, 18))}""")

# 7. the fire staircase, and the lift ------------------------------------------------------------------------------------------------------------------------------
def well(p, x, y, w, h):   # what is behind the door: the stairs, going down
    f = "".join(img(f"{p}f{n}", f"fl{n * 2 + n % 2:02d}", -30, h * .16 + n * h * .235, round(w * 1.18)) for n in range(4))
    return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;overflow:hidden;background:#17191b">{f}</div>'
exitsign = lambda i, x, y: gp(i, x, y, 330, 104, rect(i + "a", 0, 0, 330, 96, "leaf", sh=True) + PP("KELUAR", 0, 15, 66, CREAM, "width:330px;text-align:center"), "transform-origin:50% 0;")
s7 = scene("s7", "kraft", f"""{ground("g7", "ink", 1590)}{gp("lf7", 70, 790, 420, 810, rect("lf7a", 0, 0, 420, 810, "cream", sh=True) + rect("lf7b", 34, 34, 176, 776, "sky") + rect("lf7c", 212, 34, 176, 776, "sky") + f'<i class="mo" style="left:206px;top:34px;width:8px;height:776px"></i>')}
{gp("dp7", 200, 690, 160, 90, rect("dp7a", 0, 0, 160, 86, "ink", sh=True) + PP("16", 0, 10, 62, MUST, "width:160px;text-align:center", "dp7t"))}{well("wl7", 604, 812, 386, 786)}{exitsign("ex7", 632, 676)}
{gp("dr7", 584, 798, 426, 806, img("dr7i", "door", 0, 0, 426), "transform-origin:3% 50%;")}
{gp("oo7", 88, 1000, 384, 150, rect("oo7a", 0, 0, 384, 142, "mustard", sh=True) + PP("OUT OF ORDER", 0, 40, 66, INK, "width:384px;text-align:center"), "transform-origin:50% 50%;")}
{monkey("mk7", 330, 1216, 330, ("bags",)).replace("height:400px", "height:423px")}
{strip("h7a", "YOUR FIRE", 104, 262, 104, "cream", pad=(28, 6, 28, 16))}{strip("h7b", "STAIRCASE", 104, 388, 150, "red", CREAM, pad=(32, 8, 32, 22))}{strip("h7c", "LIFT STOPS?", 104, 262, 124, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h7d", "YOUR WAY HOME", 104, 410, 124, "mustard", pad=(30, 8, 30, 18))}""")

# 8. two checks before you buy ---------------------------------------------------------------------------------------------------------------------------------------
tick = lambda i, x, y, s=1: f'<svg id="{i}s" class="ov" viewBox="0 0 1080 1920">{ink(i, f"M{x} {y}l{34 * s} {38 * s}l{66 * s} {-92 * s}", "#2f7d3c", 24)}</svg>'
s8 = scene("s8", "sky", f"""{ground("g8", "kraft", 1600)}{rect("fm8", 146, 700, 528, 916, "cream", sh=True)}{well("wl8", 180, 728, 446, 886)}{gp("dr8", 164, 720, 492, 896, img("dr8i", "door", 0, 0, 480), "transform-origin:3% 50%;")}{img("cl8", "closer", 180, 690, 210)}
{monkey("mk8", 660, 1130, 390, ("point", "cheer", "stand"))}
{strip("h8a", "BEFORE YOU BUY", 104, 262, 104, "cream", pad=(28, 6, 28, 16)).replace("<b ", "<b data-layout-allow-overflow data-layout-allow-occlusion ")}{strip("h8b", "OPEN THAT DOOR", 104, 388, 132, "red", CREAM, pad=(30, 8, 30, 20))}{strip("h8c", "1. IT SHUTS", 104, 262, 124, "cream", pad=(28, 8, 28, 18))}{strip("h8d", "BY ITSELF", 104, 410, 140, "mustard", pad=(30, 8, 30, 20))}{tick("tk8", 700, 510)}""")
J = [("rack", 90, 1096, 300), ("bike", 356, 958, 400), ("box", 690, 960, 230), ("pot", 860, 760, 190)]
def bigsteps(p, y0, c):   # a wide flight, close up: seven treads
    return "".join(rect(f"{p}{n}", -60 + n * 168, y0 - n * 96, 1300, 900, "ink", "z-index:0;") + f'<i class="mo" id="{p}c{n}" style="left:{-60 + n * 168}px;top:{y0 - n * 96}px;width:1300px;height:96px;background:{BAND[(n + c) % 8]}"></i><i class="mo" style="left:{-60 + n * 168}px;top:{y0 - n * 96}px;width:1300px;height:20px;background:#fff8e6"></i>' for n in range(8))
s11 = scene("s11", "cream", f"""{bigsteps("bs", 1500, 0)}{"".join(gp(f"jk{n}", x, y, w, w, img(f"jk{n}i", s, 0, 0, w), "transform-origin:50% 90%;") for n, (s, x, y, w) in enumerate((("rack", 60, 1078, 330), ("bike", 330, 936, 420), ("box", 690, 876, 260), ("pot", 880, 646, 210))))}
{gp("sw11", 1100, 800, 1100, 460, cut("sw11c", 400, 84, 1900, 220, [(0, 0), (1900, 0), (1900, 220), (0, 220)], "teal") + img("sw11i", "h_L", 20, -80, 330, "transform:rotate(90deg);"), "transform-origin:50% 50%;")}
{strip("h11a", "2. NOTHING", 104, 262, 124, "cream", pad=(28, 8, 28, 18))}{strip("h11b", "ON THE STAIRS", 104, 410, 140, "mustard", pad=(30, 8, 30, 20))}{tick("tk11", 925, 520)}""")

# 9. the train ----------------------------------------------------------------------------------------------------------------------------------------------------------
STOPS = [("SENTUL", ""), ("BATU", "KENTONMEN"), ("KAMPUNG", "BATU"), ("TAMAN", "WAHYU"), ("BATU", "CAVES")]
route = gp("rt9", 60, 620, 960, 190, cut("rt9p", 0, 0, 960, 180, [(4, 6), (480, 0), (956, 5), (960, 174), (470, 180), (0, 175)], "cream") + f'<i class="mo" style="left:96px;top:56px;width:768px;height:14px;background:{BLUE}"></i>' + "".join(f'<i class="mo" style="left:{96 + n * 192 - 21}px;top:42px;width:42px;height:42px;border-radius:50%;border:9px solid {BLUE};background:{CREAM}"></i><b class="pp" style="left:{96 + n * 192 - 96}px;top:96px;width:192px;font:700 27px/1.08 LibreFranklin;text-align:center;letter-spacing:-.4px">{a}<br>{b}</b>' for n, (a, b) in enumerate(STOPS)) + f'<i id="rd9" class="mo" style="left:77px;top:44px;width:38px;height:38px;border-radius:50%;background:{RED}"></i>', "transform-origin:50% 50%;")
TRW = 1130
s9 = scene("s9", "sky", f"""{cloud("cl90", -100, 840, 380)}{hill("hl9", 380, 830, 800)}{ground("g9", "leaf", 1590)}{rect("pt9", -80, 1560, 1260, 60, "cream", sh=True)}
{rect("po9", 110, 900, 24, 680, "ink")}{rect("po8", 430, 900, 24, 680, "ink")}{gp("sg9", 60, 880, 450, 150, rect("sg9a", 0, 0, 450, 140, "blue", sh=True) + f'<i class="fu" style="inset:9px 9px 19px 9px;border:6px solid {CREAM}"></i>' + PP("BATU CAVES", 0, 28, 84, CREAM, "width:450px;text-align:center"), "transform-origin:50% 0;")}
{gp("tr9", -120, 1310, TRW, TRW * 358 / 1518, img("tr9i", "train", 0, 0, TRW) + gp("mk9", 848, 40, 92, 90, img("mk9i", "mk_head", 0, 0, 92) + eye("mk9a", 35, 47, 20) + eye("mk9b", 58, 47, 20)), "transform-origin:50% 100%;")}{rect("rl9", -80, 1572, 1260, 22, "ink")}
{route}{strip("h9a", "NEAR THE", 104, 262, 104, "cream", pad=(28, 6, 28, 16))}{strip("h9b", "REAL ONE?", 104, 388, 150, "mustard", pad=(32, 8, 32, 22))}{strip("h9c", "THE TRAIN STOPS", 104, 262, 104, "cream", pad=(28, 6, 28, 16))}{strip("h9d", "AT THE HILL", 104, 388, 150, "red", CREAM, pad=(32, 8, 32, 22))}""")

# 10. comment: four letters, four steps ------------------------------------------------------------------------------------------------------------------------------------------
s10 = scene("s10", "red", f"""{ground("g10", "ink", 1700)}{cut("bu10", 74, 500, 932, 690, [(10, 8), (450, 0), (922, 10), (932, 560), (330, 564), (200, 690), (216, 566), (0, 560)], "cream")}
{"".join(gp(f"lt10{n}", 128 + n * 204, 720 - n * 48, 200, 160 + n * 48, f'<i class="fu" style="background:{BAND[(0, 2, 4, 5)[n]]}"></i><i class="fu" style="height:14px;bottom:auto;background:#fff8e6"></i>' + PP(c, 0, 22, 150, CREAM if n != 1 else INK, "width:200px;text-align:center"), "transform-origin:50% 100%;") for n, c in enumerate("BATU"))}
{note("n10a", "Sentul · Titiwangsa · Jalan Kuching", 122, 904, 64, INK)}{note("n10b", "from 635 to 1,442 sq ft", 122, 974, 64, "#bf3413")}
{strip("c10a", "COMMENT", 104, 278, 170, "ink", CREAM, pad=(30, 8, 30, 22))}{monkey("mk10", 70, 1280, 380, ("wave", "stand", "cheer"))}
{gp("hn10", 660, 1290, 290, 1300, cut("hn10c", 10, 540, 270, 900, [(0, 0), (270, 0), (270, 900), (0, 900)], "teal") + img("hn10h", "h_point", 0, 0, 290))}""")

order = [s2, s4, s5, s6, s7, s8, s11, s9, s10, s3, s1]  # tools/motion.js puts each new sheet on top of the last one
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
BREAKS = {"vo01": [-7], "vo02": [5, -2], "vo03": [5, 2, -2], "vo04": [3, 2, 2, 4, 2], "vo05": [-5, -2], "vo06": [-4, -1], "vo07": [-4, 5, -4], "vo08": [4, 3, -5, 3, -3], "vo09": [6, 4, -3], "vo10": [-2, 3, 3, 4], "vo11": [-4, -5]}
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
    <div id="ill0" class="clip il" data-start="2.98" data-duration="3.45" data-track-index="1">Batu Caves, Selangor. About<br>13 km north of central KL.</div>
    <div id="ill1" class="clip il" data-start="6.86" data-duration="3.6" data-track-index="1">First on foot. Wooden steps came<br>in 1920, concrete ones in 1940.</div>
    <div id="ill2" class="clip il" data-start="10.92" data-duration="4.3" data-track-index="1">Uniform Building By-Laws, 106:<br>a rise of 180 mm at most.</div>
    <div id="ill3" class="clip il" data-start="15.62" data-duration="2.5" data-track-index="1">3 m, floor to floor: our example.<br>Taller floors need more steps.</div>
    <div id="ill4" class="clip il" data-start="18.52" data-duration="3.2" data-track-index="1">1 colour = 17 steps = 1 floor.<br>16 × 17 = 272.</div>
    <div id="ill5" class="clip il" data-start="22.14" data-duration="3.8" data-track-index="1">In a fire, take the stairs,<br>never the lift.</div>
    <div id="ill6" class="clip il" data-start="26.34" data-duration="5.2" data-track-index="1">Fire doors need door closers<br>(by-law 164). Try it yourself.</div>
    <div id="ill7" class="clip il" data-start="31.98" data-duration="3.2" data-track-index="1">KTM Komuter, Batu Caves branch.<br>First station here: 1905.</div>
    <div id="ill8" class="clip il" data-start="35.58" data-duration="3.4" data-track-index="1">As listed on senanghomes.com,<br>December 2026.</div>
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
    <title>There’s a Batu Caves inside your condo</title>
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
