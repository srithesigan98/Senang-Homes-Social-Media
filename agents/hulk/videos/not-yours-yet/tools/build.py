#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 30.0
START = {"vo01": .10, "vo02": 1.80, "vo03": 7.50, "vo04": 10.25, "vo05": 11.95, "vo06": 13.95, "vo07": 15.35, "vo08": 16.75, "vo09": 20.85, "vo10": 23.50, "vo11": 28.10}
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

# the cast, as paper dolls: a homeowner with a purse for a head, and a banker with a bank for a head. Sleeves turn at the shoulder -----
DOLL = json.loads((R / "tools/props/dolls.json").read_text())
def sleeve(i, n, sx, sy, hand="h_fist", hw=104, flip=False):
    """a sleeve hung by its shoulder at (sx, sy). tools/motion.js turns it: 0 hangs straight down, minus swings it to the right"""
    m = DOLL[n]; hh = round(hw * 294 / 222)
    return f'<div id="{i}" class="gp" style="left:{sx - m["px"]:.0f}px;top:{sy - m["py"]:.0f}px;width:{m["w"]}px;height:{m["py"] + m["len"] + hh:.0f}px;transform-origin:{m["px"]}px {m["py"]}px">{img(i + "h", hand, m["px"] - hw / 2 + 4, m["py"] + m["len"] + 4, hw, "transform:scaleX(-1);" if flip else "")}{img(i + "s", n, 0, 0, m["w"])}</div>'
def person(p, x, y, k, w, h, inner): return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:{w * k:.0f}px;height:{h * k:.0f}px"><div class="gp" style="left:0;top:0;width:{w}px;height:{h}px;transform-origin:0 0;transform:scale({k})">{inner}</div></div>'
def trousers(p, x, y, bg="blue"):
    shoe = lambda n, dx: cut(f"{p}-f{n}", x + dx, y + 536, 170, 64, [(20, 0), (130, 0), (168, 40), (168, 62), (2, 62), (2, 26)] if n else [(150, 0), (40, 0), (2, 40), (2, 62), (168, 62), (168, 26)], "ink")
    return shoe(0, -38) + shoe(1, 142) + cut(p + "-tr", x, y, 270, 560, [(14, 0), (256, 0), (266, 540), (150, 544), (137, 160), (120, 544), (4, 540)], bg)
def you(p, x, y, k, hl="h_fist", hr="h_fist"):
    """the homeowner: a museum striped blouse, paper trousers, a purse for a head. (x, y) is the top left of a 430 x 1300 box, scaled by k"""
    X, Y = 30, 250
    return person(p, x, y, k, 430, 1300, trousers(p, X + 48, Y + 418) + img(p + "-b", "stripe_b", X, Y, 371) + sleeve(p + "-al", "stripe_l", X + 40, Y + 135, hl) + sleeve(p + "-ar", "stripe_r", X + 322, Y + 137, hr, flip=True) + f'<div id="{p}-head" class="gp" style="left:{X + 12}px;top:0;width:330px;height:318px">{img(p + "-hc", "purc", 0, 8, 330)}{img(p + "-ho", "puro", 0, 0, 330)}</div>')
