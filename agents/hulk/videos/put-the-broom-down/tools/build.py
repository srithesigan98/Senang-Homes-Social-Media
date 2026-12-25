#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 33.4
START = {"vo01": .10, "vo02": 3.30, "vo03": 6.30, "vo04": 8.55, "vo05": 11.95, "vo06": 16.55, "vo07": 18.25, "vo08": 22.60, "vo09": 28.30, "vo10": 31.90}
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "CaveatBrush", "LibreFranklin"))
dur = lambda f: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", R / f], capture_output=True, text=True).stdout), 3)
rnd = random.Random(26)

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

# small parts ---------------------------------------------------------------------------------------------------------------------
PP = lambda t, x, y, s, c=INK, ex="", i="": f'<b class="pp" {f"id={chr(34)}{i}{chr(34)}" if i else ""} style="left:{x}px;top:{y}px;font-size:{s}px;color:{c};{ex}">{t}</b>'
gp = lambda i, x, y, w, h, body, ex="": f'<div id="{i}" class="gp" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{ex}">{body}</div>'
box = lambda w, h: [(0, 0), (w, 0), (w, h), (0, h)]
ell = lambda rx, ry, n=30, j=0: [(rx + (rx + rnd.uniform(-j, j)) * math.cos(k / n * 6.2832), ry + (ry + rnd.uniform(-j, j)) * math.sin(k / n * 6.2832)) for k in range(n)]
def eye(i, cx, cy, d):
    """a paper eye. tools/motion.js moves the pupil (-pu) and the lid (-lid)"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px"><i id="{i}-pu" style="left:{d * .24:.1f}px;top:{d * .24:.1f}px;width:{d * .40:.1f}px;height:{d * .40:.1f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def oval(i, cx, cy, w, h, c="#121416", rim=6): return f'<i id="{i}" class="mo" style="left:{cx - w / 2:.0f}px;top:{cy - h / 2:.0f}px;width:{w}px;height:{h}px;border:{rim}px solid {INK};border-radius:50%;background:{c}"></i>'
def geye(i, cx, cy, d):
    """a goat's eye: gold, with a pupil that lies flat"""
    return f'<div id="{i}-eye" class="gp ey" style="left:{cx - d / 2:.0f}px;top:{cy - d / 2:.0f}px;width:{d}px;height:{d}px;background:{MUST}"><i id="{i}-pu" style="left:{d * .13:.1f}px;top:{d * .32:.1f}px;width:{d * .60:.1f}px;height:{d * .24:.1f}px;border-radius:{d * .07:.0f}px"></i><u id="{i}-lid" style="height:{d * .4:.0f}px"></u></div>'
def broom(p, x, y, w):
    """the broom: w is the width of its bristles. It turns at the hand, near the top of the stick"""
    hh, sh = w * 868 / 691, w * 2.426; H = sh + hh - w * .13
    return gp(p, x, y, w, H, img(p + "-s", "brh", w * .5 - w * .118, 0, round(w * .237)) + gp(p + "h", 0, H - hh, w, hh, img(p + "-h", "brb", 0, 0, w) + eye(p + "a", w * .33, hh * .50, round(w * .25)) + eye(p + "b", w * .65, hh * .50, round(w * .25)) + oval(p + "-mo", w * .49, hh * .72, round(w * .2), round(w * .11), rim=5), "transform-origin:50% 5%;"), "transform-origin:50% 10%;")
def case(p, x, y, w):
    """luck's little suitcase"""
    h = round(w * .72)
    return gp(p, x, y, w, h, f'<i class="rg" style="left:{w * .32:.0f}px;top:{-h * .24:.0f}px;width:{w * .36:.0f}px;height:{h * .5:.0f}px;border-color:{INK};border-radius:12px"></i>' + cut(p + "c", 0, 0, w, h, [(4, 2), (w - 3, 0), (w, h - 4), (0, h)], "kraft") + "".join(cut(p + f"b{n}", round(w * q), 0, round(w * .12), h, box(round(w * .12), h), "red", shadow=False) for n, q in enumerate((.16, .72))))
