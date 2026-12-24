#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 28.5
START = {"vo01": .10, "vo02": 3.50, "vo03": 6.30, "vo04": 9.05, "vo05": 12.50, "vo06": 14.25, "vo07": 17.70, "vo08": 20.60, "vo09": 24.30}
COUNT = {int(k): v for k, v in json.loads((R / "tools/counts.json").read_text()).items()}  # end of year: [homes, offices + hotels, mixed]
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "CaveatBrush", "LibreFranklin"))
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
ground = lambda i, bg, y=1700, h=420: cut(i, -80, y, 1260, h, rag(1260) + [(1260, h), (0, h)], bg)
def scene(i, bg, body): return f'<div id="{i}" class="sc"><div id="{i}-in" class="sc" style="overflow:visible">{sheet(i + "-bg", bg)}{body}</div></div>'

# the cast, as paper dolls. Sleeves turn at the shoulder -----
DOLL = json.loads((R / "tools/props/dolls.json").read_text())
def sleeve(i, n, sx, sy, hand="h_fist", hw=104, flip=False):
    """a sleeve hung by its shoulder at (sx, sy). tools/motion.js turns it: 0 hangs straight down, minus swings it to the right"""
    m = DOLL[n]; hh = round(hw * 294 / 222)
    return f'<div id="{i}" class="gp" style="left:{sx - m["px"]:.0f}px;top:{sy - m["py"]:.0f}px;width:{m["w"]}px;height:{m["py"] + m["len"] + hh:.0f}px;transform-origin:{m["px"]}px {m["py"]}px">{img(i + "h", hand, m["px"] - hw / 2 + 4, m["py"] + m["len"] + 4, hw, "transform:scaleX(-1);" if flip else "")}{img(i + "s", n, 0, 0, m["w"])}</div>'
def person(p, x, y, k, w, h, inner): return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:{w * k:.0f}px;height:{h * k:.0f}px"><div class="gp" style="left:0;top:0;width:{w}px;height:{h}px;transform-origin:0 0;transform:scale({k})">{inner}</div></div>'
def legs(p, bg, shoe="ink"):
    f = lambda n, dx: cut(f"{p}-f{n}", 78 + dx, 1204, 170, 64, [(20, 0), (130, 0), (168, 40), (168, 62), (2, 62), (2, 26)] if n else [(150, 0), (40, 0), (2, 40), (2, 62), (168, 62), (168, 26)], shoe)
    return f(0, -38) + f(1, 142) + cut(p + "-tr", 78, 668, 270, 560, [(14, 0), (256, 0), (266, 540), (150, 544), (137, 160), (120, 544), (4, 540)], bg)
# clothes: body picture and its place, then the two shoulders, all inside a 430 x 1300 box whose feet stand at (215, 1268)
WEAR = {"suit": (-6, 250, (58, 352), (372, 352)), "porter": (-21, 214, (24, 394), (386, 394)), "jean": (-6, 250, (44, 378), (360, 378)), "stripe": (30, 250, (72, 386), (350, 388))}
HEAD = {"brief": (340, 306), "bell": (344, 292), "cook": (344, 295), "sofa": (430, 320), "lamp": (330, 342)}
def doll(p, x, y, k, wear, head, bg, shoe="ink", extra=""):
    """(x, y) is where the feet stand"""
    X, Y, l, r = WEAR[wear]; w, h = HEAD[head]
    alt = {"brief": img(p + "-ho", "briefo", 215 - w / 2, 296 - w * 511 / 488, w), "cook": img(p + "-ho", "cooko", 215 - w * 522 / 1034, 296 - w * 586 / 517, round(w * 522 / 517))}.get(head, "")
    inner = legs(p, bg, shoe) + img(p + "-b", wear + "_b", X, Y, DOLL[wear + "_b"]["w"]) + f'<div id="{p}-head" class="gp" style="left:0;top:0;width:430px;height:300px">{img(p + "-hc", head, 215 - w / 2, 296 - h, w)}{alt}</div>' + sleeve(p + "-al", wear + "_l", *l) + sleeve(p + "-ar", wear + "_r", *r, flip=True) + extra
    CAST[p] = dict(k=k, x=x, y=y, l=l, r=r, L=DOLL[wear + "_l"]["len"] + 66, alt=bool(alt))
    return person(p, x - 215 * k, y - 1268 * k, k, 430, 1300, inner)
