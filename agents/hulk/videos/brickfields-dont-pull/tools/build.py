#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 34.3
START = {"vo01": .10, "vo02": 1.55, "vo03": 3.95, "vo04": 9.30, "vo05": 11.60, "vo06": 13.85, "vo07": 18.70, "vo08": 22.30, "vo09": 26.80, "vo10": 29.25, "vo11": 32.30}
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
BH = 398 / 654  # a lying brick: height over width
def brick(p, x, y, w, face=True, n=0):
    """a brick with a face"""
    return gp(p, x, y, w, w * BH, img(p + "-i", f"brick{n}", 0, 0, w) + (eye(p + "a", w * .34, w * BH * .57, round(w * .19)) + eye(p + "b", w * .58, w * BH * .57, round(w * .19)) + oval(p + "-mo", w * .46, w * BH * .84, round(w * .13), round(w * .075), rim=5) if face else ""))
def sleeve(i, n, sx, sy, flip=False, hw=104):
    """a sleeve hung by its shoulder at (sx, sy). tools/motion.js turns it: 0 hangs straight down, minus swings it to the right"""
    m = DOLL[n]; hh = round(hw * 294 / 222)
    return gp(i, sx - m["px"], sy - m["py"], m["w"], m["py"] + m["len"] + hh, img(i + "h", "h_fist", m["px"] - hw / 2 + 4, m["py"] + m["len"] - 12, hw, "transform:scaleX(-1);" if flip else "") + img(i + "s", n, 0, 0, m["w"]), f'transform-origin:{m["px"]}px {m["py"]}px;')
TASH = [(75, 14), (52, 4), (28, 14), (10, 6), (0, 22), (16, 40), (44, 42), (75, 28), (106, 42), (134, 40), (150, 22), (140, 6), (122, 14), (98, 4)]
def man(p, x, y, k, who):
    """who: r = the British Resident (red coat, top hat, moustache), t = Kapitan Yap Ah Loy (teal coat, bowler). (x, y) is the top left of a 520 x 1500 box, scaled by k"""
    X, Y = 22, 412
    leg = lambda n: cut(f"{p}-s{n}", X + (252 if n else 44), Y + 1000, 178, 66, [(10, 0), (112, 0), (172, 34), (178, 66), (4, 66)] if n else [(168, 0), (66, 0), (6, 34), (0, 66), (174, 66)], "ink", shadow=False) + cut(f"{p}-g{n}", X + 112 + n * 132, Y + 470, 116, 548, [(0, 0), (116, 0), (108, 548), (8, 548)], "kraft" if who == "t" else "cream", shadow=False)
    hat = img(p + "-hat", "topper", 84, -52, 330) if who == "r" else img(p + "-hat", "bowler", 102, -24, 310)
    head = gp(p + "-head", 0, 0, 520, 440, brick(p + "k", 38, 126, 440) + (cut(p + "-ta", 164, 334, 150, 58, TASH, "ink", shadow=False) if who == "r" else "") + hat)
    shirt = cut(p + "-sh", X + 196, Y + 8, 90, 210, [(0, 0), (90, 0), (72, 90), (48, 210), (20, 90)], "cream", shadow=False) + cut(p + "-bw", X + 192, Y + 14, 98, 48, [(0, 0), (40, 16), (58, 16), (98, 0), (98, 48), (58, 32), (40, 32), (0, 48)], "blue" if who == "r" else "red", shadow=False)
    body = leg(0) + leg(1) + sleeve(p + "-al", f"tail{who}_l", X + 87, Y + 102) + sleeve(p + "-ar", f"tail{who}_r", X + 422, Y + 102, True) + img(p + "-b", f"tail{who}_b", X, Y, 475) + shirt + head
    return gp(p, x, y, 520 * k, 1500 * k, f'<div class="gp" style="left:0;top:0;width:520px;height:1500px;transform-origin:0 0;transform:scale({k})">{body}</div>')