def luck(p, x, y, w, legs=True, ex=""):
    """Luck: the red fu diamond, two eyes on its shoulders and a pair of legs"""
    leg = lambda n, q: gp(f"{p}l{n}", w * q - 40, w * .70, 90, w * .42, f'<i style="position:absolute;left:34px;top:0;width:18px;height:{w * .36:.0f}px;background:{INK}"></i>' + cut(f"{p}f{n}", 14, round(w * .33), 84, 36, ell(42, 18, 18), "ink", shadow=False), "transform-origin:50% 0%;")
    return gp(p, x, y, w, w * 1.1, (leg(0, .35) + leg(1, .62) if legs else "") + img(p + "-i", "fu", 0, 0, w) + eye(p + "a", w * .30, w * .20, round(w * .23)) + eye(p + "b", w * .69, w * .20, round(w * .23)), "transform-origin:50% 50%;" + ex)
def goat(p, x, y, w):
    h = w * 1172 / 972
    return gp(p, x, y, w, h, img(p + "-j", "jaw", 0, 0, w, "transform-origin:44% 37%;") + img(p + "-i", "goat", 0, 0, w) + geye(p + "a", w * .335, h * .30, round(w * .10)), "transform-origin:80% 100%;")
def dustb(p, x, y, w):
    h = w * 576 / 645
    return gp(p, x, y, w, h, img(p + "-i", "dust", 0, 0, w) + eye(p + "a", w * .36, h * .44, round(w * .24)) + eye(p + "b", w * .62, h * .44, round(w * .24)) + oval(p + "-mo", w * .49, h * .70, round(w * .16), round(w * .08), rim=5), "transform-origin:50% 100%;")
coins = lambda p, *at: "".join(img(f"{p}{n}", "coin", x, y, w) for n, (x, y, w) in enumerate(at))
def floor(p, y, bg="kraft"): return cut(p + "f", -80, y, 1260, 1960 - y, box(1260, 1960 - y), bg) + cut(p + "s", -80, y - 30, 1260, 34, box(1260, 34), "cream")
lamp = lambda i, x, y, w: img(i, "lantern", x, y, w, "transform-origin:50% 0%;")
HP = (28, 8, 28, 20)

# 1. hook: the broom sweeps Luck out of the front door. Two eyes wait in the dark -------------------------------------------------------------------------
s1 = scene("s1", "sky", f"""{floor("w1", 1500)}{lamp("la1", 850, 236, 210)}{img("dr1", "dooropen", 372, 786, 740)}
{geye("g1a", 830, 1010, 62)}{geye("g1b", 920, 1010, 62)}{eye("e1a", 750, 1270, 54)}{eye("e1b", 812, 1270, 54)}
{coins("co1", (470, 1590, 130), (640, 1640, 150), (840, 1600, 120), (300, 1650, 140))}{luck("k1", 560, 1190, 360)}{broom("b1", -265, 116, 430)}
{strip("h1a", "PUT THE", 104, 270, 150, "cream", pad=HP)}{strip("h1b", "BROOM DOWN", 104, 440, 150, "red", CREAM, pad=HP)}
{strip("h1c", "YOU’RE SWEEPING", 104, 270, 118, "ink", CREAM, pad=HP)}{strip("h1d", "YOUR LUCK OUT", 104, 410, 130, "red", CREAM, pad=HP)}
{strip("h1e", "AND UNTIL", 104, 270, 150, "ink", CREAM, pad=HP)}{strip("h1f", "DAY 5…", 104, 440, 150, "cream", pad=HP)}""")

# 2. Luck moves in -----------------------------------------------------------------------------------------------------------------------------------------------
s2 = scene("s2", "red", f"""{floor("w2", 1500, "mustard")}{lamp("la2", 70, -60, 260)}{lamp("lb2", 800, 130, 230)}{img("do2", "dooropen", 141, 666, 806)}{img("dc2", "doorbig", 283, 668, 652)}
{img("or20", "orange", 40, 1440, 230)}{img("or21", "orange", 856, 1510, 230)}{gp("kk2", 330, 1130, 560, 520, case("sc2", 330, 300, 190) + luck("k2", 0, 0, 400), "transform-origin:50% 100%;")}
{strip("h2a", "IT’S CHINESE", 104, 270, 140, "cream", pad=HP)}{strip("h2b", "NEW YEAR", 104, 428, 140, "ink", CREAM, pad=HP)}{strip("h2c", "LUCK JUST", 104, 270, 140, "cream", pad=HP)}{strip("h2d", "MOVED IN", 104, 428, 140, "ink", CREAM, pad=HP)}""")

