#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 43.2
START = {"vo01": .10, "vo02": 2.35, "vo03": 5.10, "vo04": 9.65, "vo05": 11.65, "vo06": 14.10, "vo07": 17.30, "vo08": 20.20, "vo09": 23.75, "vo10": 28.65, "vo11": 31.25, "vo12": 33.85, "vo13": 35.95, "vo14": 37.55, "vo15": 40.85}
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "SpecialElite", "CaveatBrush", "LibreFranklin"))
dur = lambda f: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", R / f], capture_output=True, text=True).stdout), 3)
rnd = random.Random(2027)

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

rect = lambda i, x, y, w, h, bg, ex="", sh=False: cut(i, x, y, w, h, [(0, 0), (w, 0), (w, h), (0, h)], bg, ex, sh)
def landlord(p, x, y, w, poses, ex=""):
    """the landlord. poses are pictures stacked on each other (tools/motion.js shows one at a time); the house is the head: windows are eyes, the door is the mouth"""
    k = w / 568; e = round(76 * k)
    head = img(p + "-hh", "hh", 0, 0, round(388 * k)) + eye(p + "a", 126 * k, 222 * k, e) + eye(p + "b", 262 * k, 222 * k, e) + f'<div id="{p}-mo" class="gp" style="left:{162 * k:.0f}px;top:{288 * k:.0f}px;width:{64 * k:.0f}px;height:{54 * k:.0f}px;border-radius:50% 50% 6px 6px;background:#7a2415;border:{max(3, round(6 * k))}px solid {INK}"></div>' + ex.replace("@", str(round(330 * k))).replace("%X", f"{29 * k:.0f}").replace("%Y", f"{176 * k:.0f}")
    return gp(p, x, y, w, 928 * k, "".join(img(f"{p}-{n}", f"ll_{n}", 0, 0, w, "" if i == 0 else "opacity:0;") for i, n in enumerate(poses)) + gp(p + "-hd", 80 * k, -8 * k, 388 * k, 368 * k, head, "transform-origin:50% 96%;"), "transform-origin:50% 96%;")
MON = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split()
def page(i, x, y, w, h, mon, num="2,000", letter=None):
    """one month of rent, torn off a calendar"""
    H = round(h * .27); face = PP(num, 0, round(H + h * .2), round(h * (.34 if len(num) < 6 else .30) if num != "EMPTY" else h * .30), INK, f"width:{w}px;text-align:center", i + "-n") + PP("RM", 0, round(H + h * .045), round(h * .15), "#8d8676", f"width:{w}px;text-align:center", i + "-rm")
    if letter: face += PP(letter, 0, round(H + h * .02), round(h * .66), INK, f"width:{w}px;text-align:center;opacity:0", i + "-l")
    face = face.replace("<b ", "<b data-layout-allow-overlap data-layout-allow-occlusion ")  # stamps and hands cover the numbers on purpose
    return gp(i, x, y, w, h, f'<i class="fu" style="background:rgba(22,16,10,.32);transform:translate(7px,9px)"></i>' + rect(i + "p", 0, 0, w, h, "cream") + rect(i + "h", 0, 0, w, H, "red") + PP(mon, 0, round(H * .2), round(H * .62), CREAM, f"width:{w}px;text-align:center", i + "-m") + face, "transform-origin:50% 0;")
label = lambda i, t, x, y, w, h, size, bg="mustard", c=INK: gp(i, x, y, w, h, rect(i + "a", 0, 0, w, h, bg, sh=True) + PP(t, 0, round((h - size) / 2), size, c, f"width:{w}px;text-align:center", i + "-t"), "transform-origin:50% 50%;")