CAST = {}
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
center = lambda s: s.replace('class="st ', 'class="st c ', 1)
unit = lambda i, n, x, y, w: img(i, "u_" + n, x, y, w)
def flag(i, x, y, s=1.):
    """the marker tied to the rope: a green pennant with a knot. (x, y) is the point on the rope"""
    return f'<div id="{i}" class="gp" style="left:{x}px;top:{y}px;width:0;height:0"><div class="gp" style="left:0;top:0;width:0;height:0;transform:scale({s})">{cut(i + "p", -74, 10, 148, 190, [(0, 0), (148, 6), (78, 190)], "forest")}{cut(i + "s", -46, 46, 92, 26, [(0, 2), (92, 5), (82, 26), (10, 22)], "cream", shadow=False)}{cut(i + "k", -28, -32, 56, 64, [(8, 0), (48, 3), (56, 30), (46, 64), (6, 60), (0, 28)], "forest")}</div></div>'
def rope(i, x, y, w=1214):
    """two halves that meet at the marker, so one side can sag"""
    h = lambda s, l, o, off: f'<div id="{i}{s}" class="gp" style="left:{l}px;top:{y - 27}px;width:{w}px;height:63px;overflow:hidden;transform-origin:{o} 27px">{img(i + s + "i", "rope", off, 0, 2428)}</div>'
    return h("l", x - w, f"{w}px", 0) + h("r", x, "0px", -w)

# 1. hook: both sides are already pulling. The film ends here too ------------------------------------------------------
R1 = 1330
SKY = [("b2", -70, 250, 760), ("b1", 120, 200, 900), ("b3", 290, 230, 1010), ("b1", 470, 170, 1120), ("b3", 610, 220, 940), ("b2", 790, 210, 1040), ("b1", 930, 260, 800)]
s1 = scene("s1", "mustard", f"""{"".join(img(f"sk{n}", "t_" + t, x, y, w) for n, (t, x, w, y) in enumerate(SKY))}{ground("g1", "leaf", 1690)}
{doll("b1", 226, 1772, .78, "porter", "bell", "ink")}{doll("i1", 846, 1772, .78, "jean", "sofa", "blue")}
{rope("r1", 540, R1)}{doll("a1", 385, 1804, .7, "suit", "brief", "ink")}{doll("h1", 695, 1804, .7, "stripe", "cook", "teal", "red")}{flag("f1", 540, R1)}
{strip("h1a", "OFFICES", 104, 262, 190, "blue", CREAM, pad=(32, 8, 32, 24))}{strip("h1b", "OR HOMES?", 104, 478, 190, "red", CREAM, pad=(32, 8, 32, 24))}
{strip("c1a", "FOLLOW", 104, 262, 120, "ink", CREAM, pad=(26, 8, 26, 18))}{strip("c1b", "senanghomes", 104, 404, 144, "cream", pad=(32, 4, 32, 30))}{note("c1n", "for more information like this", 112, 606, 78, INK)}""")

# 2, 4 to 7. the field: the flag is the score, one step for each skyscraper. The two hills hold every tower counted ---------
R2, FEET, STEP, COLS = 1500, 1745, 11, 15
def hill(side):
    out, tot = [], COUNT[2026][0 if side == "R" else 1]
    kinds = ("ha", "hb", "ha", "hb", "hb") if side == "R" else ("oa", "ob", "oa", "ho", "ob")
    for n in range(tot):
        row, col = divmod(n, COLS); x = 562 + col * 32 if side == "R" else 482 - col * 32
        out.append(unit(f"u{side}{n}", kinds[(n * 7 + row) % 5], x, 1050 - row * 64 - (n * 5 % 3) * 3, 38))
    return "".join(reversed(out))  # the back rows first