# 3. a broom can't tell -----------------------------------------------------------------------------------------------------------------------------------------
s3 = scene("s3", "blue", f"""{floor("w3", 1560, "cream")}{broom("b3", 350, 330, 390)}{dustb("d3", 16, 1420, 320)}{luck("k3", 744, 1350, 316)}
{strip("h3a", "LUCK?", 104, 270, 160, "red", CREAM, pad=HP)}{strip("h3b", "DUST?", 104, 450, 160, "cream", pad=HP)}""")

# 4. nobody told the robot -------------------------------------------------------------------------------------------------------------------------------------
s4 = scene("s4", "mustard", f"""{cut("w4f", -80, 1340, 1260, 660, box(1260, 660), "ink")}{cut("w4s", -80, 1306, 1260, 38, box(1260, 38), "cream")}{coins("co4", (70, 1590, 150), (330, 1480, 140), (520, 1650, 160), (760, 1540, 140))}
{gp("rb4", 270, 840, 640, 434, img("rb4i", "robot", 0, 0, 640) + eye("r4a", 236, 74, 116) + eye("r4b", 366, 74, 116) + oval("r4-mo", 300, 366, 130, 56, "#8f2412", rim=6), "transform-origin:50% 100%;")}
{gp("bl4", 300, 800, 580, 640, img("wh40", "wheel", -86, 210, 200) + img("wh41", "wheel", 466, 210, 200) + img("bl4i", "belly", 0, 60, 580) + eye("q4a", 210, 560, 110) + eye("q4b", 340, 560, 110), "transform-origin:50% 60%;")}{gp("hn4", 640, 1440, 280, 1100, cut("hn4c", 14, 520, 256, 700, box(256, 700), "kraft") + img("hn4h", "h_point", 0, 0, 280))}
{strip("h4a", "NEITHER CAN", 104, 270, 136, "cream", pad=HP)}{strip("h4b", "YOUR ROBOT VACUUM", 104, 426, 104, "ink", CREAM, pad=HP)}{strip("h4c", "NOBODY", 104, 270, 150, "red", CREAM, pad=HP)}{strip("h4d", "TOLD IT", 104, 440, 150, "ink", CREAM, pad=HP)}""")

# 5. day one to day five: the goat of the year eats the calendar -----------------------------------------------------------------------------------------------
s5 = scene("s5", "teal", f"""{floor("w5", 1500)}{gp("cl5", 60, 604, 540, 660, cut("cl5b", 0, 0, 540, 650, box(540, 650), "ink") + cut("cl5t", 0, 0, 540, 120, box(540, 120), "red", shadow=False) + PP("DAY", 0, 12, 96, CREAM, "width:540px;text-align:center") + "".join(gp(f"pg5{n}", 16, 120, 508, 516, cut(f"pg5{n}c", 0, 0, 508, 516, [(0, 0), (508, 0), (505, 511), (250, 516), (4, 512)], "cream", shadow=False) + PP(str(n), 0, 22, 460, RED if n in (1, 5) else INK, "width:508px;text-align:center"), "transform-origin:50% 0%;") for n in range(5, 0, -1)) + "".join(f'<i class="rg" style="left:{96 + k * 300}px;top:-46px"></i>' for k in range(2)), "transform-origin:50% 0%;")}
{gp("bw5", 0, 0, 1080, 1920, broom("b5", 330, 960, 300) + gp("tg5", 540, 1350, 330, 130, cut("tg5c", 0, 0, 330, 120, [(0, 60), (40, 0), (330, 4), (326, 118), (40, 120)], "cream") + PP("ON LEAVE", 40, 26, 68, RED, "width:290px;text-align:center"), "transform-origin:0% 50%;"), "")}
{note("z50", "z", 290, 1390, 70, CREAM)}{note("z51", "z", 350, 1320, 90, CREAM)}{note("z52", "Z", 430, 1264, 110, CREAM)}{goat("g5", 500, 700, 760)}
{strip("h5a", "DAY 1:", 104, 270, 128, "red", CREAM, pad=HP)}{strip("h5b", "DON’T SWEEP", 104, 414, 128, "cream", pad=HP)}{strip("h5c", "SOME WAIT", 104, 270, 128, "ink", CREAM, pad=HP)}{strip("h5d", "UNTIL DAY 5", 104, 414, 128, "red", CREAM, pad=HP)}""")
s5 = s5.replace('id="cl5"', 'id="cl5" data-layout-allow-overlap')  # calendar pages: each one covers the last

