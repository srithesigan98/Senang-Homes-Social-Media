#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 34.5
START = {"vo01": .10, "vo02": 2.15, "vo03": 3.65, "vo04": 11.30, "vo05": 15.45, "vo06": 18.10, "vo07": 22.90, "vo08": 25.65, "vo09": 28.15, "vo10": 32.20}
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
ink = lambda i, d, c=RED, sw=12, ex="": f'<path id="{i}" d="{d}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {ex}/>'
svg = lambda i, body, ex="": f'<svg id="{i}" class="ov" viewBox="0 0 1080 1920" {ex}>{body}</svg>'
note = lambda i, t, x, y, s, c=INK, ex="": f'<div id="{i}" class="nt" style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</div>'


def sheet(i, bg):
    """a scene's background: a sheet of craft paper with a torn edge on every side, so it can slide in over the last one"""
    pts = [(x, rnd.uniform(0, 26)) for x in range(0, 1301, 52)] + [(1300 - rnd.uniform(0, 26), y) for y in range(40, 2140, 52)] + [(1300 - x, 2140 - rnd.uniform(0, 26)) for x in range(0, 1301, 52)] + [(rnd.uniform(0, 26), 2140 - y) for y in range(40, 2140, 52)]
    p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in pts) + ")"
    return f'<i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-10px,-10px)"></i><i class="ps" style="clip-path:{p};background:#fbf4e4"></i><i id="{i}" class="ps" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);transform:scale(.988)"></i>'
ground = lambda i, bg, y=1700: cut(i, -80, y, 1260, 2000 - y, rag(1260) + [(1260, 2000 - y), (0, 2000 - y)], bg)
def scene(i, bg, body): return f'<div id="{i}" class="sc"><div id="{i}-in" class="sc" style="overflow:visible">{sheet(i + "-bg", bg)}{body}</div></div>'

# the cast, as paper dolls: two planters with a car tyre for a head. Sleeves turn at the shoulder -----------------------------
DOLL = json.loads((R / "tools/props/dolls.json").read_text())
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
gp = lambda i, x, y, w, h, body, ex="": f'<div id="{i}" class="gp" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{ex}">{body}</div>'
disc = lambda r: [(r + r * math.cos(k / 14 * math.pi), r + r * math.sin(k / 14 * math.pi)) for k in range(28)]
def sleeve(i, n, sx, sy, flip=False, hw=104):
    """a sleeve hung by its shoulder at (sx, sy). tools/motion.js turns it: 0 hangs straight down, minus swings it to the right"""
    m = DOLL[n]; hh = round(hw * 294 / 222)
    return gp(i, sx - m["px"], sy - m["py"], m["w"], m["py"] + m["len"] + hh, img(i + "h", "h_fist", m["px"] - hw / 2 + 4, m["py"] + m["len"] - 12, hw, "transform:scaleX(-1);" if flip else "") + img(i + "s", n, 0, 0, m["w"]), f'transform-origin:{m["px"]}px {m["py"]}px;')