TAPE = 42 * STEP
ruler = f'<div id="ru2" class="gp" data-layout-allow-overflow style="left:{540 - TAPE - 12}px;top:1772px;width:{2 * TAPE + 24}px;height:62px">{cut("ru2p", 0, 0, 2 * TAPE + 24, 62, [(0, 3), (2 * TAPE + 22, 0), (2 * TAPE + 24, 60), (3, 62)], "cream")}<i class="tk" style="left:12px;width:{2 * TAPE + 2}px"></i>' + "".join(PP(str(abs(n)), 12 + TAPE + n * STEP - 30, 24, 32, INK, "width:60px;text-align:center") for n in range(-40, 41, 10)) + "</div>"
rays = '<svg id="ry2" class="ov" viewBox="0 0 1080 1920">' + "".join(f'<path d="M540 980L{540 + 2200 * math.cos(a * .3927 - .1):.0f} {980 + 2200 * math.sin(a * .3927 - .1):.0f}L{540 + 2200 * math.cos(a * .3927 + .1):.0f} {980 + 2200 * math.sin(a * .3927 + .1):.0f}Z" fill="#fbf6ea" fill-opacity=".42"/>' for a in range(16)) + "</svg>"
big = lambda i, t, x, y, s, bg, w=None, c=CREAM: center(strip(i, t, x, y, s, bg, c, pad=(24, 6, 24, round(s * .12)), align="center", w=w))
SH = [cut(f"pa{n}", 540, 1420, 62, 80, [(0, 4), (60, 0), (62, 78), (3, 80)], "cream") for n in range(8)]
s2 = scene("s2", "sky", f"""<div id="z2" class="sc" style="overflow:visible"><div id="m2" class="sc" style="overflow:visible">{sheet("m2-bg", "mustard")}{rays}</div>
{cloud("cl2a", 60, 760, 300)}{cloud("cl2b", 700, 700, 260)}{hill("L")}{hill("R")}{ground("g2", "leaf", 1116, 1100)}{ground("g2b", "forest", 1690)}
<div id="w2" class="sc" style="overflow:visible">{ruler}{cut("sk2", 531, 1560, 18, 232, [(0, 0), (18, 0), (15, 232), (4, 232)], "ink")}{cut("sk2t", 514, 1536, 52, 34, [(0, 0), (52, 0), (52, 34), (0, 34)], "red")}
{rope("r2", 540, R2)}{doll("e2", 130, FEET - 12, .38, "suit", "brief", "ink")}{doll("b2", 265, FEET - 6, .38, "porter", "bell", "ink")}{doll("j2", 960, FEET - 12, .38, "stripe", "lamp", "kraft")}{doll("i2", 820, FEET - 6, .38, "jean", "sofa", "blue")}{doll("a2", 400, FEET, .38, "suit", "brief", "ink")}{doll("h2", 680, FEET, .38, "stripe", "cook", "teal", "red")}{flag("f2", 540, R2, .62)}{"".join(SH)}</div></div>
{big("yr2", "START OF 2000", 540, 256, 84, "ink")}{big("lL2", "OFFICES, HOTELS", 284, 372, 50, "blue")}{big("lR2", "HOMES", 796, 372, 50, "red")}{big("nL2", "25", 284, 438, 170, "blue", 300)}{big("nR2", "1", 796, 438, 170, "red", 300)}
{strip("q2a", "WHAT YEAR DID", 104, 262, 124, "ink", CREAM)}{strip("q2b", "HOMES WIN?", 104, 408, 190, "red", CREAM, pad=(32, 8, 32, 24))}
{big("y23", "2023!", 540, 262, 330, "red")}{big("t22", "22 IN ONE YEAR", 540, 262, 116, "ink")}{"".join(unit(f"n{n}", ("ha", "hb")[n % 2] if n < 14 else "mx" if n < 19 else ("oa", "ho", "ob")[n - 19], 112 + (n % 11) * 78, 420 + (n // 11) * 136, 78) for n in range(22))}""")

# 3. the pop-up book: 178 towers fold up out of the page --------------------------------------------------------------
ROWS, tw3 = [30, 30, 30, 30, 30, 28], []
for r, n in enumerate(ROWS):
    w = 86 + r * 9; span = 760 + r * 58; base = 1075 + r * 116
    tw3 += [(img(f"p{len(tw3) + c}", "t_b" + str(1 + (c * 5 + r * 2) % 3), round(540 - span / 2 + span * c / (n - 1) - w / 2 + rnd.uniform(-6, 6)), round(base - w * 1.95 + rnd.uniform(-12, 12)), w)) for c in range(n)]