def flame(p, x, y, w):
    """a big flame, foot at (x, y): three flicker poses and one bent by the wind"""
    W, H = w, round(w * 1.72)
    return f'<div id="{p}" class="gp" style="left:{x - W / 2:.0f}px;top:{y - H}px;width:{W}px;height:{H}px;transform-origin:50% 100%">' + "".join(f'<img id="{p}{n}" class="i" src="assets/img/fl{n}.webp" alt="" style="left:0;bottom:0;width:{W}px" />' for n in "012b") + "</div>"
def smoke(p, x, y, w): return f'<div id="{p}" class="gp" style="left:{x - w / 2:.0f}px;top:{y - w * 2.77:.0f}px;width:{w}px;height:{w * 2.77:.0f}px">' + "".join(img(f"{p}{n}", f"sm{n}", 0, 0, w) for n in range(3)) + "</div>"
def tower(p, x, y, w):
    """the clock-tower building, drawn after the Sultan Abdul Samad Building, with its eyes in the middle arches"""
    h = w * 1137 / 1402
    return gp(p, x, y, w, h, img(p + "-i", "bsas", 0, 0, w) + eye(p + "a", w * .444, h * .727, round(w * .098)) + eye(p + "b", w * .556, h * .727, round(w * .098)) + oval(p + "-mo", w * .5, h * .885, round(w * .1), round(w * .062)), "transform-origin:50% 100%;")
def block(i, x, y, w, h, n, roof):
    """a condo: a printed facade cut out with a white scissor edge"""
    e = [(0, roof), (w * .3, roof), (w * .3, 0), (w * .7, 0), (w * .7, roof), (w, roof), (w, h), (0, h)]; p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in e) + ")"
    return gp(i, x, y, w, h, f'<i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(9px,10px)"></i><i class="fu" style="clip-path:{p};background:#fbf6ea"></i><i class="fu" style="inset:9px 9px 0 9px;clip-path:polygon(' + ",".join(f"{max(0, min(a, w) - (9 if a else 0) - (9 if a == w else 0)):.0f}px {b:.0f}px" for a, b in e) + f');background-image:url(assets/img/bld{n}.webp);background-size:340px 680px"></i>', "transform-origin:50% 100%;")
WX, WY, WW = 116, 600, 138  # BRICKFIELDS, one letter to a brick, in two rows
def word(p):
    out = []
    for r, line in enumerate(("BRICK", "FIELDS")):
        for n, c in enumerate(line):
            k = r * 5 + n; h = WW * 457 / 285
            out.append(gp(f"{p}{k}", WX + n * (WW + 2) + (0 if r else 70), WY + r * 214, WW, h, img(f"{p}{k}i", f"brickv{(k * 3 + r) % 4}", 0, 0, WW) + PP(c, 0, 50, 156, CREAM, f"width:{WW - 6}px;text-align:center;text-shadow:0 5px 0 rgba(60,18,6,.45)")))
    return "".join(out)
YARD = [(1286, 168, 7, -36), (1376, 206, 6, -70), (1488, 252, 5, -40), (1626, 310, 4, -60), (1796, 380, 4, -180)]  # rows of bricks drying in the field: y, width, how many, first x
def yard(p):
    out, k = [], 0
    for y, w, n, x0 in YARD:
        for j in range(n): out.append(gp(f"{p}{k}", x0 + j * w * 1.07, y, w, w * BH, img(f"{p}{k}i", f"brick{k % 3}", 0, 0, w))); k += 1
    return "".join(out)
YN = sum(n for _, _, n, _ in YARD)
waves = lambda i, y, bg, a=46, s=180: cut(i, -260, y, 1620, 1100, [(x, a * (1 - abs(((x / s) % 1) * 2 - 1) ** 1.6)) for x in range(0, 1621, 20)] + [(1620, 1100), (0, 1100)], bg)

