#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 28.4
START = {"vo01": .10, "vo02": 1.95, "vo03": 5.30, "vo04": 8.95, "vo05": 10.40, "vo06": 15.45, "vo07": 20.10, "vo08": 25.00}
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
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
rules = lambda x, y, n, w, gap=30: "".join(f'<i class="rl" style="left:{x}px;top:{y + k * gap}px;width:{w * (1 if k % 3 else .8):.0f}px"></i>' for k in range(n))
# eyes, the land as a character, number candles, flames ------------------------------------------------------------------
def eye(i, cx, cy, d):
    """a paper eye. tools/motion.js moves the pupil (-pu) and the lid (-lid)"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px"><i id="{i}-pu" style="left:{d * .24:.1f}px;top:{d * .24:.1f}px;width:{d * .40:.1f}px;height:{d * .40:.1f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def oval(i, cx, cy, w, h, c="#121416", rim=7): return f'<div id="{i}" class="gp" style="left:{cx - w / 2:.0f}px;top:{cy - h / 2:.0f}px;width:{w}px;height:{h}px;border-radius:50%;background:{c};border:{rim}px solid {CREAM}"></div>'
def landhead(p, x, y, w, hat=True):
    """a plot of land as a head: grass for hair, earth for a face, a party hat it has no good reason to wear"""
    h = w * 673 / 737
    return f'<div id="{p}-head" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w}px;height:{h:.0f}px">{img(p + "-hd", "plot", 0, 0, w)}{eye(p + "a", w * .30, h * .56, round(w * .20))}{eye(p + "b", w * .66, h * .56, round(w * .20))}{oval(p + "-shut", w * .48, h * .80, round(w * .13), round(w * .09))}{oval(p + "-blow", w * .48, h * .80, round(w * .22), round(w * .20))}' + (f'<div id="{p}-hat" class="gp" style="left:{w * .56:.0f}px;top:{-w * .33:.0f}px;width:{w * .34:.0f}px;height:{w * .45:.0f}px">{img(p + "-hi", "hat", 0, 0, round(w * .34))}</div>' if hat else "") + "</div>"
def land(p, x, y, k, hw=470, hl="h_fist", hr="h_fist"):
    """the land in the green frock coat. (x, y) is the top left of a 640 x 1600 box, scaled by k"""
    hh = hw * 673 / 737; X, Y = 96, hh - 40
    legs = "".join(cut(f"{p}-g{n}", X + 70 + n * 200, Y + 770, 130, 260, [(20, 0), (104, 0), (100, 214), (128 if n else 104, 256), (18 if n else 2, 256), (30, 214)], "ink", shadow=False) for n in (0, 1))
    return person(p, x, y, k, 640, 1600, legs + sleeve(p + "-al", "leafy_l", X + 42, Y + 178, hl, 124) + sleeve(p + "-ar", "leafy_r", X + 408, Y + 178, hr, 124, True) + img(p + "-b", "leafy_b", X, Y, 473) + landhead(p, 320 - hw / 2, 0, hw))
def flame(p, x, y, w):
    """a big flame, foot at (x, y): three flicker poses and one bent by the wind"""
    W, H = w, round(w * 1.72)
    return f'<div id="{p}" class="gp" style="left:{x - W / 2:.0f}px;top:{y - H}px;width:{W}px;height:{H}px;transform-origin:50% 100%">' + "".join(f'<img id="{p}{n}" class="i" src="assets/img/fl{n}.webp" alt="" style="left:0;bottom:0;width:{W}px" />' for n in "012b") + "</div>"
def smoke(p, x, y, w): return f'<div id="{p}" class="gp" style="left:{x - w / 2:.0f}px;top:{y - w * 2.77:.0f}px;width:{w}px;height:{w * 2.77:.0f}px">' + "".join(img(f"{p}{n}", f"sm{n}", 0, 0, w) for n in range(3)) + "</div>"
DW = {n: tuple(map(int, subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", R / f"assets/img/n{n}.webp"], capture_output=True, text=True).stdout.strip().split("x"))) for n in range(10)}
def numbers(p, cx, foot, h, gap=10):
    """two number candles side by side, standing on `foot`. Every digit is there; tools/motion.js shows one per place, so the count is real"""
    k = h / 656; w = 363 * k
    slot = lambda s, c: f'<div id="{p}{s}" class="gp" style="left:{c - w / 2:.0f}px;top:{foot - h}px;width:{w:.0f}px;height:{h}px">' + "".join(f'<img id="{p}{s}{n}" class="i" src="assets/img/n{n}.webp" alt="" style="left:{(w - DW[n][0] * k) / 2:.0f}px;bottom:0;width:{DW[n][0] * k:.0f}px" />' for n in range(10)) + "</div>"
    a, b = cx - w / 2 - gap / 2, cx + w / 2 + gap / 2
    return slot("a", a) + slot("b", b) + flame(p + "fa", a, foot - h + 26 * k, round(118 * k)) + flame(p + "fb", b, foot - h + 26 * k, round(118 * k))
def bunting(i, y=20, sag=80):
    n = 13; pt = lambda u: (-30 + 1140 * u, y + sag * 4 * u * (1 - u)); out = [ink(i + "s", f"M-30 {y}Q540 {y + 2 * sag} 1110 {y}", CREAM, 7)]
    for j in range(n):
        (a, b), (c, d) = pt((j + .12) / n), pt((j + .88) / n); out.append(f'<path d="M{a:.0f} {b:.0f}L{c:.0f} {d:.0f}L{(a + c) / 2 + rnd.uniform(-5, 5):.0f} {(b + d) / 2 + 84:.0f}Z" fill="{(RED, MUST, CREAM, TEAL)[j % 4]}" />')
    return svg(i, "".join(out))

# 1. hook: a brand-new condo on a birthday cake. 99 candles, 20 are out (tools/props/prep7.py places and counts them) ------------
CX, CY1 = -116, 990  # the cake pictures are 1312 x 954 and share one frame
TWX, TWY, TWW, TWH = CX + 656 - 104, CY1 + 335 - 500, 208, 500
def tower1(p): return f"""<div id="{p}" class="gp" style="left:{TWX}px;top:{TWY}px;width:{TWW}px;height:{TWH}px"><i class="fu" style="background:rgba(22,16,10,.32);transform:translate(9px,10px)"></i><div class="fu" style="overflow:hidden;box-shadow:0 0 0 8px {CREAM}">{img(p + "i", "ts0", 0, 0, 262)}</div>{eye(p + "a", 58, 96, 78)}{eye(p + "b", 146, 96, 78)}{oval(p + "-mo", 102, 172, 46, 30)}<div id="{p}-hat" class="gp" style="left:38px;top:-158px;width:128px;height:170px">{img(p + "hi", "hat", 0, 0, 128)}</div></div>"""
s1 = scene("s1", "blue", f"""{bunting("bn1")}{ground("g1", "ink", 1800)}{img("ck1", "cake", CX, CY1, 1312)}{"".join(img(f"cb1{n}", f"cb{n}", CX, CY1, 1312) for n in range(4))}{tower1("t1")}{"".join(img(f"cf1{n}", f"cf{n}", CX, CY1, 1312) for n in range(4))}
{smoke("sa1", 148, 1150, 84)}{smoke("sb1", 226, 1130, 100)}
{strip("h1a", "WHO BLEW OUT", 104, 270, 128, "cream", pad=(28, 8, 28, 18))}{strip("h1b", "20 CANDLES?", 104, 436, 156, "red", CREAM, pad=(32, 8, 32, 24))}""")

# 2. brand new, and nobody is in ----------------------------------------------------------------------------------------------------
D2, Y2 = 196, 520
CB = "M0 0L168 0M0 0L0 168M0 0L118 118M44 0Q36 36 0 44M92 0Q74 74 0 92M140 0Q112 112 0 140"
s2 = scene("s2", "mustard", f"""{cut("g2", -80, 1378, 1260, 640, rag(1260) + [(1260, 640), (0, 640)], "ink")}<div id="mt2" class="gp" style="left:230px;top:1440px;width:620px;height:190px">{cut("mt2p", 0, 0, 620, 180, [(44, 0), (576, 2), (618, 178), (2, 180)], "red")}{PP("WELCOME", 0, 46, 104, CREAM, "width:620px;text-align:center")}</div>{img("dc2", "doorbig", D2, Y2, 689)}
<div id="do2" class="gp" style="left:{D2 + 689 - 851}px;top:{Y2 - 5}px;width:851px;height:881px">{img("do2i", "dooropen", 0, 0, 851)}<svg class="ov2" viewBox="0 0 851 881" style="width:851px;height:881px"><g transform="translate(276 82)">{ink("cw2", CB, "#cfc7b4", 4)}</g></svg></div>
{note("e2a", "hello?", D2 + 232, Y2 + 200, 150, CREAM)}{note("e2b", "hello?", D2 + 300, Y2 + 360, 100, "#cfc7b4")}{note("e2c", "hello?", D2 + 356, Y2 + 480, 64, "#a49d8d")}
<div id="hd2" class="gp" style="left:640px;top:{Y2 + 210}px;width:900px;height:420px"><div class="gp" style="left:0;top:0;width:260px;height:900px;transform-origin:130px 130px;transform:rotate(74deg)">{cut("hd2c", 34, -560, 190, 600, [(8, 0), (184, 0), (176, 590), (92, 600), (14, 588)], "red")}{img("hd2h", "h_fist", 8, 0, 244)}</div></div>
{strip("h2a", "BRAND NEW", 104, 270, 184, "cream", pad=(32, 8, 32, 24))}{strip("h2b", "NOBODY’S IN", 104, 270, 178, "red", CREAM, pad=(32, 8, 32, 24))}""")

# 3. 99 becomes 79 --------------------------------------------------------------------------------------------------------------------
s3 = scene("s3", "forest", f"""{ground("g3", "ink", 1760)}{img("ck3", "cake", CX, 838, 1312)}{numbers("n3", 540, 1146, 520)}
{strip("h3a", "99-YEAR LEASE", 104, 270, 140, "cream", pad=(30, 8, 30, 20))}{strip("h3b", "20 YEARS GONE", 104, 270, 146, "red", CREAM, pad=(30, 8, 30, 20))}""")

# 4. the line-up -------------------------------------------------------------------------------------------------------------------------
sign = lambda i, t, x, y, w: f'<div id="{i}" class="gp" style="left:{x}px;top:{y}px;width:{w}px;height:220px"><svg class="ov2" viewBox="0 0 {w} 220" style="width:{w}px;height:220px">{ink(i + "l", f"M{w * .3:.0f} 0L{w * .1:.0f} 104M{w * .7:.0f} 0L{w * .9:.0f} 104", INK, 5)}</svg>{cut(i + "p", 0, 96, w, 112, [(3, 2), (w - 2, 0), (w, 110), (0, 112)], "cream")}{PP(t, 0, 116, 74, INK, f"width:{w}px;text-align:center")}</div>'
lines = "".join(f'<path d="M-20 {y}H1100" stroke="#a9a08c" stroke-width="{7 if n % 2 == 0 else 4}"/>' for n, y in enumerate(range(520, 1500, 90)))
s4 = scene("s4", "kraft", f"""{svg("wl4", lines)}{cut("g4", -80, 1486, 1260, 540, rag(1260) + [(1260, 540), (0, 540)], "deep")}
<div id="p4a" class="gp" style="z-index:3;left:0;top:0;width:1080px;height:1920px">{you("y4", 40, 760, .68)}{sign("g4a", "BUYER", 70, 972, 236)}</div>
<div id="p4b" class="gp" style="z-index:2;left:0;top:0;width:1080px;height:1920px">{banker("k4", 344, 640, .58, 600)}{sign("g4b", "BANK", 412, 962, 236)}</div>
<div id="p4c" class="gp" style="z-index:1;left:0;top:0;width:1080px;height:1920px">{land("l4", 700, 700, .58, 560)}{sign("g4c", "LAND", 768, 972, 236)}</div>
<div class="gp" style="left:0;top:0;z-index:4">{strip("h4", "WHO DID IT?", 104, 270, 180, "mustard", pad=(34, 8, 34, 26))}</div>""")

# 5. caught in the act -----------------------------------------------------------------------------------------------------------------
s5 = scene("s5", "red", f"""{cut("g5", -80, 1476, 1260, 540, rag(1260) + [(1260, 540), (0, 540)], "ink")}{landhead("l5", 250, 800, 780)}
<div id="cn5" class="gp" style="left:92px;top:1010px;width:190px;height:640px">{img("cn5i", "cand", 0, 0, 190)}</div>{flame("f5", 178, 1040, 150)}{smoke("sm5", 186, 1010, 140)}
<svg id="ws5" class="ov" viewBox="0 0 1080 1920">{ink("w5a", "M530 1388C410 1396 330 1290 268 1110", CREAM, 11)}{ink("w5b", "M524 1424C380 1440 300 1350 250 1210", CREAM, 9)}{ink("w5c", "M536 1350C450 1340 350 1240 290 1050", CREAM, 9)}</svg>
{strip("h5", "THE LAND.", 104, 270, 214, "cream", pad=(36, 10, 36, 30))}""")

# 6. when the clock starts ----------------------------------------------------------------------------------------------------------------
GY = 1000  # the top edge of the land
rowc = lambda r, x0, y: "".join(f'<div id="c6{r * 10 + n}" class="gp" style="left:{x0 + n * 39}px;top:{y}px;width:42px;height:190px">{img(f"c6{r * 10 + n}c", "cand", 0, 62, 42)}{img(f"c6{r * 10 + n}f", f"fl{n % 3}", 1, 8, 38)}{img(f"c6{r * 10 + n}s", f"sm{n % 3}", 8, -18, 26)}</div>' for n in range(10))
s6 = scene("s6", "sky", f"""{cut("g6", -80, 1470, 1260, 560, rag(1260) + [(1260, 560), (0, 560)], "ink")}{img("pl6", "plotw", -314, GY, 1709)}{eye("l6a", 400, 1350, 104)}{eye("l6b", 640, 1350, 104)}{oval("l6-shut", 520, 1424, 70, 48)}
<div id="tw6" class="gp" style="left:816px;top:{GY + 70 - 420}px;width:150px;height:420px;overflow:hidden"><div id="tw6i" class="gp" style="left:8px;top:8px;width:134px;height:420px;overflow:hidden;box-shadow:0 0 0 8px {CREAM}">{img("tw6p", "ts0", 0, 0, 168)}</div></div>
<div id="tt6" class="gp" style="left:112px;top:{GY - 270}px;width:270px;height:350px">{cut("tt6p", 0, 0, 270, 350, [(0, 3), (268, 0), (270, 346), (3, 350)], "cream").replace("<div ", "<div data-layout-allow-occlusion ", 1)}{PP("LAND TITLE", 20, 22, 54)}{rules(22, 100, 3, 224, 34)}<div id="st6" class="gp" style="left:28px;top:208px;width:214px;height:112px"><svg class="ov2" viewBox="0 0 214 112" style="width:214px;height:112px"><rect x="6" y="6" width="202" height="100" rx="12" fill="none" stroke="{RED}" stroke-width="10"/></svg>{PP("DAY 1", 0, 22, 70, "#bf3413", "width:214px;text-align:center")}</div></div>
{rowc(0, 402, GY - 96)}{rowc(1, 420, GY - 50)}
<svg id="ar6" class="ov" viewBox="0 0 1080 1920">{ink("ar6a", "M168 418C96 500 96 600 176 700", RED, 14)}{ink("ar6b", "M126 678L180 704L186 642", RED, 14)}</svg>
<div id="rb6" class="gp" style="left:96px;top:{GY - 380}px;width:300px;height:306px">{img("rb6i", "rubber", 0, 0, 300)}</div>
<div id="wa6" class="gp" style="left:470px;top:446px;width:300px;height:346px">{img("wa6i", "watch", 0, 0, 300)}<div id="wh6" class="gp" style="left:142px;top:96px;width:14px;height:112px;background:{RED};border-radius:7px;transform-origin:7px 104px"></div>{oval("wd6", 149, 201, 36, 36, INK, 0)}</div>
<div id="ky6" class="gp" style="left:816px;top:{GY - 616}px;width:150px;height:306px">{img("ky6i", "key", 0, 0, 150)}</div>
<svg id="xx6" class="ov" viewBox="0 0 1080 1920">{ink("x6a", f"M806 {GY - 590}L976 {GY - 340}", RED, 26)}{ink("x6b", f"M976 {GY - 590}L806 {GY - 340}", RED, 26)}</svg>
{strip("h6y", "20 YEARS", 452, 806, 66, "mustard", pad=(20, 6, 20, 12))}{strip("h6a", "CLOCK STARTS HERE", 104, 270, 108, "red", CREAM)}{strip("h6b", "NOT HERE", 104, 270, 184, "ink", CREAM, pad=(28, 8, 28, 20))}""")

# 7. thirty-five more ----------------------------------------------------------------------------------------------------------------------
BD = [(20, 0), (310, 0), (300, 90), (262, 70), (250, 160), (214, 130), (196, 230), (166, 186), (142, 246), (118, 180), (92, 214), (78, 132), (46, 150), (36, 70)]
s7 = scene("s7", "teal", f"""{ground("g7", "ink", 1720)}{cut("tb7", 430, 1118, 620, 90, [(4, 4), (616, 0), (620, 86), (0, 90)], "kraft")}{cut("tl7", 500, 1200, 60, 560, [(6, 0), (60, 0), (48, 560), (0, 560)], "kraft", shadow=False)}{cut("tr7", 920, 1200, 60, 560, [(0, 0), (54, 0), (60, 560), (12, 560)], "kraft", shadow=False)}{numbers("n7", 742, 1136, 476, 8)}
{you("y7", 70, 800, .74)}<div id="bd7" class="gp" style="left:104px;top:968px;width:250px;height:260px;transform-origin:50% 0"><svg class="ov2" viewBox="0 0 250 260" style="width:250px;height:260px"><path d="M38 34C20 92 44 150 74 186C92 210 108 234 125 254C142 234 158 210 176 186C206 150 230 92 212 34C190 58 60 58 38 34Z" fill="#fbf6ea" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/><path d="M125 40C96 6 40 4 6 44C40 40 92 78 125 52C158 78 210 40 244 44C210 4 154 6 125 40Z" fill="#fffdf6" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/><path d="M84 88C84 124 94 156 108 184M125 84V214M166 88C166 124 156 156 142 184M58 82C58 108 66 132 78 150M192 82C192 108 184 132 172 150" fill="none" stroke="#a49d8d" stroke-width="5" stroke-linecap="round"/></svg></div>
<svg id="cn7" class="ov" viewBox="0 0 1080 1920"><path d="M380 1700V1300C380 1240 460 1240 460 1300" fill="none" stroke="{CREAM}" stroke-width="38" stroke-linecap="round"/><path d="M380 1700V1300C380 1240 460 1240 460 1300" fill="none" stroke="#7a4f2a" stroke-width="22" stroke-linecap="round"/></svg>
{strip("h7a", "35-YEAR LOAN", 104, 270, 148, "mustard", pad=(32, 8, 32, 22))}{strip("h7y", '<span id="h7n">YEAR 0</span>', 74, 640, 92, "ink", CREAM)}{strip("h7b", "44 YEARS LEFT", 104, 270, 146, "red", CREAM, pad=(32, 8, 32, 22))}""")

# 8. light them again? ------------------------------------------------------------------------------------------------------------------------
s8 = scene("s8", "ink", f"""{cut("g8", -80, 1690, 1260, 340, rag(1260) + [(1260, 340), (0, 340)], "blue")}<div id="cn8" class="gp" style="left:250px;top:1060px;width:230px;height:760px">{img("cn8i", "cand", 0, 0, 230)}</div>{smoke("sm8", 356, 1060, 112)}
<div id="mt8" class="gp" style="left:520px;top:770px;width:560px;height:900px"><div class="gp" style="left:120px;top:110px;width:154px;height:780px;transform-origin:77px 40px;transform:rotate(-52deg)">{img("mt8m", "match", 0, 0, 154)}<div class="gp" style="left:-20px;top:560px;width:190px;height:700px">{cut("mt8c", -4, 180, 204, 560, [(10, 10), (190, 0), (204, 560), (0, 560)], "mustard")}{img("mt8h", "h_fist", -2, -40, 200, "transform:rotate(180deg);")}</div></div></div>{flame("f8", 712, 930, 170)}
<div id="hs8" class="gp" style="left:470px;top:-760px;width:330px;height:1300px">{cut("hs8c", 10, -260, 310, 900, [(0, 0), (310, 0), (296, 884), (150, 900), (14, 880)], "leaf")}{img("hs8h", "h_point", 10, 600, 310, "transform:rotate(180deg);")}</div>
{strip("h8a", "LIGHT THEM", 104, 270, 168, "cream", pad=(32, 8, 32, 22))}{strip("h8b", "AGAIN?", 104, 474, 208, "mustard", pad=(34, 8, 34, 26))}{strip("h8c", "ASK THE", 104, 270, 150, "cream", pad=(30, 8, 30, 20))}{strip("h8d", "STATE", 104, 452, 208, "leaf", CREAM, pad=(34, 8, 34, 26))}""")

# 9. every neighbour ------------------------------------------------------------------------------------------------------------------------------
KD, WD, HD = 440 / 565, 347, 440
def flat(n, x, y, c, vote):
    ox = x + WD - 547 * KD; good = vote == "YES"
    return f"""{img(f"d9{n}c", "doorc" + c, x, y, WD)}<div id="d9{n}o" class="gp" style="left:{ox:.0f}px;top:{y - 3}px;width:426px;height:443px">{img(f"d9{n}i", "dooro" + c, 0, 0, 426)}</div>