CUT = 35.4  # where the bank splits into an upper and a lower jaw, in % of its height
def bankhead(p, x, y, w, mid=""):
    """the bank building as a head: the roof is the upper jaw, the columns are the lower teeth, the roundel is an eye. `mid` sits in the mouth"""
    h = w * 893 / 967; n = 9; tw = .74 * w / n
    teeth = [(0, 0)] + [q for t in range(n) for q in ((t * tw + tw * .5, .078 * h + rnd.uniform(-3, 3)), ((t + 1) * tw, 0))]
    eye = f'<div id="{p}-eye" class="gp ey" style="left:{w * .5 - .066 * w:.0f}px;top:{h * .158 - .066 * w:.0f}px;width:{.132 * w:.0f}px;height:{.132 * w:.0f}px"><i id="{p}-pu" style="left:{.03 * w:.1f}px;top:{.033 * w:.1f}px;width:{.052 * w:.1f}px;height:{.052 * w:.1f}px"></i><u id="{p}-lid" style="height:{.05 * w:.0f}px"></u></div>'
    return f"""<div id="{p}-head" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w}px;height:{h:.0f}px"><i class="mo" style="left:{.12 * w:.0f}px;top:{.17 * h:.0f}px;width:{.76 * w:.0f}px;height:{.34 * h:.0f}px"></i>
<div id="{p}-gap" class="gp" style="left:0;top:0;width:{w}px;height:{h:.0f}px"><i class="mo" style="left:{.12 * w:.0f}px;top:{.17 * h:.0f}px;width:{.76 * w:.0f}px;height:{.3 * h:.0f}px"></i></div>{cut(p + "-tg", .26 * w, .30 * h, round(.48 * w), round(.2 * h), [(.24 * w + .235 * w * math.cos(t / 24 * 6.283), .1 * h + .095 * h * math.sin(t / 24 * 6.283)) for t in range(24)], "red", shadow=False)}{mid}
<div id="{p}-jaw" class="gp" style="left:0;top:0;width:{w}px;height:{h:.0f}px">{cut(p + "-th", .13 * w, (CUT / 100 - .006) * h, round(.75 * w), round(.09 * h), teeth, "cream", shadow=False)}{img(p + "-up", "bank", 0, 0, w, f"clip-path:inset(0 0 {100 - CUT}% 0);")}{eye}</div>{img(p + "-lo", "bank", 0, 0, w, f"clip-path:inset({CUT}% -20px -20px -20px);")}</div>"""
def banker(p, x, y, k, hw=600, mid="", hl="h_fist", hr="h_fist"):
    """the banker: a museum stage coat, printed red. (x, y) is the top left of a 640 x 1600 box, scaled by k"""
    hh = hw * 893 / 967; X, Y = 96, hh - 62
    legs = "".join(cut(f"{p}-g{n}", X + 70 + n * 200, Y + 770, 130, 260, [(20, 0), (104, 0), (100, 214), (128 if n else 104, 256), (18 if n else 2, 256), (30, 214)], "ink", shadow=False) for n in (0, 1))
    return person(p, x, y, k, 640, 1600, legs + sleeve(p + "-al", "frock_l", X + 42, Y + 178, hl, 124) + sleeve(p + "-ar", "frock_r", X + 408, Y + 178, hr, 124, True) + img(p + "-b", "frock_b", X, Y, 473) + bankhead(p, 320 - hw / 2, 0, hw, mid))
def part(i, x, y, w, h, x0, x1, body, bg="cream", l=False, r=False):
    """one piece of a slip w x h: the stretch x0 to x1, with a ripped edge on the left and/or right. The art inside keeps its place, so the pieces join up"""
    jag = lambda xx, up: [(xx + rip[n], h * n / 14) for n in (range(14, -1, -1) if up else range(15))]
    pts = [(x0, 3)] * (not l) + (jag(x1, False) if r else [(x1, 0), (x1, h - 3)]) + (jag(x0, True) if l else [(x0, h)])
    p = "polygon(" + ", ".join(f"{a:.0f}px {b:.0f}px" for a, b in pts) + ")"
    # each piece holds the whole slip's words and shows only its own stretch, so the words of two pieces lie on top of each other on purpose
    return f'<div id="{i}" class="gp" data-layout-allow-overlap data-layout-allow-occlusion style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"><i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(8px,12px)"></i><div class="fu" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);background-size:1300px 2140px">{body}</div></div>'
rip = [rnd.uniform(-9, 9) for _ in range(15)]
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
SHARE = 617 / 2327  # the part of month one that comes off the loan
def paper(i, x, y, w, h, title, body="", bg="cream"):
    """a plain sheet with a printed heading and grey rules. Not a copy of any real form.
    The flag is on the paper face only: the checker takes a tilted sheet for a cover over its own words. Arms and labels are still tested."""
    return f'<div id="{i}" class="gp" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">{cut(i + "p", 0, 0, w, h, [(0, 3), (w - 2, 0), (w, h - 3), (3, h)], bg).replace("<div ", "<div data-layout-allow-occlusion ", 1)}{title}{body}</div>'
rules = lambda x, y, n, w, gap=30: "".join(f'<i class="rl" style="left:{x}px;top:{y + k * gap}px;width:{w * (1 if k % 3 else .8):.0f}px"></i>' for k in range(n))
# 1. hook: the bank bites the slip ----------------------------------------------------------------------------
SL = lambda w, h: PP("MY HOME LOAN", 26, 14, 44) + PP("RM2,327", 24, 60, 132) + f'<i class="rl" style="left:26px;top:{h - 28}px;width:{w - 60}px"></i>'
W1, H1, X1, Y1 = 640, 246, 66, 862
hx, hy = 548, 792  # the bank's head in the scene
s1 = scene("s1", "forest", f"""{ground("g1", "leaf", 1690)}
{part("a1", X1, Y1, W1, H1, 0, W1 * SHARE, SL(W1, H1), r=True)}{banker("k1", hx - 20, hy, 1, 600, part("b1", X1 - hx, Y1 - hy, W1, H1, W1 * SHARE, W1, SL(W1, H1), l=True))}
{you("y1", 60, 1082, .66, "h_fist", "h_fist")}
{strip("h1a", "MOST OF THIS", 100, 280, 150, "cream", pad=(30, 8, 30, 20))}{strip("h1b", "ISN’T YOURS", 104, 458, 176, "red", CREAM, pad=(30, 8, 30, 22))}""")