# 1. hook: a new year, and a house for a head. The first and the last frame match ---------------------------------------------------------------
L1 = (250, 800, 580)
PLAIN = gp("ph1", 140, -58, 310, 404, img("ph1i", "ph", 0, 0, 310) + eye("ph1a", 118, 268, 50) + eye("ph1b", 194, 268, 50), "transform-origin:50% 96%;")
s1 = scene("s1", "navy", f"""{"".join(f'<i class="mo" style="left:{x}px;top:{y}px;width:{q}px;height:{q}px;border-radius:50%;background:#fbf0cf"></i>' for x, y, q in ((60, 800, 7), (190, 1010, 6), (960, 1040, 8), (1010, 640, 7), (880, 520, 6), (120, 620, 6)))}
{"".join(gp(f"fw1{n}", x, y, w, w, img(f"fw1{n}i", f"fw{c}", 0, 0, w), "transform-origin:50% 50%;") for n, (x, y, w, c) in enumerate(((690, 640, 380, 0), (-60, 790, 340, 1), (760, 980, 300, 2), (-10, 1130, 250, 0), (820, 330, 260, 1))))}
{block("bk10", -40, 1330, 210, 420, 0, 50)}{block("bk11", 150, 1420, 190, 330, 5, 40)}{block("bk12", 780, 1390, 190, 360, 1, 40)}{block("bk13", 940, 1290, 220, 460, 4, 60)}{ground("g1", "ink", 1716)}
{landlord("ll1", *L1, ("stand", "up", "shrug")).replace(chr(60) + 'div id="ll1-hd"', PLAIN + chr(60) + 'div id="ll1-hd"')}{gp("hd1", 690, 930, 1200, 300, cut("hd1c", 330, 60, 900, 170, [(0, 0), (900, 0), (900, 170), (0, 170)], "teal") + img("hd1i", "h_L", 40, -70, 250, "transform:rotate(90deg);"), "transform-origin:10% 50%;")}
{strip("h1a", "NEW YEAR,", 104, 262, 112, "cream", pad=(28, 6, 28, 16))}{strip("h1b", "NEW ME:", 104, 392, 126, "mustard", pad=(30, 6, 30, 18))}{strip("h1c", "LANDLORD", 104, 540, 176, "red", CREAM, pad=(34, 8, 34, 26))}
{strip("h1d", "HAPPY", 104, 262, 126, "cream", pad=(30, 6, 30, 18))}{strip("h1e", "NEW YEAR", 104, 402, 190, "mustard", pad=(34, 8, 34, 28))}""")

# 2. the dream: a deckchair, and the tenant pays the bank ---------------------------------------------------------------------------------------------
DK = 900 / 828
s2 = scene("s2", "sky", f"""{gp("sn2", 700, 420, 400, 400, img("sn2i", "sun", 0, 0, 400), "transform-origin:50% 50%;")}{cloud("cl20", -120, 640, 360)}{cut("hl2", 430, 1276, 800, 500, [(0, 260), (120, 120), (270, 30), (420, 0), (600, 12), (800, 40), (800, 500), (0, 500)], "forest")}
{gp("bk2", 610, 890, 430, 398, img("bk2i", "bank", 0, 0, 430) + eye("bk2a", 176, 58, 46) + eye("bk2b", 254, 58, 46), "transform-origin:50% 100%;")}{ground("g2", "mustard", 1560)}
{"".join(page(f"fl2{n}", -240, 900, 170, 170, MON[n]) for n in range(6))}
{gp("dk2", 70, 1040, 900, 683, img("dk2i", "deck", 0, 0, 900) + gp("ll2-hd", 170 * DK - 170, 182 * DK - 316, 340, 322, img("ll2-hh", "hh", 0, 0, 340) + eye("ll2a", 110, 195, 66) + eye("ll2b", 230, 195, 66) + f'<div id="ll2-mo" class="gp" style="left:142px;top:252px;width:56px;height:47px;border-radius:50% 50% 6px 6px;background:#7a2415;border:5px solid {INK}"></div>' + img("sh2", "shades", 25, 154, 290), "transform-origin:50% 96%;transform:rotate(-12deg);"), "transform-origin:50% 100%;")}
{strip("h2a", "THE TENANT PAYS", 104, 262, 104, "cream", pad=(28, 6, 28, 16))}{strip("h2b", "MY LOAN.", 104, 388, 160, "red", CREAM, pad=(32, 8, 32, 24))}{strip("h2c", "EASY, RIGHT?", 104, 586, 112, "mustard", pad=(28, 8, 28, 18))}""")