# 1. hook: a clock-tower building stands on one brick, and a hand is pulling it out ----------------------------------------------------
PILE = [(1812, (-130, 200, 530, 860)), (1660, (40, 370, 700)), (1508, (205, 535))]
s1 = scene("s1", "mustard", f"""{"".join(brick(f"p1{r}{n}", x, y, 326, False, (r + n) % 3) for r, (y, xs) in enumerate(PILE) for n, x in enumerate(xs))}{gp("pl1", 0, 0, 1080, 1920, "")}
{brick("k1", 377, 1352, 326)}{gp("hd1", 672, 1230, 240, 328, f'<div class="gp" style="left:0;top:0;width:240px;height:328px;transform-origin:50% 50%;transform:rotate(90deg)">{cut("hd1c", -16, -640, 206, 680, [(8, 0), (200, 0), (206, 668), (100, 680), (0, 670)], "teal")}{img("hd1h", "h_pinch", 0, 0, 240)}</div>')}{tower("t1", 100, 684, 880)}
{strip("h1a", "DON’T PULL", 104, 270, 128, "cream", pad=(28, 8, 28, 18))}{strip("h1b", "THIS BRICK.", 104, 430, 168, "red", CREAM, pad=(32, 8, 32, 24))}
{strip("h1c", "IT’S HOLDING UP", 104, 270, 116, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h1d", "OLD KUALA LUMPUR", 104, 424, 104, "cream", pad=(28, 8, 28, 18))}
{strip("h1e", "WHATEVER", 104, 270, 128, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h1f", "YOU DO…", 104, 430, 168, "cream", pad=(32, 8, 32, 24))}""")

# 2. 1881: a town of wood and leaves burns, then floods ------------------------------------------------------------------------------------
HUTS = [("hut1", 54, 790, 300), ("hut0", 356, 762, 420), ("hut1", 772, 800, 290), ("hut2", -60, 1290, 600), ("hut0", 540, 1262, 540)]
s2 = scene("s2", "sky", f"""{gp("rd2", -110, -110, 1300, 2140, '<i class="fu" style="background-image:url(assets/img/p_red.webp);background-size:1300px 2140px"></i>')}{gp("fd2", -110, -110, 1300, 2140, '<i class="fu" style="background-image:url(assets/img/p_deep.webp);background-size:1300px 2140px"></i>')}
<svg id="ra2" class="ov" viewBox="0 0 1080 1920">{"".join(ink(f"ra2{n}", f"M{(n * 137) % 1120 + 30} {560 + (n * 211) % 1000}l-26 96", "#b9d8d3", 7) for n in range(26))}</svg><svg id="rb2" class="ov" viewBox="0 0 1080 1920">{"".join(ink(f"rb2{n}", f"M{(n * 173 + 60) % 1120 + 30} {600 + (n * 157) % 1000}l-26 96", "#b9d8d3", 7) for n in range(26))}</svg>
{cut("g2", -80, 1090, 1260, 900, rag(1260) + [(1260, 900), (0, 900)], "kraft")}{"".join(img(f"u2{n}", s, x, y, w) for n, (s, x, y, w) in enumerate(HUTS[:3]))}{flame("fa2", 190, 850, 150)}{flame("fb2", 470, 820, 170)}{flame("fc2", 660, 830, 150)}{flame("fd2x", 910, 860, 150)}
{waves("wa2", 1060, "teal")}{"".join(img(f"u2{n + 3}", s, x, y, w) for n, (s, x, y, w) in enumerate(HUTS[3:]))}{flame("fe2", 130, 1370, 200)}{flame("ff2", 360, 1380, 230)}{flame("fg2", 690, 1340, 210)}{flame("fh2", 900, 1350, 240)}{waves("wb2", 1540, "blue", 56, 220)}
{smoke("sa2", 190, 830, 90)}{smoke("sb2", 560, 800, 100)}{smoke("sc2", 910, 830, 90)}
{gp("ol2", 640, 470, 210, 301, img("ol2i", "oil", 0, 0, 210), "transform-origin:50% 90%;")}
{note("n2a", "wood", 150, 640, 104)}{note("n2b", "palm leaves", 560, 600, 104)}<svg id="ar2" class="ov" viewBox="0 0 1080 1920">{ink("ar2a", "M250 744C270 820 330 890 424 950M386 950L428 953L418 912", RED, 11)}{ink("ar2b", "M700 704C690 740 668 766 640 790M668 788L636 794L640 760", RED, 11)}</svg>
{strip("h2a", "KL, 1881", 104, 270, 230, "ink", CREAM, pad=(36, 10, 36, 32))}{strip("h2b", "IT BURNED.", 104, 270, 184, "ink", CREAM, pad=(36, 10, 36, 28))}{strip("h2c", "THEN IT", 104, 270, 120, "cream", pad=(28, 8, 28, 18))}{strip("h2d", "FLOODED.", 104, 416, 200, "blue", CREAM, pad=(36, 10, 36, 28))}""")