# 2. you pay, and only a quarter comes off the loan ----------------------------------------------------------------
W2, H2, X2, Y2 = 800, 350, 90, 596
CI = f'<svg class="ov2" viewBox="0 0 800 350" style="width:800px;height:350px">{ink("ci2", "M584 44C602 10 764 6 784 46C796 90 616 104 580 68C566 46 612 18 690 14", RED, 9)}</svg>'
A2 = PP("RM617", 4, 92, 76, CREAM, f"width:{W2 * SHARE - 16:.0f}px;text-align:center") + PP("OFF THE<br>LOAN", 4, 192, 50, CREAM, f"width:{W2 * SHARE - 16:.0f}px;text-align:center;line-height:1.1")
S2 = PP("HOME LOAN", 30, 24, 60) + PP("MONTH 1", 590, 24, 60, "#8a8272") + PP("RM2,327", 26, 116, 190)
s2 = scene("s2", "mustard", f"""{part("b2", X2, Y2, W2, H2, W2 * SHARE, W2, S2 + PP("?", 688, 112, 194, RED, i="q2") + CI, l=True)}{part("a2", X2, Y2, W2, H2, 0, W2 * SHARE, S2, r=True)}{part("t2", X2, Y2, W2, H2, 0, W2 * SHARE, A2, "deep", r=True)}
<div id="sc2" class="gp" style="left:{X2 + W2 * SHARE - 130:.0f}px;top:860px;width:260px;height:600px">{img("sc2o", "scio", 0, 0, 260)}{img("sc2c", "scic", 41, 0, 178)}</div>
{ground("g2", "ink", 1840)}{you("y2", 100, 1262, .66)}{banker("k2", 560, 1262, .62, 600, "".join(img(f"co{n}", "coin", 206, 130, 190) for n in range(4)))}
{strip("h2a", "YOU PAY", 104, 262, 84, "ink", CREAM, pad=(22, 6, 22, 12))}{strip("h2b", "RM2,327 A MONTH", 104, 366, 122, "cream", pad=(28, 8, 28, 18))}""")

# 3. the rest is interest; when does it flip? -------------------------------------------------------------------
W3, H3 = 480, 300
B3 = PP("RM1,710", 34, 60, 128, CREAM)
s3 = scene("s3", "sky", f"""{banker("k3", 150, 770, 1.18, 640, part("b3", 80, 14, W3, H3, 0, W3, B3, "red", l=True))}
{strip("h3a", "THE REST?", 104, 262, 96, "cream")}{strip("h3b", "INTEREST", 104, 376, 196, "red", CREAM, pad=(32, 8, 32, 24))}
{strip("h3c", "WHEN DOES", 104, 262, 130, "ink", CREAM)}{strip("h3d", "THAT FLIP?", 104, 412, 184, "mustard", pad=(32, 8, 32, 24))}""")

# 4. the see-saw: one disc = RM100 --------------------------------------------------------------------------------
CW, STEP = 190, 26
def tower(p, x, n, src, w=CW):  # n discs from the plank up; each one is its own picture so it can hop
    return "".join(img(f"{p}{k}", src, x, -STEP * k - 74, w) for k in range(n))