# 6. so does the rubbish ----------------------------------------------------------------------------------------------------------------------------------------
s6 = scene("s6", "red", f"""{floor("w6", 1500, "sky")}{img("bg60", "bag", 20, 1010, 460)}{img("bg61", "bag", 620, 960, 480)}{gp("bg6", 190, 880, 700, 765, img("bg6i", "bag", 0, 0, 700) + eye("b6a", 250, 330, 150) + eye("b6b", 440, 330, 150) + oval("b6-mo", 345, 470, 130, 70, rim=6), "transform-origin:50% 100%;")}
{strip("h6a", "THE RUBBISH", 104, 270, 136, "cream", pad=HP)}{strip("h6b", "WAITS TOO", 104, 426, 136, "ink", CREAM, pad=HP)}""")

# 7. the loophole: sweep in ------------------------------------------------------------------------------------------------------------------------------------
s7 = scene("s7", "sky", f"""{floor("w7", 1500)}{gp("lh7", 36, 640, 340, 340, cut("lh7r", 0, 0, 340, 340, ell(170, 170, 26, 7), "cream") + cut("lh7i", 24, 24, 292, 292, ell(146, 146, 26, 5), "ink", shadow=False) + geye("g7a", 124, 160, 76) + geye("g7b", 218, 160, 76), "transform-origin:50% 50%;")}{img("do7", "dooropen", 372, 786, 740)}{img("dc7", "doorbig", 504, 788, 599)}
{coins("co7", (650, 1560, 120), (770, 1590, 130), (560, 1600, 110))}{luck("k7", 60, 1190, 330)}{broom("b7", 690, 80, 430)}
{svg("ar7", ink("ar7a", "M900 1790 C 720 1740 440 1740 210 1786", RED, 40) + ink("ar7b", "M320 1690 L196 1790 L340 1860", RED, 40))}
{strip("h7a", "CAN’T WAIT?", 104, 270, 146, "cream", pad=HP)}{strip("h7b", "THERE’S A", 104, 270, 140, "ink", CREAM, pad=HP)}{strip("h7c", "LOOPHOLE", 104, 428, 140, "mustard", pad=HP)}{strip("h7f", "START AT THE DOOR", 104, 270, 104, "cream", pad=HP)}{strip("h7d", "SWEEP IN", 104, 396, 140, "red", CREAM, pad=HP)}{strip("h7e", "NEVER OUT", 104, 554, 140, "ink", CREAM, pad=HP)}""")

# 8. upside down --------------------------------------------------------------------------------------------------------------------------------------------------
s8 = scene("s8", "mustard", f"""{floor("w8", 1600, "teal")}{lamp("la8", 850, 236, 200)}{luck("k8", 210, 760, 660)}{gp("hn8", 760, 980, 420, 420, cut("hn8c", 250, 40, 500, 250, box(500, 250), "blue") + img("hn8h", "h_fist", 40, -20, 250, "transform:rotate(90deg);"))}
{strip("h8a", "IF LUCK LANDS", 104, 270, 124, "cream", pad=HP)}{strip("h8b", "UPSIDE DOWN,", 104, 412, 136, "ink", CREAM, pad=HP)}{strip("h8c", "LEAVE IT.", 104, 270, 180, "red", CREAM, pad=HP)}""")