# 3. the example: one condo, one rent -----------------------------------------------------------------------------------------------------------------------
s3 = scene("s3", "red", f"""{ground("g3", "ink", 1716)}{gp("fc3", 60, 640, 470, 1090, f'<i class="fu" style="background:rgba(22,16,10,.32);transform:translate(11px,13px)"></i><i class="fu" style="background:#fbf6ea"></i><i class="fu" style="inset:10px 10px 0 10px;background-image:url(assets/img/bld4.webp);background-size:450px 900px"></i>', "transform-origin:50% 100%;")}
{gp("tg3", 100, 800, 470, 250, cut("tg3a", 0, 0, 470, 240, [(70, 0), (470, 0), (470, 240), (70, 240), (0, 120)], "mustard") + f'<i class="mo" style="left:42px;top:104px;width:32px;height:32px;border-radius:50%;background:#7a5a1c"></i>' + PP("CONDO", 92, 26, 58, INK) + PP("RM500,000", 92, 104, 86, INK), "transform-origin:8% 50%;")}
{gp("sg3", 640, 700, 380, 440, rect("sg3p", 176, 200, 26, 260, "kraft") + rect("sg3a", 0, 0, 380, 270, "cream", sh=True) + rect("sg3b", 0, 0, 380, 84, "teal") + PP("FOR RENT", 0, 14, 58, CREAM, "width:380px;text-align:center") + PP("RM2,000", 0, 98, 100, INK, "width:380px;text-align:center") + PP("A MONTH", 0, 206, 44, "#8d8676", "width:380px;text-align:center"), "transform-origin:50% 100%;")}
{landlord("ll3", 560, 1240, 340, ("point", "stand", "up"))}
{strip("h3a", "LET’S", 104, 262, 126, "cream", pad=(30, 6, 30, 18))}{strip("h3b", "CHECK.", 104, 402, 170, "mustard", pad=(34, 8, 34, 26))}""")