page = lambda i, s: cut(i, 0, 900, 1080, 900, [(540, 40), (540 + s * 440, 0), (540 + s * 560, 846), (540, 900)] if s > 0 else [(540, 40), (100, 0), (-20, 846), (540, 900)], "cream", shadow=False)
s3 = scene("s3", "forest", f"""<div id="z3" class="sc" style="overflow:visible">{cut("bk3", 0, 900, 1080, 940, [(66, -14), (540, 26), (1014, -14), (1140, 884), (540, 940), (-60, 884)], "red")}{page("pgl3", -1)}{page("pgr3", 1)}{cut("sp3", 528, 940, 24, 860, [(6, 0), (18, 0), (24, 860), (0, 860)], "kraft", shadow=False)}{"".join(tw3)}</div>
{strip("h3a", "178", 104, 262, 270, "mustard", pad=(36, 6, 36, 32))}{strip("h3b", "SKYSCRAPERS SINCE 2000", 104, 572, 84, "cream")}""")
assert len(tw3) == 178 == sum(COUNT[2026]) - sum(COUNT[1999])

# 8. the view, and what comes up in front of it ----------------------------------------------------------------------------
WX, WY, WW, WH = 120, 640, 840, 860
curt = lambda i, x, w, l: f'<div id="{i}" class="gp" style="left:{x}px;top:{WY - 46}px;width:{w}px;height:{WH + 130}px;transform-origin:{"0" if l else "100%"} 50%">{cut(i + "p", 0, 0, w, WH + 130, [(0, 0), (w, 0), (w, WH + 112)] + [(w - k * w / 8, WH + (130 if k % 2 else 112)) for k in range(1, 9)], "red")}' + "".join(f'<i class="fo" style="left:{k * w / 8 + 10:.0f}px;width:{w / 22:.0f}px;height:{WH + 108}px"></i>' for k in range(8)) + "</div>"
s8 = scene("s8", "teal", f"""<div id="v8" class="gp" style="left:{WX}px;top:{WY}px;width:{WW}px;height:{WH}px;overflow:hidden"><i class="vs"></i>
{cut("sun8", 470, 90, 220, 220, [(110 + 108 * math.cos(k * .314), 110 + 108 * math.sin(k * .314)) for k in range(20)], "mustard", shadow=False)}{cloud("cl8a", 60, 120, 300)}{cloud("cl8b", 560, 270, 240)}
{cut("hl8", -20, 560, 900, 320, [(0, 90), (180, 20), (380, 96), (560, 10), (760, 84), (900, 40), (900, 320), (0, 320)], "leaf", shadow=False)}{"".join(img(f"fs{n}", "t_b" + str(1 + n % 3), -10 + n * 112, 676 + (n * 37 % 56), 104) for n in range(8))}{img("tw8", "tower", 96, 40, 690)}</div>
{"".join(cut(f"fr8{n}", x, y, w, h, [(0, 2), (w, 0), (w - 2, h), (2, h - 2)], "cream") for n, (x, y, w, h) in enumerate([(WX - 34, WY - 34, WW + 68, 44), (WX - 34, WY, 44, WH), (WX + WW - 10, WY, 44, WH), (WX + WW / 2 - 12, WY, 24, WH), (WX - 70, WY + WH - 10, WW + 140, 54)]))}
<i id="dk8" class="dk"></i>{curt("cu8l", WX - 60, 490, True)}{curt("cu8r", WX + WW - 430, 490, False)}{cut("rd8", 30, WY - 74, 1020, 30, [(0, 4), (1020, 0), (1018, 28), (2, 30)], "ink")}
{doll("y8", 330, 2136, .66, "jean", "sofa", "blue")}
{strip("h8a", "PAYING FOR", 104, 262, 104, "ink", CREAM)}{strip("h8b", "THE VIEW?", 104, 384, 160, "mustard", pad=(30, 8, 30, 20))}{strip("h8c", "CHECK", 104, 262, 104, "ink", CREAM)}{strip("h8d", "NEXT DOOR", 104, 384, 160, "red", CREAM, pad=(30, 8, 30, 20))}""")

grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f"""<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: {MUST}; }}
    .sc, .ov {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }} .sc {{ overflow: hidden; }} .ov {{ overflow: visible; }}
    .gp, .i, .st, .ct, .nt, .ctr {{ position: absolute; display: block; }}
    .gn {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; opacity: 0; z-index: 20; }}
    .ctr {{ display: flex; justify-content: center; width: 0; }}
    .st {{ white-space: nowrap; }} .st b {{ position: relative; font-weight: 400; }} .c {{ text-align: center; flex: none; }}
    .st i {{ position: absolute; inset: 0; background-size: 1300px 2140px; }} .st .sh {{ background: rgba(22,16,10,.34); transform: translate(8px, 12px); }} .st .rm {{ inset: -5px; background: #fffaf0; }}
    .ct i {{ position: absolute; inset: 0; }} .nt {{ font-family: CaveatBrush; line-height: .92; white-space: nowrap; }}
    .ps {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; background-size: 1300px 2140px; }}
    .pp {{ position: absolute; font-family: Anton; font-weight: 400; color: {INK}; white-space: nowrap; line-height: 1; }}
    .tk {{ position: absolute; top: 0; height: 18px; background: repeating-linear-gradient(90deg, {INK} 0 2px, transparent 2px {STEP}px); }}
    .vs {{ position: absolute; inset: 0; background: url(assets/img/p_sky.webp); background-size: 1300px 2140px; }} .dk {{ position: absolute; left: -110px; top: -110px; width: 1300px; height: 2140px; background: #0c1f26; }}
    .fo {{ position: absolute; top: 0; background: rgba(60,12,4,.28); }}
  </style>
  <div id="root" data-composition-id="film" data-width="1080" data-height="1920">
{chr(10).join([s2, s3, s8, s1])}
{grain}
  </div>
  <script>
    (() => {{
    const FILM = {FILM}, COUNT = {json.dumps(COUNT)}, CAST = {json.dumps(CAST)}, R1 = {R1}, R2 = {R2}, STEP = {STEP};
{(R / "tools/motion.js").read_text()}
    window.__timelines = window.__timelines || {{}}; window.__timelines["film"] = tl;
    }})();
  </script>
</template>
""")

# captions -----------------------------------------------------------------------------------------------
BREAKS = {"vo01": [2, 2, 3], "vo02": [3, 3], "vo03": [4], "vo04": [3, 2, 4], "vo05": [5], "vo06": [-1, 5], "vo07": [1, 3], "vo08": [4, 3, 3, 2], "vo09": [3, 3, 2]}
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
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b" id="cb{i}"><i class="s" style="clip-path:{torn(5, 8)}"></i><i class="p" style="clip-path:{torn(5, 8)}"></i>' + " ".join(f'<span class="t" id="cw{i}-{n}" data-layout-allow-occlusion>{html.escape(w[0])}</span>' for n, w in enumerate(g)) + "</span></div>")
    J.append(f'    tl.set("#cb{i}", {{ rotation: {(-.8, .7, -.4, .9)[i % 4]} }}, 0);')
    J += [f'    tl.set("#cw{i}-{n}", {{ color: "#f7c04a" }}, {w[1]:.2f}); tl.set("#cw{i}-{n}", {{ color: "{CREAM}" }}, {w[2]:.2f});' for n, w in enumerate(g)]
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 60px; width: 800px; top: 1158px; height: 96px; text-align: center; }}
    .b {{ position: relative; display: inline-block; color: {CREAM}; font: 700 50px/1.1 LibreFranklin; letter-spacing: -.5px; padding: 17px 32px 19px; white-space: nowrap; }}
    .b i {{ position: absolute; inset: 0; z-index: 0; }} .s {{ background: rgba(22,16,10,.35); transform: translate(6px, 9px); }} .p {{ background: {INK}; }} .t {{ position: relative; z-index: 1; }}
    #ill {{ position: absolute; left: 44px; top: 134px; height: 108px; background: {CREAM}; color: {INK}; font: 700 25px/1.2 LibreFranklin; letter-spacing: -.5px; padding: 9px 14px; white-space: nowrap; box-shadow: 6px 9px 0 rgba(22,16,10,.28); }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(B)}
    <div id="ill" class="clip" data-start="3.66" data-duration="16.7" data-track-index="1">KL towers 150 m+, by main use. Homes include<br>serviced apartments, SOHO. 18 mixed: no side.<br>Source: Skyscraper Center, Dec 2026.</div>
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
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.36" data-fade-in="0.1" data-fade-out="0.4"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="0.71"></audio>' for v, t in START.items()]
lanes, LEN = [], {f: dur(f"assets/sfx/{f}") for f, _, _ in SFX}
for i, (f, t, v) in enumerate(SFX):  # first free lane, so no two effects share one
    d = min(LEN[f], round(FILM - t, 2)); n = next((j for j, e in enumerate(lanes) if e <= t), len(lanes))
    lanes[n:n + 1] = [t + d + .01]
    aud.append(f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}" data-start="{t}" data-duration="{d}" data-track-index="{21 + n}" data-volume="{v}"></audio>')
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Offices or homes? The KL skyline tug-of-war</title>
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