# 9. the same sound ------------------------------------------------------------------------------------------------------------------------------------------------
tile = lambda i, x, src, sw, lab, c, r: gp(i, x, 590, 430, 540, cut(i + "c", 0, 0, 430, 540, [(0, 4), (426, 0), (430, 536), (3, 540)], "cream") + img(i + "i", src, 215 - sw / 2, 20, sw) + note(i + "n", "dào", 0, 318, 104, RED, "width:430px;text-align:center;") + PP(lab, 0, 436, 74, c, "width:430px;text-align:center", i + "p"), "transform-origin:50% 50%;")
s9 = scene("s9", "blue", f"""{floor("w9", 1600, "kraft")}{tile("t9a", 84, "dao1", 300, "UPSIDE DOWN", INK, -2)}{tile("t9b", 560, "dao2", 270, "ARRIVED", "#bf3413", 2)}
{gp("kk9", 330, 1300, 560, 380, case("sc9", 340, 200, 170) + luck("k9", 0, 0, 340), "transform-origin:50% 100%;")}
{strip("h9a", "IN CHINESE", 104, 270, 128, "cream", pad=HP)}{strip("h9b", "THEY SOUND ALIKE", 104, 414, 118, "ink", CREAM, pad=HP)}""")

# 10. follow ------------------------------------------------------------------------------------------------------------------------------------------------------------
CARD = [(0, 5), (370, 0), (736, 6), (740, 552), (350, 560), (4, 555)]; BITE = CARD[:3] + [(738, 380), (690, 392), (676, 430), (632, 436), (624, 482), (584, 494), (580, 556)] + CARD[4:]
s10 = scene("s10", "red", f"""{lamp("la10", 70, -90, 230)}{lamp("lb10", 800, 130, 230)}{img("or100", "orange", 60, 1470, 260)}{img("or101", "orange", 300, 1560, 240)}{luck("k10", 300, 850, 480)}
{gp("cd10", 70, 560, 740, 560, cut("cd10c", 0, 0, 740, 560, CARD, "cream") + cut("cd10d", 0, 0, 740, 560, BITE, "cream") + f'<img class="i" src="assets/img/logo.svg" alt="" style="left:52px;top:62px;width:636px" />' + gp("bt10", 90, 270, 500, 170, cut("bt10a", 0, 0, 500, 160, [(6, 0), (494, 4), (500, 154), (0, 160)], "red") + PP("FOLLOW", 0, 18, 124, CREAM, "width:500px;text-align:center") + gp("bf10", 0, 0, 500, 170, cut("bt10b", 0, 0, 500, 160, [(6, 0), (494, 4), (500, 154), (0, 160)], "forest", shadow=False) + PP("FOLLOWING", 0, 26, 106, CREAM, "width:500px;text-align:center")), "transform-origin:50% 50%;"), "transform-origin:50% 100%;")}
{goat("g10", 640, 800, 760)}{gp("hn10", 320, 980, 280, 1200, cut("hn10c", 14, 520, 256, 800, box(256, 800), "blue") + img("hn10h", "h_point", 0, 0, 280))}
{strip("h10a", "GONG XI", 104, 270, 150, "cream", pad=HP)}{strip("h10b", "FA CAI!", 104, 440, 150, "mustard", pad=HP)}{strip("h10c", "FOLLOW US", 104, 270, 150, "ink", CREAM, pad=HP)}""")
s10 = s10.replace('id="bt10"', 'id="bt10" data-layout-allow-overlap')  # FOLLOWING covers FOLLOW

order = [s2, s3, s4, s5, s6, s7, s8, s9, s10, s1]  # later scenes slide in over earlier ones; the hook comes back last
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
    .rg {{ position: absolute; width: 34px; height: 96px; border: 10px solid #b9b2a0; border-radius: 17px; }}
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
BREAKS = {"vo01": [-4, -7], "vo02": [-4, -4], "vo03": [5, 3], "vo04": [-5, -4], "vo05": [-3, 3, 3, -5], "vo06": [-5], "vo07": [-14], "vo08": [-4, -2, -2, -2, 4, 1], "vo09": [-4, 3, 3], "vo10": [-4]}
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
    <div id="ill" class="clip il" data-start="11.9" data-duration="6.2" data-track-index="1">Customs differ<br>from family to family.</div>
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
    <title>Put the broom down</title>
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