# 3. the order ---------------------------------------------------------------------------------------------------------------------------------
s3 = scene("s3", "teal", f"""{ground("g3", "ink", 1720)}{man("m3", 40, 566, .84, "r")}
{gp("or3", 492, 520, 430, 620, cut("or3p", 0, 0, 430, 620, [(0, 6), (214, 0), (428, 4), (430, 614), (210, 620), (2, 612)], "cream").replace("<div ", "<div data-layout-allow-occlusion ", 1) + PP("ORDER", 34, 26, 120) + rules(36, 164, 1, 350, 40) + PP("WOOD", 36, 194, 104) + PP("LEAVES", 36, 318, 104) + PP("BRICK", 36, 452, 130, "#bf3413") + f'<svg class="ov2" viewBox="0 0 430 620" style="width:430px;height:620px">{ink("x3a", "M24 252L250 232", RED, 16)}{ink("x3b", "M24 378L310 354", RED, 16)}{ink("x3c", "M312 520L344 562L402 458", "#2f7d3a", 20)}</svg>')}
{"".join(brick(f"s3{n}", x, y, 250, False, n % 3) for n, (x, y) in enumerate(((500, 1580), (762, 1584), (624, 1466))))}
{strip("h3", "BUILD IN BRICK.", 104, 270, 132, "red", CREAM, pad=(32, 8, 32, 22))}{strip("n3", "THE BRITISH RESIDENT", 58, 1300, 62, "cream", pad=(22, 6, 22, 12))}""")

# 4. one brick, a whole town --------------------------------------------------------------------------------------------------------------------
TOWN = ["M60 1130V800H150V740H240V800H330V1130Z", "M100 1130V980H180V1130M230 880H300V960H230Z", "M330 1130V700L450 610L570 700V1130", "M380 1130V960Q450 890 520 960V1130M400 760H500V840H400Z", "M570 1130V820H780V1130", "M610 820V760H740V820M610 1130V980H680V1130M700 880H750V950H700Z", "M780 1130V680H860V600H940V680H1020V1130Z", "M820 760H980M820 850H980M820 940H980M860 1130V1020H940V1130"]
s4 = scene("s4", "blue", f"""<svg id="tn4" class="ov" viewBox="0 0 1080 1920">{"".join(ink(f"tn4{n}", d, CREAM, 9) for n, d in enumerate(TOWN))}{ink("tn4g", "M20 1130H1060", CREAM, 9)}</svg>{ground("g4", "ink", 1590)}
{brick("k4", 300, 1346, 440)}{note("n4", "1 brick", 760, 1390, 104, CREAM, "transform:rotate(-6deg);")}
{strip("h4a", "ENOUGH FOR", 104, 270, 120, "cream", pad=(28, 8, 28, 18))}{strip("h4b", "ALL OF THIS?", 104, 416, 150, "mustard", pad=(32, 8, 32, 22))}""")