s4 = scene("s4", "cream", f"""{ground("g4", "ink", 1800)}{cut("fu4", 330, 1106, 300, 760, [(150, 0), (300, 760), (0, 760)], "blue")}
{you("y4", 46, 1330, .5)}{banker("k4", 640, 1310, .52, 600)}
<div id="bm4" class="gp" style="left:90px;top:1034px;width:780px;height:84px">{tower("l", 58, 12, "chipt")}{tower("r", 532, 17, "chipr")}{cut("pk4", 0, 0, 780, 80, [(4, 2), (776, 0), (780, 78), (0, 80)], "kraft").replace("<div ", "<div data-layout-allow-occlusion ", 1)}{PP("OFF YOUR LOAN", 26, 18, 46, "#0a363b")}{PP("INTEREST", 566, 18, 46, "#7a1a08").replace("<b ", "<b data-layout-allow-occlusion ", 1)}</div>
{note("n4", "1 disc =<br>RM100", 408, 904, 54, INK, "text-align:center;")}
{strip("h4a", "YEAR 5?", 104, 262, 168, "mustard")}{strip("h4b", "NO.", 640, 262, 168, "red", CREAM)}{strip("h4c", "YEAR 10?", 104, 262, 168, "mustard")}{strip("h4d", "STILL NO.", 330, 452, 120, "red", CREAM)}{strip("h4e", "YEAR 17!", 104, 262, 250, "forest", CREAM, pad=(34, 8, 34, 28))}""")

# 5. the trick up your sleeve --------------------------------------------------------------------------------------
s5 = scene("s5", "red", f"""<div id="hd5" class="gp" style="left:250px;top:640px;width:760px;height:1400px">
<div id="cd5" class="gp" style="left:60px;top:-10px;width:380px;height:530px">{cut("cd5p", 0, 0, 380, 530, [(14, 0), (366, 0), (380, 14), (380, 516), (366, 530), (14, 530), (0, 516), (0, 14)], "cream")}{PP("+RM200", 0, 128, 118, "#23686b", "width:380px;text-align:center")}{PP("A MONTH", 0, 262, 66, INK, "width:380px;text-align:center")}{PP("+", 24, 14, 74, "#23686b")}{PP("+", 316, 440, 74, "#23686b")}</div>
{img("hd5h", "h_pinch", 210, 330, 430, "transform:rotate(168deg);")}{cut("cf5", 330, 780, 330, 900, [(10, 20), (170, 0), (322, 34), (330, 900), (0, 900)], "mustard")}{"".join(cut(f"cs5{n}", 372 + n * 66, 800, 16, 860, [(0, 0), (16, 0), (16, 860), (0, 860)], "teal", shadow=False) for n in range(4))}</div>
{strip("h5", "THE TRICK", 104, 290, 214, "cream", INK, pad=(34, 8, 34, 24))}""")

# 6. the whole loan on one long receipt ------------------------------------------------------------------------------
RH, RW, RX, RY = 130, 400, 500, 560
CY = RH * 30 - 22  # RM200 extra ends the loan after 29 years and 10 months, so the cut is just inside year 30
def years(a, b): return "".join(PP(f"YEAR {n}", 0, (n - 1) * RH + 28, 78, INK if n < 31 else "#a32a10", f"width:{RW}px;text-align:center") + f'<i class="rl" style="left:34px;top:{n * RH - 5}px;width:{RW - 68}px;height:5px"></i>' for n in range(a, b))
def rollp(i, y0, y1, body, bg):
    p = "polygon(" + ", ".join(f"{a:.0f}px {b:.0f}px" for a, b in ([(0, y0), (RW, y0), (RW, y1), (0, y1)])) + ")"
    return f'<div id="{i}" class="gp" style="left:0;top:0;width:{RW}px;height:{RH * 35}px"><i class="fu" style="clip-path:{p};background:rgba(22,16,10,.32);transform:translate(8px,12px)"></i><div class="fu" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);background-size:1300px 2140px">{body}</div></div>'
s6 = scene("s6", "teal", f"""{ground("g6", "ink", 1840)}<div id="ro6" class="gp" data-layout-allow-overlap style="left:{RX}px;top:{RY}px;width:{RW}px;height:{RH * 35}px">{rollp("ra6", 0, CY, years(1, 31), "cream")}{rollp("rb6", CY, RH * 35, years(30, 36), "cream")}</div>
{you("y6", 60, 1262, .7)}
<div id="sc6" class="gp" style="left:640px;top:{RY + CY - 26 * RH - 130}px;width:600px;height:260px"><div class="gp" style="left:170px;top:-170px;width:260px;height:600px;transform:rotate(-90deg)">{img("sc6o", "scio", 0, 0, 260)}{img("sc6c", "scic", 41, 0, 178)}</div></div>
{strip("h6a", "+RM200 A MONTH", 104, 262, 118, "mustard")}{strip("h6b", "5 YEARS", 60, 640, 128, "red", CREAM)}{strip("h6c", "EARLIER", 60, 796, 128, "red", CREAM)}""")

