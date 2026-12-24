#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 34.9
START = {"vo01": .10, "vo02": 1.70, "vo03": 4.10, "vo04": 8.50, "vo05": 12.35, "vo06": 14.45, "vo07": 20.20, "vo08": 24.10, "vo09": 27.05, "vo10": 29.60, "vo11": 32.55}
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

# the cast, as paper dolls with a brick for a head. Sleeves turn at the shoulder ---------------------------------------------------
DOLL = json.loads((R / "tools/props/dolls.json").read_text())
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
gp = lambda i, x, y, w, h, body, ex="": f'<div id="{i}" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{ex}">{body}</div>'
rules = lambda x, y, n, w, gap=30: "".join(f'<i class="rl" style="left:{x}px;top:{y + k * gap}px;width:{w * (1 if k % 3 else .8):.0f}px"></i>' for k in range(n))
def eye(i, cx, cy, d):
    """a paper eye. tools/motion.js moves the pupil (-pu) and the lid (-lid)"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px"><i id="{i}-pu" style="left:{d * .24:.1f}px;top:{d * .24:.1f}px;width:{d * .40:.1f}px;height:{d * .40:.1f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def oval(i, cx, cy, w, h, c="#121416", rim=7): return f'<div id="{i}" class="gp" style="left:{cx - w / 2:.0f}px;top:{cy - h / 2:.0f}px;width:{w}px;height:{h}px;border-radius:50%;background:{c};border:{rim}px solid {CREAM}"></div>'
def sleeve(i, n, sx, sy, flip=False, hw=104):
    """a sleeve hung by its shoulder at (sx, sy). tools/motion.js turns it: 0 hangs straight down, minus swings it to the right"""
    m = DOLL[n]; hh = round(hw * 294 / 222)
    return gp(i, sx - m["px"], sy - m["py"], m["w"], m["py"] + m["len"] + hh, img(i + "h", "h_fist", m["px"] - hw / 2 + 4, m["py"] + m["len"] - 12, hw, "transform:scaleX(-1);" if flip else "") + img(i + "s", n, 0, 0, m["w"]), f'transform-origin:{m["px"]}px {m["py"]}px;')
def fruit(p, x, y, w, face=True):
    """a sentul fruit, whole, with a face"""
    h = w * 703 / 604
    return gp(p, x, y, w, h, img(p + "-i", "santol", 0, 0, w) + (eye(p + "a", w * .34, h * .56, round(w * .19)) + eye(p + "b", w * .62, h * .56, round(w * .19)) + oval(p + "-mo", w * .48, h * .78, round(w * .17), round(w * .11), rim=5) if face else ""), "transform-origin:50% 60%;")
def loco(p, x, y, w):
    """the front of a steam engine, with a face on its boiler"""
    h = w * 1063 / 769
    return gp(p, x, y, w, h, img(p + "-i", "loco", 0, 0, w) + eye(p + "a", w * .355, h * .46, round(w * .19)) + eye(p + "b", w * .60, h * .46, round(w * .19)) + oval(p + "-mo", w * .48, h * .625, round(w * .17), round(w * .10), "#e4512b"), "transform-origin:50% 100%;")
def man(p, x, y, k, who):
    """who: t = team fruit (teal coat, a fruit for a head), r = team dust (red coat, an engine for a head). (x, y) is the top left of a 520 x 1500 box, scaled by k"""
    X, Y = 22, 412
    leg = lambda n: cut(f"{p}-s{n}", X + (252 if n else 44), Y + 1000, 178, 66, [(10, 0), (112, 0), (172, 34), (178, 66), (4, 66)] if n else [(168, 0), (66, 0), (6, 34), (0, 66), (174, 66)], "ink", shadow=False) + cut(f"{p}-g{n}", X + 112 + n * 132, Y + 470, 116, 548, [(0, 0), (116, 0), (108, 548), (8, 548)], "kraft" if who == "t" else "cream", shadow=False)
    head = gp(p + "-head", 0, 0, 520, 440, fruit(p + "k", 70, -10, 370) if who == "t" else loco(p + "k", 96, -44, 340))
    shirt = cut(p + "-sh", X + 196, Y + 8, 90, 210, [(0, 0), (90, 0), (72, 90), (48, 210), (20, 90)], "cream", shadow=False) + cut(p + "-bw", X + 192, Y + 14, 98, 48, [(0, 0), (40, 16), (58, 16), (98, 0), (98, 48), (58, 32), (40, 32), (0, 48)], "blue" if who == "r" else "red", shadow=False)
    body = leg(0) + leg(1) + sleeve(p + "-al", f"tail{who}_l", X + 87, Y + 102) + sleeve(p + "-ar", f"tail{who}_r", X + 422, Y + 102, True) + img(p + "-b", f"tail{who}_b", X, Y, 475) + shirt + head
    return gp(p, x, y, 520 * k, 1500 * k, f'<div class="gp" style="left:0;top:0;width:520px;height:1500px;transform-origin:0 0;transform:scale({k})">{body}</div>')
def smoke(p, x, y, w): return f'<div id="{p}" class="gp" style="left:{x - w / 2:.0f}px;top:{y - w * 2.77:.0f}px;width:{w}px;height:{w * 2.77:.0f}px">' + "".join(img(f"{p}{n}", f"sm{n}", 0, 0, w) for n in range(3)) + "</div>"
def block(i, x, y, w, h, n, roof):
    """a condo: a printed facade cut out with a white scissor edge"""
    e = [(0, roof), (w * .3, roof), (w * .3, 0), (w * .7, 0), (w * .7, roof), (w, roof), (w, h), (0, h)]; p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in e) + ")"
    return gp(i, x, y, w, h, f'<i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(9px,10px)"></i><i class="fu" style="clip-path:{p};background:#fbf6ea"></i><i class="fu" style="inset:9px 9px 0 9px;clip-path:polygon(' + ",".join(f"{max(0, min(a, w) - (9 if a else 0) - (9 if a == w else 0)):.0f}px {b:.0f}px" for a, b in e) + f');background-image:url(assets/img/bld{n}.webp);background-size:340px 680px"></i>', "transform-origin:50% 100%;")
WX, WY, WW = 102, 640, 148  # SENTUL, one letter to a fruit
def word(p):
    h = WW * 703 / 604
    return "".join(gp(f"{p}{k}", WX + k * (WW - 2), WY, WW, h, img(f"{p}{k}i", "santol", 0, 0, WW) + PP(c, 0, 62, 98, INK, f"width:{WW - 6}px;text-align:center")) for k, c in enumerate("SENTUL"))
def pawn(i, x, y, w, bg):
    """one of the crowd: a head and two shoulders"""
    r = w * .27; h = w * 1.25
    return cut(i, x, y, round(w), round(h), [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(6)] + [(w * .68, r * 1.95), (w * .95, r * 2.5), (w, h), (0, h), (w * .05, r * 2.5), (w * .32, r * 1.95)] + [(w / 2 + r * math.sin(a / 14 * 6.283), r + 2 - r * math.cos(a / 14 * 6.283)) for a in range(9, 14)], bg)
def tree(p, n, x, y, w, spots):
    """a sentul tree: the paper tree from the Bangsar film with yellow fruit pinned on. spots are fractions of the picture"""
    h = w * {0: 827 / 464, 1: 836 / 412, 2: 871 / 458}[n]
    return gp(p, x, y, w, h, img(p + "-i", f"tree{n}", 0, 0, w) + "".join(img(f"{p}-f{k}", "santol", a * w - w * .065, b * h - w * .065, round(w * .13)) for k, (a, b) in enumerate(spots)), "transform-origin:50% 96%;")
SP = {0: [(.22, .16), (.42, .10), (.55, .24), (.30, .30), (.78, .22), (.42, .38)], 1: [(.25, .12), (.58, .09), (.78, .18), (.40, .24), (.20, .30), (.62, .34), (.38, .40)], 2: [(.48, .08), (.72, .13), (.30, .20), (.55, .24), (.14, .32), (.80, .34), (.45, .39)]}

# 1. hook: a hungry gentleman bites the station sign ---------------------------------------------------------------------------------------
SW, SH, R1 = 640, 262, 296
def bite():
    out = []
    for k in range(41):
        a = math.pi * (.5 + k / 40); q = 196 + 16 * abs(math.sin(a * 6)); x, y = 664 + q * math.cos(a), SH / 2 + q * math.sin(a) * 1.02
        if -1 <= y <= SH + 1: out.append((min(x, SW), max(0, min(SH, y))))
    return [(0, 0)] + sorted(out, key=lambda q: q[1]) + [(0, SH)]
def signp(i, pts):
    p = "polygon(" + ", ".join(f"{a:.0f}px {b:.0f}px" for a, b in pts) + ")"
    return gp(i, 0, 0, SW, SH, f'<i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(9px,12px)"></i><div class="fu" style="clip-path:{p};background-image:url(assets/img/p_blue.webp);background-size:1300px 2140px"><i class="fu" style="inset:12px;border:8px solid {CREAM}"></i>{PP("SENTUL", 0, 20, 206, CREAM, f"width:{SW}px;text-align:center")}</div>').replace("<div ", "<div data-layout-allow-overlap data-layout-allow-occlusion ", 1)
half = lambda up: [(R1 + R1 * math.cos(math.pi * (1 + k / 24) if up else math.pi * (1 - k / 24)), (R1 if up else 0) + R1 * math.sin(math.pi * (1 + k / 24) if up else math.pi * (1 - k / 24))) for k in range(25)]
teeth = lambda up: "".join(cut(f"th{'u' if up else 'd'}{n}", 26 + n * 54, (R1 - 8) if up else -40, 50, 48, [(2, 0), (48, 0), (42, 42), (25, 48), (8, 42)] if up else [(8, 6), (25, 0), (42, 6), (48, 48), (2, 48)], "cream", shadow=False) for n in range(5))
GY1 = 330  # the hinge line of the jaws inside the gentleman's box
gent = gp("ch1", 520, 560, 660, 1500, cut("chg0", 206, 1180, 116, 400, [(0, 0), (116, 0), (108, 400), (8, 400)], "kraft", shadow=False) + cut("chg1", 338, 1180, 116, 400, [(0, 0), (116, 0), (108, 400), (8, 400)], "kraft", shadow=False)
    + sleeve("ch1-ar", "tailt_r", 516, 742, True) + img("ch1-b", "tailt_b", 96, 640, 475) + cut("ch1-sh", 292, 648, 90, 210, [(0, 0), (90, 0), (72, 90), (48, 210), (20, 90)], "cream", shadow=False) + cut("ch1-bw", 288, 654, 98, 48, [(0, 0), (40, 16), (58, 16), (98, 0), (98, 48), (58, 32), (40, 32), (0, 48)], "mustard", shadow=False)
    + gp("ch1-hb", 0, 0, 660, 700, f'<i class="mo" style="left:{330 - R1 + 22}px;top:{GY1 - R1 + 22}px;width:{2 * R1 - 44}px;height:{2 * R1 - 44}px;border-radius:50%"></i>'), "transform-origin:50% 80%;")
jaws = gp("cf1", 520, 560, 660, 1500, gp("cf1-hd", 0, 0, 660, 700, gp("jd1", 330 - R1, GY1, 2 * R1, R1, teeth(False) + cut("jd1p", 0, 0, 2 * R1, R1, half(False), "red") + cut("tg1", 90, -34, 250, 60, [(0, 44), (40, 10), (120, 0), (210, 12), (250, 60), (0, 60)], "mustard", shadow=False), f"transform-origin:{R1 + 80}px 0;")
    + gp("ju1", 330 - R1, GY1 - R1, 2 * R1, R1, teeth(True) + cut("nose1", -44, 118, 120, 100, [(110, 0), (30, 40), (0, 84), (30, 100), (110, 92)], "red") + cut("ju1p", 0, 0, 2 * R1, R1, half(True), "red") + eye("chk", 196, 128, 104) + eye("chm", 322, 128, 104) + img("hat1", "bowler", 116, -172, 360), f"transform-origin:{R1 + 80}px {R1}px;")), "transform-origin:50% 80%;")
s1 = scene("s1", "sky", f"""{ground("g1", "leaf", 1690)}{cut("po1", 150, 1000, 34, 760, [(0, 0), (34, 0), (34, 760), (0, 760)], "ink")}{cut("po2", 450, 1000, 34, 760, [(0, 0), (34, 0), (34, 760), (0, 760)], "ink")}{gent}
{gp("sg1", 44, 768, SW, SH, signp("sg1a", [(0, 0), (SW, 0), (SW, SH), (0, SH)]) + signp("sg1b", bite()), "transform-origin:50% 100%;")}
{jaws}{"".join(cut(f"cr1{n}", 640, 890, 40 + n % 3 * 12, 34 + n % 2 * 14, [(0, 8), (22, 0), (44, 16), (30, 40), (6, 32)], "blue", shadow=False) for n in range(8))}
{strip("h1a", "YOU CAN EAT", 104, 270, 128, "cream", pad=(28, 8, 28, 18))}{strip("h1b", "SENTUL.", 104, 430, 184, "mustard", pad=(34, 8, 34, 26))}
{strip("h1c", "IT’S YELLOW.", 104, 262, 104, "mustard", pad=(24, 6, 24, 14))}{strip("h1d", "IT’S SOUR.", 104, 390, 104, "leaf", CREAM, pad=(24, 6, 24, 14))}{strip("h1e", "IT’S SWEET.", 104, 518, 104, "red", CREAM, pad=(24, 6, 24, 14))}
{strip("h1f", "NEXT TIME", 104, 270, 128, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h1g", "YOU’RE HUNGRY…", 104, 430, 118, "cream", pad=(28, 8, 28, 18))}""")

# 2. it is a fruit ------------------------------------------------------------------------------------------------------------------------------
s2 = scene("s2", "forest", f"""{ground("g2", "leaf", 1480)}{"".join(img(f"g2{n}", "santol", x, y, w) for n, (x, y, w) in enumerate(((-70, 1470, 300), (800, 1440, 330), (170, 1560, 330), (500, 1590, 360))))}{fruit("f2", 84, 636, 452)}{gp("hf2", 556, 690, 430, 438, img("hf2i", "santolh", 0, 0, 430), "transform-origin:50% 50%;")}
{note("n2", "soft and white inside", 300, 1290, 88, CREAM)}<svg id="ar2" class="ov" viewBox="0 0 1080 1920">{ink("ar2a", "M850 1284C880 1240 870 1190 822 1130M806 1166L818 1124L856 1144", CREAM, 11)}</svg>
{strip("h2a", "SENTUL IS", 104, 270, 120, "cream", pad=(28, 8, 28, 18))}{strip("h2b", "A FRUIT.", 104, 416, 176, "mustard", pad=(34, 8, 34, 26))}""")

# 3. a tree as tall as ten floors: the block is drawn floor by floor -------------------------------------------------------------------------------
FH = 92
s3 = scene("s3", "mustard", f"""{ground("g3", "ink", 1600)}{tree("t3", 1, 60, 662, 468, SP[1])}{pawn("pa3", 424, 1526, 66, "blue")}{pawn("pb3", 504, 1544, 52, "red")}
{"".join(gp(f"fl3{n}", 588, 1520 - n * FH, 350, FH + 8, cut(f"fl3{n}p", 0, 0, 350, FH + 6, [(0, 0), (350, 0), (350, FH + 6), (0, FH + 6)], ("cream", "sky")[n % 2]) + PP(str(n + 1), 272, 16, 64, "#bf3413", "width:60px;text-align:center") + "".join(f'<i class="mo" style="left:{26 + k * 78}px;top:18px;width:54px;height:58px;background:{BLUE}"></i>' for k in range(3))) for n in range(10))}
{strip("h3a", "AS TALL AS", 104, 270, 112, "cream", pad=(28, 8, 28, 18))}{strip("h3b", "10 FLOORS", 104, 408, 164, "red", CREAM, pad=(32, 8, 32, 24))}""")

# 4. the name falls out of the trees ------------------------------------------------------------------------------------------------------------------
s4 = scene("s4", "sky", f"""{cut("g4", -80, 1090, 1260, 900, rag(1260) + [(1260, 900), (0, 900)], "leaf")}{tree("t40", 0, -50, 566, 330, SP[0])}{tree("t41", 1, 190, 540, 300, SP[1])}{tree("t42", 2, 420, 548, 310, SP[2])}{tree("t43", 1, 640, 540, 300, SP[1])}{tree("t44", 0, 840, 566, 330, SP[0])}
{tree("t45", 2, -70, 1130, 420, SP[2])}{tree("t46", 0, 720, 1150, 430, SP[0])}
{gp("w4w", 0, 170, 1080, 1920, word("w4"))}
{gp("st4", 236, 1010, 620, 200, cut("st4p", 0, 0, 620, 190, [(2, 4), (616, 0), (620, 186), (0, 190)], "cream") + f'<i class="fu" style="inset:14px 14px 24px 14px;border:10px solid #bf3413"></i>' + PP("PROBABLY.", 0, 28, 132, "#bf3413", "width:620px;text-align:center"), "transform-origin:50% 50%;")}
{strip("h4a", "SO THE NAME", 104, 270, 104, "ink", CREAM, pad=(26, 8, 26, 16))}{strip("h4b", "GREW ON TREES", 104, 398, 128, "mustard", pad=(30, 8, 30, 20))}""")

# 5. the trains ------------------------------------------------------------------------------------------------------------------------------------------
rail = "".join(f'<path d="M{540 - 60 - n * n * 9} {770 + n * n * 11}H{540 + 60 + n * n * 9}" stroke="#7a5a34" stroke-width="{8 + n * 5}"/>' for n in range(11)) + f'<path d="M510 760L170 1960M570 760L910 1960" stroke="{INK}" stroke-width="22"/>'
s5 = scene("s5", "teal", f"""{cut("g5", -80, 760, 1260, 1200, rag(1260) + [(1260, 1200), (0, 1200)], "leaf")}<svg id="rl5" class="ov" viewBox="0 0 1080 1920">{rail}</svg>{tree("t50", 2, 40, 470, 240, SP[2])}{tree("t51", 1, 800, 470, 230, SP[1])}
{loco("lc5", 180, 560, 720)}{tree("t52", 0, -150, 820, 440, SP[0])}{tree("t53", 2, 790, 830, 430, SP[2])}{"".join(cloud(f"cl5{n}", x, y, w) for n, (x, y, w) in enumerate(((390, 0, 300), (390, 0, 300), (390, 0, 300))))}
{strip("h5a", "THEN CAME", 104, 270, 112, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h5b", "THE TRAINS.", 104, 408, 160, "red", CREAM, pad=(32, 8, 32, 24))}""")

# 6. the workshops, 1905 ----------------------------------------------------------------------------------------------------------------------------------
CROWD = [(x0 + n * (w + 6), y, w, ("teal", "cream", "red", "blue", "kraft", "sky", "forest")[(n * 3 + r * 2) % 7]) for r, (y, w, c, x0) in enumerate(((1262, 104, 11, -60), (1356, 118, 10, -30), (1462, 134, 9, -76), (1584, 152, 8, -40), (1724, 176, 7, -96))) for n in range(c)]
s6 = scene("s6", "mustard", f"""{gp("sd6", 30, 634, 1020, 435, img("sd6i", "shed", 0, 0, 1020), "transform-origin:50% 100%;")}{tree("t60", 0, 16, 610, 290, SP[0])}{tree("t61", 2, 770, 590, 290, SP[2])}{loco("lb6", 340, 540, 400)}{loco("la6", 126, 856, 150)}{loco("lc6", 800, 856, 150)}{cut("g6", -80, 1060, 1260, 900, rag(1260) + [(1260, 900), (0, 900)], "ink")}
{"".join(pawn(f"pw{n}", x, y, w, c) for n, (x, y, w, c) in enumerate(CROWD))}{"".join(cloud(f"du6{n}", x, y, w, "kraft") for n, (x, y, w) in enumerate(((-200, 1300, 760), (420, 1270, 820), (-140, 1560, 820), (380, 1590, 860), (120, 900, 700))))}
{strip("h6a", "1905", 104, 270, 230, "ink", CREAM, pad=(36, 10, 36, 32))}{strip("h6b", "5,000 PEOPLE.", 104, 278, 128, "cream", pad=(32, 8, 32, 22))}{strip("h6c", "IN THE DUST.", 104, 436, 104, "red", CREAM, pad=(26, 6, 26, 16))}""")

# 7. or is it Tamil? ----------------------------------------------------------------------------------------------------------------------------------------------
s7 = scene("s7", "kraft", f"""{"".join(cloud(f"cl7{n}", x, y, w, b) for n, (x, y, w, b) in enumerate(((-140, 480, 520, "cream"), (640, 640, 560, "cream"), (-60, 1080, 620, "cream"), (560, 1120, 640, "cream"))))}{cut("g7", -80, 1600, 1260, 420, rag(1260) + [(1260, 420), (0, 420)], "ink")}
{gp("cd7", 150, 620, 780, 400, cut("cd7p", 0, 0, 780, 400, [(0, 5), (390, 0), (776, 4), (780, 394), (380, 400), (3, 395)], "cream").replace("<div ", "<div data-layout-allow-occlusion ", 1) + note("n7a", "“senggul tul”", 74, 34, 136) + note("n7b", "means", 74, 238, 100) + PP("DUST", 330, 200, 180, "#bf3413", "", "rd7"))}
{gp("rk7", 90, 1230, 880, 482, img("rk7i", "rocks", 0, 0, 880) + eye("rka", 392, 300, 92) + eye("rkb", 506, 300, 92) + oval("rk-mo", 450, 384, 80, 44), "transform-origin:50% 100%;")}
{strip("h7a", "OR IS IT", 104, 270, 112, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h7b", "TAMIL?", 104, 408, 170, "cream", pad=(34, 8, 34, 24))}""")

# 8. fruit against dust ---------------------------------------------------------------------------------------------------------------------------------------------
s8 = scene("s8", "blue", f"""{ground("g8", "ink", 1720)}{man("m8", 6, 660, .8, "t")}{man("d8", 606, 660, .8, "r")}
{strip("p8a", "TEAM FRUIT", 40, 1300, 78, "mustard", pad=(22, 6, 22, 12))}{strip("p8b", "TEAM DUST", 628, 1300, 78, "cream", pad=(22, 6, 22, 12))}{"".join(cloud(f"cl8{n}", x, y, w, "cream") for n, (x, y, w) in enumerate(((760, 560, 170), (660, 500, 220))))}
{strip("h8a", "FRUIT?", 104, 270, 190, "mustard", pad=(34, 8, 34, 26))}{strip("h8b", "OR DUST?", 420, 450, 130, "cream", pad=(30, 8, 30, 20))}{strip("h8c", "MOST PEOPLE", 104, 270, 112, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h8d", "SAY FRUIT.", 104, 408, 160, "mustard", pad=(32, 8, 32, 24))}""")

# 9. the workshops closed, the name stayed. The word sits in its own layer, so nothing here can move it ------------------------------------------------------------------
BL = [(-30, 700, 250, 0, 60), (190, 560, 250, 1, 90), (420, 640, 230, 2, 50), (620, 500, 260, 4, 100), (850, 620, 260, 5, 70)]
s9 = scene("s9", "teal", f"""{"".join(block(f"b9{n}", x, y, w, 1760 - y, b, r) for n, (x, y, w, b, r) in enumerate(BL))}{gp("sd9", 30, 1264, 1020, 435, img("sd9i", "shed", 0, 0, 1020) + "".join(cut(f"dr9{n}", 72 + n * 329, 210, 214, 222, [(0, 107), (31, 31), (107, 0), (183, 31), (214, 107), (214, 222), (0, 222)], "kraft", shadow=False) for n in range(3)) + "".join(f'<b class="gp" id="xb9{n}" style="left:{72 + n * 329}px;top:210px;width:214px;height:222px"><svg class="ov2" viewBox="0 0 214 222" style="width:214px;height:222px">{ink(f"xc9{n}", "M20 60L194 200M194 60L20 200", INK, 14)}</svg></b>' for n in range(3)), "transform-origin:50% 100%;")}{ground("g9", "ink", 1688)}
{strip("h9a", "THE WORKSHOPS", 104, 270, 108, "cream", pad=(28, 8, 28, 18))}{strip("h9b", "CLOSED.", 104, 404, 150, "red", CREAM, pad=(32, 8, 32, 22))}{strip("h9c", "THE NAME", 104, 270, 116, "cream", pad=(28, 8, 28, 18))}{strip("h9d", "STAYED.", 104, 410, 150, "blue", CREAM, pad=(32, 8, 32, 22))}""")

# 10. comment -------------------------------------------------------------------------------------------------------------------------------------------------------------------
s10 = scene("s10", "red", f"""{ground("g10", "ink", 1700)}{cut("bu10", 74, 520, 930, 640, [(10, 8), (450, 0), (920, 10), (930, 500), (330, 504), (200, 630), (216, 506), (0, 500)], "cream")}
{strip("c10a", "COMMENT", 104, 278, 170, "ink", CREAM, pad=(30, 8, 30, 22))}{note("c10n", "we’ll send you the homes nearby", 134, 868, 60, INK)}
{fruit("k10", 100, 1330, 370)}{gp("hn10", 620, 1290, 300, 1300, cut("hn10c", 10, 560, 280, 900, [(0, 0), (280, 0), (280, 900), (0, 900)], "teal") + img("hn10h", "h_point", 0, 0, 300))}""")
wd = f'<div id="wd" class="sc" data-layout-allow-overlap><div id="wd-in" class="gp" style="left:0;top:0;width:1080px;height:1920px;transform-origin:50% 43%">{word("w9")}</div></div>'

order = [s2, s3, s4, s5, s6, s7, s8, s9, s10, wd, s1]  # later scenes slide in over earlier ones; the hook comes back last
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
BREAKS = {"vo01": [-4], "vo02": [-7], "vo03": [-4, 4, 3, 3], "vo04": [5, 3, 4, -1], "vo05": [-5], "vo06": [4, 4, 3, -3], "vo07": [3, 4, 3, -1], "vo08": [-5, -3], "vo09": [-3, -3], "vo10": [-2, 3, 4], "vo11": [-5, 1]}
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
    <div id="ill" class="clip il" data-start="0" data-duration="3.87" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 3</div>
    <div id="ill2" class="clip il" data-start="4.2" data-duration="4.05" data-track-index="1">Also called santol. The tree can<br>reach about 30 metres.</div>
    <div id="ill3" class="clip il" data-start="8.6" data-duration="3.5" data-track-index="1">The most widely told story.<br>No old record settles it.</div>
    <div id="ill4" class="clip il" data-start="14.7" data-duration="5.15" data-track-index="1">The Central Railway Workshops.<br>About 5,000 workers at their height.</div>
    <div id="ill5" class="clip il" data-start="20.3" data-duration="3.55" data-track-index="1">EdgeProp reports it as “senggul<br>tul”, for the rock dust here.</div>
    <div id="ill6" class="clip il" data-start="27.15" data-duration="2.2" data-track-index="1">Today the old depot is used<br>for events and food.</div>
    <div id="ill7" class="clip il" data-start="32.72" data-duration="2.18" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 3</div>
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
    <title>You can eat Sentul</title>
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