<div id="d9{n}p" class="gp" style="left:{x + 58}px;top:{y + 44}px;width:262px;height:410px;overflow:hidden"><div id="d9{n}q" class="gp" style="left:0;top:0;width:262px;height:410px">{img(f"d9{n}v", "pady" if good else "padn", 0, 0, 262)}{PP(vote, 0, 78, 96, CREAM, "width:252px;text-align:center")}{img(f"d9{n}h", "h_fist", 76, 300, 110)}</div></div>"""
s9 = scene("s9", "cream", f"""{cut("fl9a", -80, 868, 1260, 60, rag(1260) + [(1260, 60), (0, 60)], "ink")}{cut("fl9b", -80, 1398, 1260, 900, rag(1260) + [(1260, 900), (0, 900)], "ink")}
{img("d94", "doorcm", 150, 1512, WD)}{img("d95", "doorct", 580, 1512, WD)}{flat(0, 150, 450, "g", "YES")}{flat(1, 580, 450, "m", "YES")}{flat(2, 150, 978, "t", "YES")}{flat(3, 580, 978, "r", "NO")}
{strip("h9a", "AND EVERY VOTE", 104, 270, 128, "ink", CREAM, pad=(28, 8, 28, 18))}{strip("h9b", "ONE “NO” STOPS IT", 104, 270, 116, "red", CREAM, pad=(28, 8, 28, 18))}""")

# 10. comment ---------------------------------------------------------------------------------------------------------------------------------------
s10 = scene("s10", "leaf", f"""{strip("c10a", "COMMENT", 108, 270, 108, "ink", CREAM)}{strip("c10b", "“LEASE”", 108, 402, 200, "cream", pad=(30, 8, 30, 24))}{note("c10n", "we’ll check the years left for you", 116, 662, 62, CREAM)}
<div id="dt10" class="gp" style="left:170px;top:752px;width:660px;height:700px">{cut("dt10p", 0, 0, 660, 700, [(0, 4), (656, 0), (660, 696), (4, 700)], "cream").replace("<div ", "<div data-layout-allow-occlusion ", 1)}{PP("LAND TITLE", 44, 34, 72)}{rules(46, 128, 1, 568, 40)}{PP("LEASE ENDS:", 44, 154, 62, "#bf3413")}{PP("20", 48, 236, 150, INK)}{PP("??", 206, 236, 150, RED, "", "").replace("<b ", "<b data-layout-allow-overlap data-layout-allow-occlusion ", 1)}{rules(46, 540, 4, 568, 40)}</div>
<div id="mg10" class="gp" style="left:470px;top:860px;width:300px;height:510px;transform-origin:50% 30%">{img("mg10i", "mag", 0, 0, 300)}<div class="gp" data-layout-allow-overlap data-layout-allow-occlusion style="left:46px;top:48px;width:200px;height:200px;border-radius:50%;overflow:hidden;background:#fdf8ec">{PP("??", 20, 10, 176, RED)}</div></div>
<div id="lp10" class="gp" style="left:0;top:0;width:1080px;height:1920px">{landhead("l10", 270, 1470, 600)}</div>""")

order = [s2, s3, s4, s5, s6, s7, s8, s9, s10, s1]  # later scenes slide in over earlier ones; the hook comes back last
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
BREAKS = {"vo01": [-5], "vo02": [5, 4], "vo03": [5, 5], "vo04": [-4], "vo05": [-3, 3, 6, 6], "vo06": [5, 4, 3], "vo07": [5, 5, -5], "vo08": [4, 2]}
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
    #ill, #ill2 {{ position: absolute; left: 56px; top: 150px; height: 88px; background: {CREAM}; color: {INK}; font: 700 28px/1.22 LibreFranklin; letter-spacing: -.4px; padding: 9px 16px; white-space: nowrap; box-shadow: 6px 9px 0 rgba(22,16,10,.28); }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(B)}
    <div id="ill" class="clip" data-start="5.35" data-duration="14.45" data-track-index="1">Example: 99-year lease to 2106.<br>Keys and loan both start in 2027.</div>
    <div id="ill2" class="clip" data-start="20.05" data-duration="4.7" data-track-index="1">Apply before the lease ends. The<br>state sets a premium. General info.</div>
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
    <title>Who blew out 20 candles?</title>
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