# 5. the Kapitan buys land outside town ------------------------------------------------------------------------------------------------------------
s5 = scene("s5", "mustard", f"""{ground("g5", "ink", 1720)}{man("m5", 10, 566, .84, "t")}
{gp("tw5", 560, 440, 400, 250, img("tw5a", "hut0", 0, 30, 220) + img("tw5b", "hut1", 196, 0, 190), "transform-origin:50% 100%;")}{strip("tl5", "TOWN", 640, 668, 60, "ink", CREAM, pad=(18, 5, 18, 10))}
<svg id="ar5" class="ov" viewBox="0 0 1080 1920">{ink("ar5a", "M632 716C560 742 556 780 590 826", RED, 14)}{ink("ar5b", "M550 806L592 830L604 784", RED, 14)}</svg>{gp("sp5", 868, 560, 130, 436, img("sp5i", "spade", 0, 0, 130), "transform-origin:50% 90%;")}{gp("pl5", 470, 846, 580, 530, img("pl5i", "plot", 0, 0, 580), "transform-origin:50% 90%;")}{gp("sd5", 560, 768, 260, 210, cut("sd5b", 118, 60, 24, 150, [(0, 0), (24, 0), (22, 150), (2, 150)], "kraft", shadow=False) + cut("sd5a", 0, 0, 260, 120, [(4, 4), (256, 0), (260, 116), (0, 120)], "red") + PP("SOLD", 0, 14, 90, CREAM, "width:260px;text-align:center"), "transform-origin:50% 100%;")}
{strip("h5", "HE BOUGHT LAND", 104, 270, 118, "cream", pad=(32, 8, 32, 22))}{strip("n5", "KAPITAN YAP AH LOY", 40, 1300, 70, "cream", pad=(22, 6, 22, 12))}""")

# 6. the kiln, and a field that fills with bricks -----------------------------------------------------------------------------------------------------
KX, KY, KW = 408, 560, 480
s6 = scene("s6", "forest", f"""{cut("g6", -80, 1110, 1260, 900, rag(1260) + [(1260, 900), (0, 900)], "leaf")}{smoke("sa6", KX + KW * .5 - 20, KY + 24, 96)}{smoke("sb6", KX + KW * .5 + 34, KY + 14, 80)}{man("m6", 20, 590, .5, "t")}{gp("kl6", KX, KY, KW, KW * 760 / 626, img("kl6i", "kiln", 0, 0, KW), "transform-origin:50% 100%;")}{flame("fl6", KX + KW * .5, KY + 566, 76)}{yard("y6")}{"".join(brick(f"b6{n}", KX + KW * .5 - 70, KY + 480, 140, False, n % 3) for n in range(3))}
{strip("h6a", "NOW BAKING", 104, 270, 156, "mustard", pad=(32, 8, 32, 24))}{strip("h6b", "A FIELD OF BRICKS", 104, 270, 114, "cream", pad=(30, 8, 30, 20))}""")

# 7. the name ---------------------------------------------------------------------------------------------------------------------------------------------
s7 = scene("s7", "mustard", f"""{cut("g7", -80, 1180, 1260, 900, rag(1260) + [(1260, 900), (0, 900)], "leaf")}{yard("y7")}{word("w7")}
{strip("h7", "SO THEY NAMED IT", 104, 270, 114, "ink", CREAM, pad=(30, 8, 30, 20))}{note("n7", "very creative.", 420, 1056, 100, INK)}""")

# 8. the clock tower: about four million bricks ----------------------------------------------------------------------------------------------------------------
WALL = [(236 + n * 122 + (r % 2) * 40 - 20, 1062 - r * 66, 134) for r in range(5) for n in range(6)]
s8 = scene("s8", "blue", f"""{cut("g8", -80, 1120, 1260, 900, rag(1260) + [(1260, 900), (0, 900)], "ink")}{"".join(brick(f"v8{n}", x, y, w, False, n % 3) for n, (x, y, w) in enumerate(WALL))}{gp("tb8", 190, 470, 840, 676, tower("t8", 10, 16, 800), "overflow:hidden;")}
{"".join(smoke(f"s8{n}", 200 + n * 340, 1372, 70) + img(f"k8{n}", "kiln", 40 + n * 340, 1346, 320) for n in range(3))}
{strip("h8a", "LATER…", 104, 270, 150, "cream", pad=(32, 8, 32, 22))}{strip("h8b", '<span id="h8n">0</span>', 104, 262, 150, "red", CREAM, pad=(32, 8, 32, 22), w=650)}{strip("h8c", "BRICKS, GIVE OR TAKE", 104, 440, 52, "ink", CREAM, pad=(20, 6, 20, 12))}""")