# 7. the bank bites and misses ----------------------------------------------------------------------------------------
s7 = scene("s7", "leaf", f"""{ground("g7", "ink", 1800)}{banker("k7", 470, 740, .92, 600)}
<div id="st7" class="gp" style="left:96px;top:815px;width:620px;height:150px">{cut("st7p", 0, 0, 620, 146, [(x, 0 if n % 2 else 12) for n, x in enumerate(range(0, 621, 31))] + [(620 - x, 146 if n % 2 else 134) for n, x in enumerate(range(0, 621, 31))], "red")}{PP("YEARS 31 TO 35", 40, 36, 80, CREAM)}</div>
{you("y7", 90, 955, .62)}
{strip("h7o", "OVER", 104, 262, 84, "ink", CREAM, pad=(22, 6, 22, 12))}{strip("h7a", '<span id="h7n">RM74,000</span>', 104, 366, 190, "red", CREAM, pad=(32, 8, 32, 24))}{strip("h7b", "LESS INTEREST", 104, 590, 88, "cream")}""")

# 8. tell the bank what the extra is for ------------------------------------------------------------------------------
row8 = lambda n, y, t, s: f'<i class="bx" style="left:52px;top:{y}px"></i>' + PP(t, 172, y + (92 - s) / 2, s)
s8 = scene("s8", "kraft", f"""{ground("g8", "ink", 1800)}{you("y8", 60, 1262, .64)}{banker("k8", 560, 1262, .6, 600)}
<div id="lt8" class="gp" style="left:104px;top:610px;width:760px;height:540px">{paper("lt8p", 0, 0, 760, 520, PP("DEAR BANK, MY EXTRA RM200 IS TO:", 44, 34, 52), row8(0, 150, "CUT THE LOAN", 104) + row8(1, 330, "PAY NEXT MONTH EARLY", 66))}
<svg class="ov2" viewBox="0 0 760 520" style="width:760px;height:520px">{ink("tk8", "M58 196L96 240L182 118", "#23686b", 22)}{ink("ln8", "M168 378C300 366 460 390 700 372", RED, 13)}</svg>{note("n8", "some loans do this", 330, 446, 50, RED)}</div>
<div id="pen8" class="gp" style="left:170px;top:270px;width:150px;height:560px">{img("pen8i", "pen", 0, 0, 118)}</div>
{strip("h8a", "TELL YOUR BANK:", 104, 262, 104, "ink", CREAM)}{strip("h8b", "“CUT THE LOAN”", 104, 384, 132, "red", CREAM, pad=(26, 8, 26, 18))}{strip("h8c", "SOME WON’T", 104, 262, 104, "ink", CREAM)}{strip("h8d", "UNLESS YOU ASK", 104, 384, 132, "mustard", pad=(26, 8, 26, 18))}""")

# 9. comment ------------------------------------------------------------------------------------------------------------
s9 = scene("s9", "blue", f"""{strip("c9a", "COMMENT", 108, 262, 108, "ink", CREAM)}{strip("c9b", "“EXTRA”", 108, 394, 196, "cream", pad=(30, 8, 30, 24))}{note("c9n", "to try your own loan", 124, 648, 74, CREAM)}
<div id="ca9" class="gp" style="left:250px;top:770px;width:520px;height:705px">{img("ca9i", "calc", 0, 0, 520)}{PP("5 YEARS LESS", 62, 90, 74, "#f7c04a", i="ca9t")}{PP("EXTRA", 286, 578, 70, CREAM, i="ca9k")}</div>
<div id="hand9" class="gp" style="left:488px;top:1404px;width:430px;height:1200px">{img("hand9i", "h_point", 0, 0, 380)}{cut("cuff9", 44, 690, 280, 520, [(6, 14), (120, 0), (268, 20), (280, 520), (0, 520)], "mustard")}</div>""")

order = [s2, s3, s4, s5, s6, s7, s8, s9, s1]  # later scenes slide in over earlier ones; the hook comes back last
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
BREAKS = {"vo01": [-5], "vo02": [3, 3, 3, 3, 4], "vo03": [4, 5], "vo04": [3], "vo05": [4], "vo06": [2], "vo07": [4], "vo08": [4, 3, 4, 3], "vo09": [3, 2], "vo10": [4, 5, 2, 3], "vo11": [3]}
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
    <div id="ill" class="clip" data-start="1.98" data-duration="21.3" data-track-index="1">Illustration: RM600K condo, 90%<br>loan, 3.8% a year for 35 years.</div>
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
    <title>Most of this isn’t yours</title>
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