# 4. twelve pages of rent; four of them go ---------------------------------------------------------------------------------------------------------------------
PW, PH, PXY = 218, 240, [(76 + (n % 4) * 237, (620, 886, 1276)[n // 4]) for n in range(12)]
s4 = scene("s4", "teal", f"""{"".join(f'<i class="mo" style="left:40px;top:{y - 12}px;width:1000px;height:7px;background:#2d5c58"></i>' for y in (620, 886, 1276))}{"".join(page(f"pg4{n}", *PXY[n], PW, PH, MON[n]) for n in range(12))}
{gp("em4", PXY[5][0] - 4, PXY[5][1] + 70, PW + 8, PH - 70, rect("em4a", 4, 0, PW, PH - 74, "sky") + img("em4w", "web", 6, 2, 150) + PP("EMPTY", 4, 62, 78, INK, f"width:{PW}px;text-align:center"), "transform-origin:50% 50%;")}
{label("lb40", "FEES", PXY[3][0] - 14, PXY[3][1] + 108, PW + 28, 92, 70)}{label("lb41", "ASSESSMENT", PXY[7][0] - 34, PXY[7][1] + 108, PW + 54, 84, 54)}{label("lb42", "REPAIRS", PXY[11][0] - 14, PXY[11][1] + 108, PW + 28, 92, 66)}
{"".join(gp(f"hn4{k}", PXY[n][0] + 60, PXY[n][1] - 20, 900, 260, cut(f"hn4{k}c", 250, 50, 700, 150, [(0, 0), (700, 0), (700, 150), (0, 150)], ("mustard", "blue", "red")[k]) + img(f"hn4{k}i", "h_L", 10, -70, 220, "transform:rotate(90deg);"), "transform-origin:50% 50%;") for k, n in enumerate((3, 7, 11)))}
{landlord("ll4", 250, 1545, 470, ("stand", "up", "shrug"))}
{strip("h4a", "12 MONTHS.", 104, 262, 126, "cream", pad=(30, 6, 30, 18))}{strip("h4b", "12 RENTS.", 104, 410, 150, "mustard", pad=(32, 8, 32, 22))}{strip("h4c", "1 MONTH EMPTY", 104, 300, 140, "ink", CREAM, pad=(32, 8, 32, 22))}{strip("h4d", "3 MORE FOR UPKEEP", 104, 300, 118, "mustard", pad=(30, 8, 30, 20))}{strip("h4e", "8 LEFT", 104, 270, 230, "red", CREAM, pad=(38, 8, 38, 34))}""")

# 5. the same twelve months, to scale: the rent that is left against the loan --------------------------------------------------------------------------------------------
U, X5, LW, GAP = 78, 72, round(23266 / 2000 * 78), round(7266 / 2000 * 78)
s5 = scene("s5", "cream", f"""{note("n5a", "the rent you have left", X5 + 4, 596, 66, INK)}{"".join(f'<i class="mo" style="left:{X5 + n * U + 3}px;top:664px;width:{U - 6}px;height:152px;background:none;border:4px dashed #b9b2a0"></i>' for n in range(8, 12))}
{"".join(page(f"pg5{n}", X5 + n * U + 2, 664, U - 4, 160, MON[(0, 1, 2, 4, 6, 8, 9, 10)[n]]).replace("2,000", "2K") for n in range(8))}
{gp("ln5", X5, 856, LW, 160, f'<i class="fu" style="background:rgba(22,16,10,.32);transform:translate(8px,10px)"></i>' + rect("ln5a", 0, 0, LW, 160, "blue") + PP("WHAT THE LOAN WANTS", 28, 44, 72, CREAM), "transform-origin:0% 50%;")}
{gp("gp5", X5 + 8 * U, 656, GAP, 172, rect("gp5a", 0, 0, GAP, 172, "red") + f'<i class="fu" style="border:7px solid {INK}"></i>' + PP("YOU", 0, 26, 118, CREAM, f"width:{GAP}px;text-align:center", "gp5t"), "transform-origin:0% 50%;")}
{"".join(img(f"cn5{n}", "coin", X5 + 8 * U + 8 + (n % 6) * 45, 672 + (n // 6) * 72, 60) for n in range(12))}
<svg id="br5" class="ov" viewBox="0 0 1080 1920">{ink("br5a", f"M{X5 + LW} 838V1052", RED, 9)}</svg>
{ground("g5", "teal", 1716)}{gp("bk5", 50, 1300, 470, 435, img("bk5i", "bank", 0, 0, 470) + eye("bk5a", 190, 62, 54) + eye("bk5b", 280, 62, 54) + oval("bk5-mo", 235, 290, 200, 130, "#7a2415", 9), "transform-origin:50% 100%;")}
{landlord("ll5", 590, 1262, 320, ("stand", "shrug", "point"))}{img("pc5", "puro", 850, 1500, 200, "transform-origin:50% 100%;")}
{strip("h5a", "THE LOAN WANTS", 104, 262, 110, "cream", pad=(28, 6, 28, 16))}{strip("h5b", "ALMOST 12", 104, 392, 164, "red", CREAM, pad=(34, 8, 34, 24))}{strip("h5c", "THE GAP IS YOURS", 104, 262, 110, "mustard", pad=(28, 6, 28, 16))}{strip("h5d", "RM600 A MONTH", 104, 392, 132, "red", CREAM, pad=(32, 8, 32, 22))}""")

# 6. not all of it is lost: the loan gets shorter ----------------------------------------------------------------------------------------------------------------------------------
s6 = scene("s6", "blue", f"""{gp("ls6", 520, 600, 470, 780, f'<i class="fu" style="background:rgba(22,16,10,.34);transform:translate(10px,12px)"></i>' + rect("ls6a", 0, 0, 470, 780, "cream") + rect("ls6b", 0, 0, 470, 110, "ink") + PP("HOME LOAN", 0, 22, 66, CREAM, "width:470px;text-align:center") + PP("RM450,000", 0, 140, 92, INK, "width:470px;text-align:center", "ls6t") + "".join(f'<i class="rl" style="left:40px;top:{270 + n * 52}px;width:{390 if n % 3 else 270}px"></i>' for n in range(9)), "transform-origin:50% 0;")}
<svg id="dl6" class="ov" viewBox="0 0 1080 1920">{ink("dl6a", "M490 1380H1020", RED, 9)}</svg>
{landlord("ll6", 20, 1290, 500, ("stand", "up", "shrug"))}{gp("ct6", 520, 1380, 470, 190, f'<i class="fu" style="background:rgba(22,16,10,.34);transform:translate(10px,12px)"></i>' + rect("ct6a", 0, 0, 470, 190, "mustard") + PP("YEAR 1", 0, 22, 52, INK, "width:470px;text-align:center") + PP("RM6,275", 0, 78, 92, INK, "width:470px;text-align:center"), "transform-origin:50% 50%;")}{gp("sc6", 990, 1130, 250, 500, img("sc6o", "scio", 0, 0, 250) + img("sc6c", "scic", 17, 8, 217, "opacity:0;"), "transform-origin:50% 50%;transform:rotate(-90deg);")}
{strip("h6a", "NOT ALL LOST", 104, 262, 140, "cream", pad=(32, 8, 32, 22))}{strip("h6b", "RM6,300", 104, 262, 176, "mustard", pad=(34, 8, 34, 26))}{strip("h6c", "OFF THE LOAN", 104, 470, 100, "red", CREAM, pad=(28, 6, 28, 16)).replace('class="st "', 'class="st " data-layout-allow-occlusion')}""")

# 7. the list ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
LI = [("Gym (again)", 640, "#8d8676"), ("Be a landlord", 736, INK), ("1. Check real rents nearby", 832, "#bf3413"), ("2. Count one empty month", 928, "#bf3413"), ("3. Save up for the gap", 1024, "#bf3413")]
s7 = scene("s7", "kraft", f"""{gp("nb7", 84, 600, 900, 540, f'<i class="fu" style="background:rgba(22,16,10,.32);transform:translate(10px,12px)"></i>' + rect("nb7a", 0, 0, 900, 540, "cream") + "".join(f'<i class="rl" style="left:0;top:{118 + n * 96}px;width:900px;height:4px;background:#a9c3cb"></i>' for n in range(5)) + '<i class="mo" style="left:96px;top:0;width:4px;height:540px;background:#dd8c7c"></i>' + "".join(f'<i class="mo" style="left:{60 + n * 86}px;top:-22px;width:16px;height:52px;border-radius:8px;background:#33383d"></i>' for n in range(10)), "transform-origin:50% 0;")}
{"".join(note(f"li7{n}", t, 208, y, 76, c) for n, (t, y, c) in enumerate(LI))}<svg id="mk7" class="ov" viewBox="0 0 1080 1920">{ink("cr7", "M196 676L560 668", RED, 12)}{ink("tk7", "M118 766l20 22l36 -56", "#2f7d3c", 15)}{ink("tk71", "M118 862l20 22l36 -56", "#2f7d3c", 15)}{ink("tk72", "M118 958l20 22l36 -56", "#2f7d3c", 15)}{ink("tk73", "M118 1054l20 22l36 -56", "#2f7d3c", 15)}</svg>
{ground("g7", "teal", 1770)}{landlord("ll7", 60, 1280, 460, ("stand", "point", "up"))}
{gp("as7", 590, 1300, 420, 330, label("as7a", "ASKING RENT", 0, 10, 400, 110, 74, "cream") + label("as7b", "REAL RENT", 0, 170, 400, 130, 96, "mustard") + f'<svg class="ov2" width="420" height="330" viewBox="0 0 420 330">{ink("as7x", "M20 100L384 34", RED, 15)}</svg>', "transform-origin:50% 50%;")}
{page("pg7", 670, 1290, 270, 300, "JUN", "EMPTY").replace(">RM<", "><")}
{img("pc7", "puro", 620, 1370, 340, "transform-origin:50% 100%;")}{"".join(img(f"cn7{n}", "coin", 740 + (n % 3 - 1) * 46, 1400, 92) for n in range(6))}
{img("pn7", "pen", 0, 600, 62, "transform-origin:50% 100%;")}{strip("h7a", "NEW YEAR", 104, 262, 110, "cream", pad=(28, 6, 28, 16))}{strip("h7b", "RESOLUTIONS", 104, 392, 150, "red", CREAM, pad=(32, 8, 32, 22))}""")

# 8. comment: the eight pages that are left spell the word ---------------------------------------------------------------------------------------------------------------------------------------
s8 = scene("s8", "teal", f"""{ground("g8", "ink", 1730)}{"".join(page(f"pg8{n}", 84 + (n % 4) * 222, 500 + (n // 4) * 256, 206, 236, MON[(0, 1, 2, 4, 6, 8, 9, 10)[n]], letter=c) for n, c in enumerate("LANDLORD"))}
{note("n8a", "we'll do the sum on a home you like", 92, 1036, 68, INK)}
{strip("c8a", "COMMENT", 104, 278, 160, "ink", CREAM, pad=(30, 8, 30, 22))}{landlord("ll8", 90, 1272, 470, ("stand", "up", "point"))}
{gp("hn8", 690, 1290, 290, 1300, cut("hn8c", 10, 540, 270, 900, [(0, 0), (270, 0), (270, 900), (0, 900)], "red") + img("hn8h", "h_point", 0, 0, 290))}""")

order = [s2, s3, s4, s5, s6, s7, s8, s1]  # tools/motion.js puts each new sheet on top of the last one
grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f"""<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #26384f; }}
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
BREAKS = {"vo01": [2, 3], "vo02": [5, 2], "vo03": [2, 4, 5], "vo04": [2, 2], "vo05": [2, 3, 1], "vo06": [4, 2, 2], "vo07": [2, 4, 2], "vo08": [5, 4], "vo09": [4, 3, 2, 4], "vo10": [4, 3], "vo11": [5, 3], "vo12": [3, 4], "vo13": [6], "vo14": [2, 5, 5], "vo15": [3, 4]}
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
    <div id="ill0" class="clip il" data-start="5.18" data-duration="4.1" data-track-index="1">Our example: 90% loan at 3.8%<br>a year, over 35 years.</div>
    <div id="ill1" class="clip il" data-start="14.18" data-duration="3.7" data-track-index="1">Our example: RM6,000 a year<br>for fees, assessment, repairs.</div>
    <div id="ill2" class="clip il" data-start="18.1" data-duration="5.4" data-track-index="1">Loan RM23,266 a year. Rent left<br>RM16,000. Bars drawn to scale.</div>
    <div id="ill3" class="clip il" data-start="23.83" data-duration="4.55" data-track-index="1">The part of the first 12<br>instalments that isn’t interest.</div>
    <div id="ill4" class="clip il" data-start="28.73" data-duration="8.5" data-track-index="1">Rents and prices can fall.<br>This is not financial advice.</div>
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
    <title>New year, new me: landlord</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #26384f; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #26384f; }}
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