# 9. the kilns are gone, the name stayed. The word sits in its own layer, so nothing here can move it ------------------------------------------------------------------
BL = [(-30, 700, 250, 0, 60), (190, 560, 250, 1, 90), (420, 640, 230, 2, 50), (620, 500, 260, 4, 100), (850, 620, 260, 5, 70)]
s9 = scene("s9", "sky", f"""{"".join(block(f"b9{n}", x, y, w, 1760 - y, b, r) for n, (x, y, w, b, r) in enumerate(BL))}{ground("g9", "ink", 1640)}{"".join(img(f"k9{n}", "kiln", 10 + n * 350, 1290, 350) for n in range(3))}
{strip("kls", "KL SENTRAL TODAY", 230, 1330, 84, "mustard", pad=(24, 6, 24, 14))}
{strip("h9a", "THE KILNS", 104, 270, 116, "cream", pad=(28, 8, 28, 18))}{strip("h9b", "ARE GONE.", 104, 410, 150, "red", CREAM, pad=(32, 8, 32, 22))}{strip("h9c", "THE NAME", 104, 270, 116, "cream", pad=(28, 8, 28, 18))}{strip("h9d", "STAYED.", 104, 410, 150, "blue", CREAM, pad=(32, 8, 32, 22))}""")

# 10. comment -------------------------------------------------------------------------------------------------------------------------------------------------------------------
s10 = scene("s10", "leaf", f"""{ground("g10", "ink", 1700)}{cut("bu10", 74, 486, 920, 760, [(10, 8), (450, 0), (910, 10), (920, 630), (330, 634), (200, 760), (216, 636), (0, 630)], "cream")}
{strip("c10a", "COMMENT", 104, 278, 160, "ink", CREAM, pad=(30, 8, 30, 22))}{note("c10n", "we’ll send you the homes nearby", 118, 1016, 66, INK)}
{brick("k10", 90, 1480, 380)}{gp("hn10", 620, 1290, 300, 1300, cut("hn10c", 10, 560, 280, 900, [(0, 0), (280, 0), (280, 900), (0, 900)], "red") + img("hn10h", "h_point", 0, 0, 300))}""")
wd = f'<div id="wd" class="sc" data-layout-allow-overlap><div id="wd-in" class="gp" style="left:0;top:0;width:1080px;height:1920px;transform-origin:50% 43%">{word("w9")}</div></div>'

order = [s2, s3, s4, s5, s6, s7, s8, s9, s10, wd, s1]  # later scenes slide in over earlier ones; the hook comes back last
grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f"""<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: {MUST}; }}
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
BREAKS = {"vo01": [-4], "vo02": [-6], "vo03": [2, 4, 3, -4, -3], "vo04": [4, -3], "vo05": [5, 4], "vo06": [4, 3, 2, 4], "vo07": [5, -6], "vo08": [4, 3, 6], "vo09": [-4, -3], "vo10": [-2, 3, 4], "vo11": [5]}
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
    <div id="ill" class="clip il" data-start="0" data-duration="3.72" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 2</div>
    <div id="ill2" class="clip il" data-start="4.1" data-duration="4.95" data-track-index="1">Fire in January, flood in December.<br>The most widely told story.</div>
    <div id="ill3" class="clip il" data-start="14.05" data-duration="3.1" data-track-index="1">Kapitan: leader of the town’s<br>Chinese community.</div>
    <div id="ill4" class="clip il" data-start="24.4" data-duration="2.2" data-track-index="1">Sultan Abdul Samad Building,<br>finished in 1897.</div>
    <div id="ill5" class="clip il" data-start="27.9" data-duration="1.2" data-track-index="1">KL Sentral stands on Brickfields’<br>old railway yard.</div>
    <div id="ill6" class="clip il" data-start="32.45" data-duration="1.85" data-track-index="1">HOW KL GOT ITS NAMES<br>Part 2</div>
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
    <title>Don’t pull this brick (Brickfields)</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: {MUST}; }}
      #root {{ position: relative; width: 100%; height: 100%; background: {MUST}; }}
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