def eye(i, x, y, w=54): return f'<div id="{i}" class="gp ey" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px"><i id="{i}p" style="left:{w * .5 - 20:.0f}px;top:{w * .5 - 20:.0f}px;width:26px;height:26px"></i><u id="{i}l" style="height:{w // 2}px"></u></div>'
TASH = {"b": (150, 58, [(75, 14), (52, 4), (28, 14), (10, 6), (0, 22), (16, 40), (44, 42), (75, 28), (106, 42), (134, 40), (150, 22), (140, 6), (122, 14), (98, 4)]), "g": (126, 104, [(63, 8), (30, 4), (2, 26), (10, 40), (34, 32), (30, 60), (46, 92), (63, 104), (80, 92), (96, 60), (92, 32), (116, 40), (124, 26), (96, 4)])}
def man(p, x, y, k, who):
    """who: b = Bunge (teal coat, bowler, moustache), g = Grisar (red coat, top hat, beard). (x, y) is the top left of a 520 x 1500 box, scaled by k"""
    t = "t" if who == "b" else "r"; X, Y = 22, 412; w, h, pts = TASH[who]
    leg = lambda n: cut(f"{p}-s{n}", X + (252 if n else 44), Y + 1000, 178, 66, [(10, 0), (112, 0), (172, 34), (178, 66), (4, 66)] if n else [(168, 0), (66, 0), (6, 34), (0, 66), (174, 66)], "ink", shadow=False) + cut(f"{p}-g{n}", X + 112 + n * 132, Y + 470, 116, 548, [(0, 0), (116, 0), (108, 548), (8, 548)], "kraft" if who == "b" else "deep", shadow=False)
    hat = img(p + "-hat", "bowler", 92, 8, 336) if who == "b" else img(p + "-hat", "topper", 74, -32, 360)
    head = gp(p + "-head", 0, 0, 520, 440, cut(p + "-hub", 154, 178, 212, 212, disc(106), "cream", shadow=False) + eye(p + "-e0", 198, 226) + eye(p + "-e1", 266, 226) + cut(p + "-ta", 260 - w // 2, 288, w, h, pts, "ink" if who == "b" else "kraft", shadow=False) + img(p + "-ty", "tyre", 110, 134, 300) + hat)
    shirt = cut(p + "-sh", X + 196, Y + 8, 90, 210, [(0, 0), (90, 0), (72, 90), (48, 210), (20, 90)], "cream", shadow=False) + cut(p + "-bw", X + 192, Y + 14, 98, 48, [(0, 0), (40, 16), (58, 16), (98, 0), (98, 48), (58, 32), (40, 32), (0, 48)], "red" if who == "b" else "blue", shadow=False)
    body = leg(0) + leg(1) + sleeve(p + "-al", f"tail{t}_l", X + 87, Y + 102) + sleeve(p + "-ar", f"tail{t}_r", X + 422, Y + 102, True) + img(p + "-b", f"tail{t}_b", X, Y, 475) + shirt + head
    return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:{520 * k:.0f}px;height:{1500 * k:.0f}px"><div class="gp" style="left:0;top:0;width:520px;height:1500px;transform-origin:0 0;transform:scale({k})">{body}</div></div>'
rip = [rnd.uniform(-8, 8) for _ in range(15)]
def part(i, x, y, w, h, x0, x1, body, bg="cream", l=False, r=False):
    """one piece of a slip w x h: the stretch x0 to x1, with a ripped edge on the left and/or right. The words inside keep their place, so the pieces join up"""
    jag = lambda xx, up: [(xx + rip[n], h * n / 14) for n in (range(14, -1, -1) if up else range(15))]
    pts = [(x0, 3)] * (not l) + (jag(x1, False) if r else [(x1, 0), (x1, h - 3)]) + (jag(x0, True) if l else [(x0, h)])
    p = "polygon(" + ", ".join(f"{a:.0f}px {b:.0f}px" for a, b in pts) + ")"
    return f'<div id="{i}" class="gp" data-layout-allow-overlap data-layout-allow-occlusion style="left:{x}px;top:{y}px;width:{w:.0f}px;height:{h}px"><i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(8px,12px)"></i><div class="fu" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);background-size:1300px 2140px">{body}</div></div>'
def block(i, x, y, w, h, n, roof):
    """a condo: a printed facade cut out with a white scissor edge"""
    e = [(0, roof), (w * .3, roof), (w * .3, 0), (w * .7, 0), (w * .7, roof), (w, roof), (w, h), (0, h)]; p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in e) + ")"
    return gp(i, x, y, w, h, f'<i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(9px,10px)"></i><i class="fu" style="clip-path:{p};background:#fbf6ea"></i><i class="fu" style="inset:9px 9px 0 9px;clip-path:polygon(' + ",".join(f"{max(0, min(a, w) - (9 if a else 0) - (9 if a == w else 0)):.0f}px {b:.0f}px" for a, b in e) + f');background-image:url(assets/img/bld{n}.webp);background-size:340px 680px"></i>', "transform-origin:50% 100%;")

# 1. hook: the word is two names. Each man wears his half ---------------------------------------------------------------------
F1 = 236; W1, H1, X1, Y1, C1 = 50 + 3.37 * F1 + 50, 262, 90, 884, 50 + 1.947 * F1
SG = PP("BANGSAR", 50, 12, F1, CREAM) + f'<i class="fu" style="inset:12px;border:7px solid {CREAM}"></i>'
s1 = scene("s1", "mustard", f"""{ground("g1", "kraft", 1640)}{man("b1", 128, 556, .8, "b")}{man("g1m", 566, 556, .8, "g")}
{part("sg1", X1, Y1, W1, H1, 0, C1, SG, "blue", r=True)}{part("sg2", X1, Y1, W1, H1, C1, W1, SG, "blue", l=True)}
{strip("h1a", "BANGSAR IS", 104, 262, 92, "ink", CREAM, pad=(24, 6, 24, 14))}{strip("h1b", "TWO MEN’S NAMES", 104, 376, 122, "cream", pad=(28, 8, 28, 18))}
{strip("h1c", "BOTH FROM", 104, 262, 92, "ink", CREAM, pad=(24, 6, 24, 14))}{strip("h1d", "EUROPE", 104, 376, 134, "red", CREAM, pad=(28, 8, 28, 18))}
{strip("h1e", "NEXT TIME", 104, 262, 92, "ink", CREAM, pad=(24, 6, 24, 14))}{strip("h1f", "YOU SAY IT…", 104, 376, 134, "red", CREAM, pad=(28, 8, 28, 18))}""")

# 2. 1906: cars need tyres --------------------------------------------------------------------------------------------------------
CK = 700 / 916; wheel = lambda i, n, cx, cy: img(i, n, (cx * .8 - 122) * CK - DOLL[n]["px"] * CK, (cy * .8 - 61) * CK - DOLL[n]["py"] * CK, DOLL[n]["w"] * CK)
s2 = scene("s2", "sky", f"""{ground("g2", "kraft", 1120)}{gp("car2", 150, 542, 700, 612, img("car2b", "car", 0, 0, 700) + wheel("wr2", "wheel_r", 353, 798) + wheel("wf2", "wheel_f", 1033, 832))}
{"".join(img(f"ty2{n}", "tyre", x, y, w) for n, (x, y, w) in enumerate(((60, 1300, 330), (400, 1330, 300), (706, 1290, 340))))}
{strip("h2a", "1906", 104, 262, 236, "red", CREAM, pad=(34, 4, 34, 26))}{strip("h2b", "CARS ALL NEED", 104, 262, 104, "ink", CREAM)}{strip("h2c", "TYRES", 104, 388, 150, "mustard", pad=(30, 8, 30, 20))}""")

# 3. London plants rubber around KL ------------------------------------------------------------------------------------------------
PEN = [(100.12, 6.42), (100.35, 5.9), (100.4, 5.2), (100.62, 4.6), (100.58, 4.1), (100.85, 3.75), (101.3, 3.2), (101.3, 2.9), (101.8, 2.5), (102.25, 2.15), (102.9, 1.8), (103.45, 1.3), (103.65, 1.45), (104.1, 1.35), (104.28, 1.55), (104.0, 2.3), (103.5, 2.75), (103.45, 3.5), (103.45, 4.2), (103.42, 4.8), (103.05, 5.45), (102.55, 5.95), (102.2, 6.22), (101.85, 5.8), (101.55, 5.85), (101.1, 5.68), (100.95, 6.25), (100.6, 6.5), (100.2, 6.7)]
KS, PX, PY = 160, 300, 450; geo = lambda lo, la: ((lo - 100.1) * KS, (6.75 - la) * KS); KL = geo(101.69, 3.14)
SUM = [(97.0, 4.6), (97.9, 4.4), (98.3, 4.0), (98.9, 3.65), (99.4, 3.3), (99.95, 3.05), (100.4, 2.6), (100.9, 2.25), (101.4, 1.75), (102.1, 1.35), (102.6, .85), (103.2, .6), (103.7, .1), (103.5, -.6), (104.0, -1.1), (104.6, -2), (104.8, -3), (97, -3)]
SHIP = cut("hu3", 0, 74, 250, 60, [(0, 0), (250, 4), (226, 60), (30, 60)], "ink") + cut("ca3", 60, 42, 130, 34, [(0, 0), (130, 0), (130, 34), (0, 34)], "cream", shadow=False) + "".join(cut(f"fn3{n}", 84 + n * 50, 0, 26, 46, [(2, 0), (24, 0), (26, 46), (0, 46)], "red", shadow=False) for n in (0, 1))
T3 = [(-56, -250, 0), (34, -262, 1), (122, -240, 2), (-92, -120, 1), (196, -170, 0), (74, -140, 2), (-20, -44, 0), (152, 30, 1)]
s3 = scene("s3", "blue", f"""{cut("su3", PX - 700, PY, 1500, 1700, [(x + 700, y) for x, y in (geo(*q) for q in SUM)], "kraft")}{note("su3n", "Sumatra", 150, 1400, 110, "#5a3a22")}{cut("pe3", PX, PY, 760, 900, [geo(*q) for q in PEN], "leaf")}
{svg("rt3s", ink("rt3", f"M150 800C60 900 110 1010 250 1010C330 1010 420 1010 {PX + KL[0] - 26:.0f} {PY + KL[1]:.0f}", CREAM, 9, 'opacity=".95"'))}
{"".join(img(f"t3{n}", f"tree{k}", PX + KL[0] + x - 48, PY + KL[1] + y - 30, 100) for n, (x, y, k) in enumerate(T3))}
{gp("dot3", PX + KL[0] - 22, PY + KL[1] - 22, 44, 44, cut("dot3p", 0, 0, 44, 44, disc(22), "red"))}{strip("h3k", "KUALA LUMPUR", PX + KL[0] + 32, PY + KL[1] - 30, 62, "cream", pad=(20, 4, 20, 10))}
{cut("uk3", -60, 590, 300, 190, [(0, 20), (90, 0), (200, 14), (262, 70), (300, 120), (240, 176), (120, 190), (0, 180)], "cream")}{gp("sp3", 60, 700, 250, 140, SHIP)}{strip("h3l", "LONDON", 58, 612, 70, "red", CREAM, pad=(22, 5, 22, 11))}
{strip("h3a", "A LONDON COMPANY", 104, 262, 92, "ink", CREAM, pad=(24, 6, 24, 14))}{strip("h3b", "PLANTS RUBBER", 104, 376, 122, "mustard", pad=(28, 8, 28, 18))}""")

# 4. two names on the first board ---------------------------------------------------------------------------------------------------
s4 = scene("s4", "forest", f"""{man("b4", 44, 560, .86, "b")}{man("g4m", 536, 560, .86, "g")}
{cut("tb4", -60, 1070, 1200, 900, rag(1200, 60, 8) + [(1200, 900), (0, 900)], "kraft")}
{gp("pp4", 200, 1290, 680, 420, cut("pp4p", 0, 0, 680, 420, [(0, 4), (678, 0), (680, 416), (3, 420)], "cream") + PP("KUALA LUMPUR", 0, 40, 92, INK, "width:680px;text-align:center") + PP("RUBBER CO.", 0, 148, 92, INK, "width:680px;text-align:center") + PP("LONDON, 1906", 0, 280, 62, "#a32a10", "width:680px;text-align:center"), "transform:rotate(-2deg);")}
{strip("n4b", "EDOUARD BUNGE", 48, 1012, 76, "teal", INK, pad=(22, 6, 22, 14))}{strip("n4g", "ALFRED GRISAR", 556, 1012, 76, "red", CREAM, pad=(22, 6, 22, 14))}
{strip("h4a", "ITS FIRST BOARD:", 104, 262, 92, "ink", CREAM, pad=(24, 6, 24, 14))}{strip("h4b", "TWO NAMES", 104, 376, 134, "mustard", pad=(28, 8, 28, 18))}""")

# 5. the estate ---------------------------------------------------------------------------------------------------------------------
s5 = scene("s5", "sky", f"""{"".join(img(f"t5{n}", f"tree{n % 3}", -70 + n * 196, 690, 250) for n in range(6))}{ground("g5", "leaf", 1150)}{"".join(img(f"t5b{n}", f"tree{(n + 1) % 3}", x, y, w) for n, (x, y, w) in enumerate(((-90, 1130, 400), (790, 1120, 400))))}
{cut("po5a", 120, 560, 44, 960, [(0, 0), (44, 6), (44, 960), (0, 960)], "ink")}{cut("po5b", 900, 560, 44, 960, [(0, 6), (44, 0), (44, 960), (0, 960)], "ink")}
{gp("bd5", 72, 610, 920, 330, cut("bd5p", 0, 0, 920, 320, rag(920, 60, 7) + [(918, 316), (460, 320), (3, 314)], "kraft") + PP("BUNGE-GRISAR", 0, 22, 158, INK, "width:920px;text-align:center") + PP("RUBBER ESTATE", 0, 214, 66, "#7a1a08", "width:920px;text-align:center;letter-spacing:6px"), "transform-origin:50% 0;")}
{strip("h5", "SO THE ESTATE IS…", 104, 290, 112, "ink", CREAM)}""")

# 6 and 7. the workers shorten it, then one letter changes. The word itself sits in its own layer (#wd) and stays to the end ----------
FW = 165; WX, WY, WH = 75, 650, 200; cx = lambda s: 30 + s * FW / 100; WW = cx(526.9) + 31
WT = PP("BUNGE-GRISAR", 30, 10, FW)
piece = lambda i, a, b, l=True, r=True: part(i, 0, 0, WW, WH, a, b, WT, "cream", l, r)
whole = part("w0", 0, 0, WW, WH, 0, WW, WT)
word = f'<div id="wd" class="sc" style="overflow:visible;z-index:8"><div id="wd-in" class="gp" data-layout-allow-overlap style="left:{WX}px;top:{WY}px;width:{WW:.0f}px;height:{WH}px;transform-origin:50% 50%">{piece("wE", cx(193.5), cx(384.6))}{piece("wB", 0, cx(47.9), False)}{piece("wU", cx(47.9), cx(95.2))}{piece("wN", cx(95.2), cx(193.5))}{piece("wS", cx(384.6), WW, r=False)}{whole}{strip("wA", "A", cx(47.9) - 9, -10, 184, "red", CREAM, pad=(4, 8, 4, 24)).replace("<div ", "<div data-layout-allow-occlusion ", 1).replace("<b ", "<b data-layout-allow-occlusion ", 1)}</div></div>'
s6 = scene("s6", "leaf", f"""{"".join(img(f"t6{n}", f"tree{n % 3}", x, y, w) for n, (x, y, w) in enumerate(((-120, 900, 250), (90, 930, 230), (270, 890, 250))))}{ground("g6", "forest", 1330)}{img("t63", "tree2", -110, 1180, 420)}{img("tk6", "trunk", 500, -50, 750)}
<svg class="ov" viewBox="0 0 1080 1920"><path d="M600 958L970 1090V1300L600 1150Z" fill="#c98a56" opacity=".55"/>{"".join(f'<path d="M600 {y}L970 {y + 132}" stroke="#5a3a22" stroke-width="9" fill="none"/>' for y in (958, 1006, 1054))}{ink("la6", "M606 1104L964 1232L964 1392", "#fffdf5", 15)}</svg>
{cut("cp6", 896, 1380, 136, 96, [(0, 0), (136, 0), (112, 90), (24, 90)], "red")}{cut("lx6", 904, 1372, 120, 26, [(60 + 60 * math.cos(k / 8 * math.pi), 13 + 13 * math.sin(k / 8 * math.pi)) for k in range(16)], "cream", shadow=False)}
{gp("wk6", 150, 930, 560, 560, cut("wk6s", -760, 318, 1000, 330, [(0, 180), (960, 0), (1000, 176), (0, 330)], "blue") + cut("wk6c", 196, 300, 58, 196, [(0, 12), (32, 0), (58, 176), (26, 196)], "cream") + cut("kn6", 300, 20, 90, 420, [(26, 420), (66, 420), (60, 190), (52, 190), (54, 40), (90, 8), (40, 0), (30, 60), (34, 190), (28, 190)], "ink", "transform:rotate(14deg);") + img("wk6h", "h_fist", 226, 144, 210, "transform:rotate(-100deg);"))}
{strip("h6a", "THE WORKERS", 104, 262, 122, "ink", CREAM)}{strip("h6b", "WHO TAPPED THE TREES", 104, 410, 84, "cream", pad=(24, 6, 24, 13))}{strip("h6c", "“TOO LONG!”", 104, 290, 186, "red", CREAM, pad=(32, 8, 32, 24))}
{strip("h6d", "SO THEY CUT IT", 104, 300, 132, "mustard")}{strip("h7a", "LATER,", 104, 262, 104, "ink", CREAM)}{strip("h7b", "ONE LETTER", 104, 392, 138, "mustard", pad=(28, 8, 28, 18))}""")
snip = gp("sn", 0, 0, 260, 600, img("sno", "scio", 0, 0, 260) + img("snc", "scic", 41, 0, 178), "z-index:9;") + gp("pl", 0, 0, 380, 520, cut("plc", 24, 268, 190, 1300, [(6, 0), (184, 8), (190, 1300), (0, 1300)], "blue") + cut("plf", 16, 250, 206, 54, [(0, 6), (206, 0), (202, 54), (4, 50)], "cream") + img("pli", "h_fist", 0, 0, 230, "transform:rotate(180deg);"), "z-index:9;")

# 8. the trees go, the name stays, and nine projects ----------------------------------------------------------------------------------
NINE = ["PARKSIDE RESIDENCES", "38 BANGSAR RESIDENSI", "KHAYA RESIDENCES", "THE LANTERN BANGSAR", "VIIA RESIDENCE", "BANGSAR HILL PARK", "ONE ELEVEN MENERUNG", "PINNACLE BANGSAR", "6 KAPAS"]
BL = [(-20, 1010, 210, 760, 0, 40), (170, 900, 200, 870, 4, 56), (350, 1040, 190, 730, 1, 30), (520, 860, 210, 910, 5, 60), (710, 980, 200, 790, 2, 44), (890, 900, 220, 870, 4, 50)]
s8 = scene("s8", "teal", f"""{"".join(block(f"bl{n}", *b) for n, b in enumerate(BL))}{ground("g8", "ink", 1560)}{"".join(img(f"t8{n}", f"tree{n % 3}", -60 + n * 236, 960 + (n % 2) * 40, 320, "transform-origin:50% 96%;") for n in range(5))}
{"".join(strip(f"pj{n}", t, (58, 540)[n % 2] if n < 8 else 390, 740 + (n // 2) * 80, 50, ("cream", "mustard")[(n // 2 + n) % 2], pad=(18, 5, 18, 10)) for n, t in enumerate(NINE))}
{strip("h8a", "THE TREES:", 104, 262, 92, "ink", CREAM, pad=(24, 6, 24, 14))}{strip("h8b", "GONE", 104, 376, 150, "red", CREAM, pad=(28, 8, 28, 20))}{strip("h8c", "THE NAME:", 104, 262, 92, "ink", CREAM, pad=(24, 6, 24, 14))}{strip("h8d", "STAYED", 104, 376, 150, "mustard", pad=(28, 8, 28, 20))}
{strip("h8e", "TODAY, 9 PROJECTS IN", 104, 268, 92, "ink", CREAM, pad=(24, 6, 24, 14))}""")

# 9. comment -----------------------------------------------------------------------------------------------------------------------------
s9 = scene("s9", "red", f"""{cut("bu9", 110, 540, 860, 640, [(10, 8), (420, 0), (850, 10), (860, 470), (300, 474), (180, 600), (196, 474), (0, 468)], "kraft")}
{strip("c9a", "COMMENT", 104, 278, 170, "ink", CREAM, pad=(30, 8, 30, 22))}{note("c9n", "we’ll send you the list", 170, 908, 84, INK)}
{gp("hand9", 640, 1010, 430, 1200, img("hand9i", "h_point", 0, 0, 340) + cut("cuff9", 26, 610, 270, 520, [(6, 14), (120, 0), (258, 20), (270, 520), (0, 520)], "mustard"))}""")

order = [s2, s3, s4, s5, s6, s8, s9, word, snip, s1]  # later scenes slide in over earlier ones; the hook comes back last
grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f"""<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: {BLUE}; }}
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
BREAKS = {"vo01": [2, 3], "vo02": [3], "vo03": [2, 3, 5, 4, 3, 3], "vo04": [3, 3, 2, 3], "vo05": [3, 3], "vo06": [3, 3, 4, 4, 2], "vo07": [4, 1], "vo08": [4, 3], "vo09": [3, 3, 2, 3], "vo10": [3, 3, 1]}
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
    #ill {{ position: absolute; left: 56px; top: 150px; height: 88px; background: {CREAM}; color: {INK}; font: 700 28px/1.22 LibreFranklin; letter-spacing: -.4px; padding: 9px 16px; white-space: nowrap; box-shadow: 6px 9px 0 rgba(22,16,10,.28); }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(B)}
    <div id="ill" class="clip" data-start="3.7" data-duration="21.7" data-track-index="1">The most widely documented story.<br>Some researchers disagree.</div>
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
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="0.71"></audio>' for v, t in START.items()]
lanes, LEN = [], {f: dur(f"assets/sfx/{f}.mp3") for f, _, _ in SFX}
for i, (f, t, v) in enumerate(SFX):  # first free lane, so no two effects share one
    d = min(LEN[f], round(FILM - t, 2)); n = next((j for j, e in enumerate(lanes) if e <= t), len(lanes))
    lanes[n:n + 1] = [t + d + .01]
    aud.append(f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{d}" data-track-index="{21 + n}" data-volume="{v}"></audio>')
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Bangsar is two men’s names</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: {BLUE}; }}
      #root {{ position: relative; width: 100%; height: 100%; background: {BLUE}; }}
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
