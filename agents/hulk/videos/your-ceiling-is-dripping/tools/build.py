#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 32.75
START = {"vo01": .10, "vo02": 3.75, "vo03": 5.40, "vo04": 10.05, "vo05": 15.05, "vo06": 18.05, "vo07": 20.42, "vo08": 24.65, "vo09": 27.75, "vo10": 30.30}
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "CaveatBrush", "LibreFranklin"))
dur = lambda f: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", R / f], capture_output=True, text=True).stdout), 3)
rnd = random.Random(61)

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
DOLL = json.loads((R / "tools/props/dolls.json").read_text())
def sleeve(i, n, sx, sy, flip=False, hw=104, held=""):
    """a sleeve hung by its shoulder at (sx, sy). tools/motion.js turns it: 0 hangs straight down, minus swings it to the right"""
    m = DOLL[n]; hh = round(hw * 294 / 222)
    return gp(i, sx - m["px"], sy - m["py"], m["w"], m["py"] + m["len"] + hh, held + img(i + "h", "h_fist", m["px"] - hw / 2 + 4, m["py"] + m["len"] - 12, hw, "transform:scaleX(-1);" if flip else "") + img(i + "s", n, 0, 0, m["w"]), f'transform-origin:{m["px"]}px {m["py"]}px;')
def pail(p, x, y, w, hat=True):
    """the detective's head: the museum's fire bucket, two eyes over its painted 1, and a hat"""
    h = w * 813 / 546
    return gp(p, x, y, w, h, img(p + "-i", "bk", 0, 0, w) + eye(p + "a", w * .30, h * .43, round(w * .27)) + eye(p + "b", w * .74, h * .43, round(w * .27)) + oval(p + "-mo", w * .53, h * .74, round(w * .24), round(w * .13), rim=5) + (gp(p + "-hat", w * .04, h * -.12, w * .98, w * .64, img(p + "-hi", "bowler", 0, 0, w * .98), "transform-origin:92% 80%;") if hat else ""), "transform-origin:52% 96%;")
def sleuth(p, x, y, k):
    """Detective Bucket: kraft suit, bucket head, magnifier. (x, y) is the top left of a 620 x 1200 box, scaled by k"""
    X, Y = 88, 480
    body = cut(p + "-g0", X + 76, Y + 560, 130, 500, box(130, 500), "deep", shadow=False) + cut(p + "-g1", X + 236, Y + 560, 130, 500, box(130, 500), "deep", shadow=False)
    body += sleeve(p + "-al", "tan_l", X + 52, Y + 92) + img(p + "-b", "tan_b", X, Y, 443) + pail(p + "k", 146, 34, 330)
    body += sleeve(p + "-ar", "tan_r", X + 390, Y + 92, True, held=img(p + "-mg", "mag", -44, 330, 250, "transform:rotate(180deg);"))
    return gp(p, x, y, 620 * k, 1200 * k, f'<div class="gp" style="left:0;top:0;width:620px;height:1200px;transform-origin:0 0;transform:scale({k})">{body}</div>', "transform-origin:50% 100%;")
def door(p, x, y, w, src="doorbig"):
    h = w * (875 / 689 if src == "doorbig" else 565 / 446)
    return gp(p, x, y, w, h, img(p + "-i", src, 0, 0, w) + eye(p + "a", w * .335, h * .27, round(w * .21)) + eye(p + "b", w * .655, h * .27, round(w * .21)) + oval(p + "-mo", w * .50, h * .60, round(w * .17), round(w * .11), rim=5), "transform-origin:50% 100%;")
def pipe(p, x, y, w):
    """the shared pipe: eyes on the long run, a mouth that whistles"""
    h = w * 498 / 902
    return gp(p, x, y, w, h, img(p + "-i", "pipe", 0, 0, w) + eye(p + "a", w * .30, h * .30, round(w * .115)) + eye(p + "b", w * .44, h * .30, round(w * .115)) + oval(p + "-mo", w * .56, h * .37, round(w * .075), round(w * .06), rim=5), "transform-origin:30% 20%;")
def slab(p, y, h=120, bg="cream", under="kraft"):
    """the floor between two homes, seen from the side"""
    return cut(p + "u", -80, y, 1260, h, [(0, 0), (1260, 0), (1260, h), (0, h)], bg) + cut(p + "l", -80, y + h - 26, 1260, 26, box(1260, 26), under, shadow=False)
def stain(p, x, y, w):
    """a damp patch on the ceiling: three wandering half-rounds, one inside the other"""
    half = lambda a, b: [(a / 2 - a / 2 * math.cos(q / 18 * math.pi), b * math.sin(q / 18 * math.pi) * (.86 + .14 * math.sin(q * 1.9 + a)) + rnd.uniform(0, 3)) for q in range(19)]
    return gp(p, x - w / 2, y, w, w * .24, "".join(cut(f"{p}{n}", (w - w * a) / 2 + dx, 0, round(w * a), round(w * b), half(w * a, w * b), c, shadow=False) for n, (a, b, dx, c) in enumerate(((1, .21, 0, "kraft"), (.76, .155, 14, "cream"), (.62, .115, 6, "sky")))), "transform-origin:50% 0%;")
drops = lambda p, x, y, w, n: "".join(img(f"{p}{k}", "drop", x - w / 2, y, w) for k in range(n))
def splash(p, x, y, n=6): return "".join(img(f"{p}{k}", "drop", x - 14, y, 28) for k in range(n))
rules = lambda x, y, w, n, gap: "".join(f'<i class="rl" style="left:{x}px;top:{y + k * gap}px;width:{w - (k % 3) * 60}px"></i>' for k in range(n))

# 1. hook: a detective with a fire bucket for a head, under a dripping ceiling --------------------------------------------------------------------------
s1 = scene("s1", "teal", f"""{slab("c1", 566, 84)}{stain("st1", 470, 650, 560)}{cut("fl1", -80, 1700, 1260, 320, box(1260, 320), "kraft")}{cut("sk1", -80, 1670, 1260, 34, box(1260, 34), "cream")}
{drops("dr1", 470, 652, 84, 1)}{sleuth("d1", 130, 900, 1.06)}{splash("sp1", 470, 930)}
{strip("h1a", "YOUR CEILING", 104, 270, 124, "cream", pad=(28, 8, 28, 20))}{strip("h1b", "IS DRIPPING", 104, 420, 118, "blue", CREAM, pad=(28, 8, 28, 20))}
{strip("h1c", "THE LAW HAS", 104, 270, 124, "ink", CREAM, pad=(28, 8, 28, 20))}{strip("h1d", "A SUSPECT", 104, 420, 118, "red", CREAM, pad=(28, 8, 28, 20))}
{strip("h1e", "ONE DAY", 104, 270, 124, "ink", CREAM, pad=(28, 8, 28, 20))}{strip("h1f", "YOU MIGHT LOOK UP…", 104, 420, 98, "cream", pad=(28, 8, 28, 18))}""")

# 2. up one floor --------------------------------------------------------------------------------------------------------------------------------------------
s2 = scene("s2", "mustard", f"""{cut("rm2", -80, 1452, 1260, 560, box(1260, 560), "teal", shadow=False)}{"".join(cut(f"wp2{n}", 20 + n * 140, 0, 46, 1330, box(46, 1330), "cream", "opacity:.4;", shadow=False) for n in range(8))}{door("d2", 250, 560, 600)}{slab("c2", 1322, 130)}{stain("st2", 520, 1452, 520)}
{"".join(img(f"sw2{n}", "drop", (300, 760, 330)[n], (690, 660, 860)[n], 44) for n in range(3))}{gp("hn2", 420, 1500, 230, 1000, cut("hn2c", 8, 440, 214, 640, box(214, 640), "kraft") + img("hn2h", "h_point", 0, 0, 230))}
{strip("h2a", "THE FLOOR ABOVE", 104, 270, 128, "red", CREAM, pad=(28, 8, 28, 20))}""")

# 3. the line-up ------------------------------------------------------------------------------------------------------------------------------------------------------
s3 = scene("s3", "cream", f"""{"".join(cut(f"ln3{n}", -40, 640 + n * 150, 1160, 10, box(1160, 10), "ink", shadow=False) + PP(str(20 - n), 36, 566 + n * 150, 62, INK) + PP(str(20 - n), 978, 566 + n * 150, 62, INK) for n in range(7))}
{cut("fl3", -80, 1560, 1260, 440, rag(1260) + [(1260, 440), (0, 440)], "ink")}{door("d3", 330, 640, 470)}{gp("sl3", 300, 1286, 530, 230, cut("sl3c", 0, 0, 530, 220, [(0, 4), (526, 0), (530, 216), (3, 220)], "ink") + PP("SUSPECT NO. 1", 0, 26, 74, CREAM, "width:530px;text-align:center") + PP("THE FLOOR ABOVE", 0, 122, 62, MUST, "width:530px;text-align:center"), "transform-origin:50% 0%;")}
{gp("pk3", 690, 1530, 560, 320, pipe("p3", 0, 0, 560), "")}{gp("sm3", 120, 890, 860, 230, cut("sm3o", 0, 0, 860, 220, [(0, 6), (852, 0), (860, 212), (6, 220)], "red") + cut("sm3i", 14, 14, 832, 192, box(832, 192), "cream", shadow=False) + PP("PRESUMED", 0, 22, 176, RED, "width:860px;text-align:center"), "transform-origin:50% 50%;")}
{strip("h3a", "THE LAW BLAMES IT FIRST", 104, 270, 84, "ink", CREAM, pad=(26, 8, 26, 18))}{strip("h3b", "UNLESS SOMEBODY", 104, 270, 118, "cream", pad=(28, 8, 28, 18))}{strip("h3c", "PROVES IT DIDN’T", 104, 408, 118, "teal", CREAM, pad=(28, 8, 28, 18))}""")

# 4. behind the wallpaper: the shared pipe --------------------------------------------------------------------------------------------------------------------------------
HO = [(20, 90), (150, 20), (330, 60), (520, 0), (720, 50), (900, 14), (960, 180), (916, 340), (966, 520), (880, 690), (700, 640), (520, 704), (340, 648), (170, 700), (40, 600), (76, 420), (0, 260)]
s4 = scene("s4", "mustard", f"""{cut("fl4", -80, 1560, 1260, 460, box(1260, 460), "kraft")}{"".join(cut(f"wp4{n}", 20 + n * 140, 0, 46, 1560, box(46, 1560), "cream", "opacity:.45;", shadow=False) for n in range(8))}{cut("ho4r", 44, 520, 990, 740, [(x * 1.025, y * 1.045) for x, y in HO], "cream")}{cut("ho4", 60, 538, 966, 704, HO, "ink", shadow=False)}
{pipe("p4", 90, 690, 860)}{drops("dr4", 800, 1150, 84, 2)}{cut("pu4", 640, 1610, 330, 64, ell(165, 32, 22, 3), "blue", shadow=False)}{splash("sp4", 800, 1590)}
{gp("tp4", 716, 1000, 200, 190, "".join(cut(f"tp4{n}", 0, 20 + n * 46, 196, 62, [(0, 8), (190, 0), (196, 52), (4, 62)], "cream") for n in range(3)), "transform-origin:50% 50%;")}
{gp("hn4", 820, 1040, 300, 700, cut("hn4c", 120, 60, 400, 210, box(400, 210), "kraft") + img("hn4h", "h_fist", 0, 40, 220, "transform:rotate(90deg);"))}{gp("pp4", 40, 510, 1010, 760, cut("pp4c", 0, 0, 1010, 760, [(x * 1.045, y * 1.075) for x, y in HO], "mustard") + f'<div style="position:absolute;inset:0;clip-path:polygon({", ".join(f"{x * 1.045:.0f}px {y * 1.075:.0f}px" for x, y in HO)})">' + "".join(cut(f"pq4{n}", 120 + n * 140, 0, 46, 760, box(46, 760), "cream", "opacity:.4;", shadow=False) for n in range(7)) + "</div>" + eye("w4a", 308, 322, 99) + eye("w4b", 428, 322, 99), "transform-origin:100% 0%;")}
{strip("h4a", "SOMETIMES", 104, 270, 128, "ink", CREAM, pad=(28, 8, 28, 20))}{strip("h4b", "IT DIDN’T.", 104, 414, 128, "red", CREAM, pad=(28, 8, 28, 20))}{strip("h4c", "IT’S A SHARED PIPE", 104, 270, 102, "teal", CREAM, pad=(28, 8, 28, 20))}{strip("h4d", "THE BUILDING FIXES IT", 104, 270, 92, "ink", CREAM, pad=(28, 8, 28, 18))}""")

# 5. put the broom down, pick a pen up ----------------------------------------------------------------------------------------------------------------------------------------------
s5 = scene("s5", "red", f"""{door("d5", 380, 500, 330, "doorct")}{slab("c5", 916, 120)}{gp("br5", 390, 1010, 300, 1400, img("br5s", "broomstick", 104, 214, 92, "height:1100px;") + img("br5h", "broomhead", 0, 0, 300), "transform-origin:50% 100%;")}{"".join(cut(f"ch5{n}", 520, 1040, 34, 30, [(4, 0), (32, 8), (26, 30), (0, 22)], "cream", shadow=False) for n in range(6))}
{svg("x5", ink("x5a", "M250 1040 L830 1660", CREAM, 60) + ink("x5b", "M830 1040 L250 1660", CREAM, 60) + ink("x5c", "M250 1040 L830 1660", INK, 36) + ink("x5d", "M830 1040 L250 1660", INK, 36))}
{gp("lt5", 120, 610, 840, 1080, cut("lt5c", 0, 0, 840, 1080, [(0, 5), (420, 0), (836, 6), (840, 1074), (400, 1080), (3, 1075)], "cream") + PP("TO: THE MANAGEMENT", 64, 66, 82) + f'<i class="rl" style="left:64px;top:172px;width:712px;background:{INK}"></i>' + note("lt5a", "My ceiling is leaking.", 70, 230, 92, "#27508f") + note("lt5b", "Photos attached.", 70, 350, 92, "#27508f") + note("lt5d", "Please inspect it.", 70, 700, 92, "#27508f") + PP("DATE", 64, 880, 60, INK) + note("lt5e", "today!", 230, 862, 88, RED), "transform-origin:50% 100%;")}
{gp("hn5", 700, 1180, 300, 1000, cut("hn5c", 40, 250, 220, 1500, box(220, 1500), "kraft") + img("hn5h", "h_fist", 20, 0, 230, "transform:scaleY(-1);") + cut("pn5", -70, -40, 26, 260, [(13, 0), (26, 30), (26, 260), (0, 260), (0, 30)], "blue", "transform:rotate(-38deg);"), "transform-origin:50% 100%;")}
{strip("h5a", "DON’T FIGHT", 104, 270, 150, "cream", pad=(30, 8, 30, 22))}{strip("h5b", "WRITE IN", 104, 270, 150, "ink", CREAM, pad=(30, 8, 30, 22))}""")

# 6. seven days ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
s6 = scene("s6", "mustard", f"""{gp("cl6", 190, 500, 700, 860, cut("cl6b", 0, 0, 700, 840, box(700, 840), "ink") + cut("cl6t", 0, 0, 700, 130, box(700, 130), "red", shadow=False) + PP("DAY", 0, 14, 104, CREAM, "width:700px;text-align:center") + "".join(gp(f"pg6{n}", 20, 130, 660, 690, cut(f"pg6{n}c", 0, 0, 660, 690, [(0, 0), (660, 0), (657, 684), (330, 690), (4, 685)], "cream", shadow=False) + PP(str(n), 0, 30, 620, RED if n == 7 else INK, "width:660px;text-align:center"), "transform-origin:50% 0%;") for n in range(7, 0, -1)) + "".join(f'<i class="rg" style="left:{130 + k * 400}px;top:-46px"></i>' for k in range(2)), "transform-origin:50% 0%;")}
{gp("mv6", 210, 1290, 660, 660, sleuth("d6", 60, 0, .86), "")}{strip("h6a", "7 DAYS TO COME AND LOOK", 104, 270, 84, "ink", CREAM, pad=(26, 8, 26, 18))}""")
s6 = s6.replace('id="cl6"', 'id="cl6" data-layout-allow-overlap')  # calendar pages: each one covers the last

# 7. on paper -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
tick = lambda i, x, y: gp(i, x, y, 96, 96, f'<i class="bx"></i>' + f'<svg id="{i}s" style="position:absolute;left:0;top:0;overflow:visible" width="96" height="96">' + ink(i + "p", "M16 52 L42 78 L104 -8", RED, 18) + "</svg>")
s7 = scene("s7", "forest", f"""{gp("ct7", 90, 480, 900, 1220, cut("ct7c", 0, 0, 900, 1220, [(0, 5), (450, 0), (896, 6), (900, 1214), (430, 1220), (3, 1213)], "cream") + PP("INSPECTION CERTIFICATE", 0, 44, 90, INK, "width:900px;text-align:center") + f'<i class="rl" style="left:60px;top:166px;width:780px;background:{INK}"></i>' + PP("WHAT CAUSED IT", 200, 222, 88, "#bf3413") + tick("tk7a", 66, 218) + note("n7a", "the pipe in the wall", 204, 344, 92, "#27508f") + PP("WHO FIXES IT", 200, 530, 88, "#bf3413") + tick("tk7b", 66, 526) + note("n7b", "the management", 204, 830, 92, "#27508f") + gp("sm7", 470, 960, 370, 190, cut("sm7o", 0, 0, 370, 180, box(370, 180), "blue") + cut("sm7i", 10, 10, 350, 160, box(350, 160), "cream", shadow=False) + PP("IN WRITING", 0, 48, 76, BLUE, "width:370px;text-align:center"), "transform-origin:50% 50%;"), "transform-origin:50% 100%;")}
{strip("h7a", "ON PAPER, PLEASE", 104, 270, 124, "red", CREAM, pad=(28, 8, 28, 20))}""")

# 8. photos, and a bucket -------------------------------------------------------------------------------------------------------------------------------------------------------------------
s8 = scene("s8", "sky", f"""{slab("c8", 520, 110)}{stain("st8", 540, 630, 520)}{drops("dr8", 540, 650, 80, 2)}
{gp("ph8", 300, 800, 480, 1300, cut("ph8c", 150, 700, 200, 700, box(200, 700), "kraft") + img("ph8i", "phone", 0, 0, 480) + gp("ps8", 30, 40, 412, 790, cut("ps8b", 0, 0, 412, 790, box(412, 790), "teal", shadow=False) + cut("ps8s", 0, 0, 412, 210, box(412, 210), "cream", shadow=False) + stain("st9", 206, 210, 330) + img("ps8d", "drop", 176, 330, 60), "overflow:hidden;") + img("ph8f", "h_fist", 115, 760, 250), "transform-origin:50% 100%;")}{cut("fs8", -80, -80, 1240, 2080, box(1240, 2080), "cream", shadow=False)}
{gp("bk8", 330, 1130, 420, 625, pail("k8", 0, 0, 420, False), "transform-origin:50% 100%;")}{splash("sp8", 545, 1180)}
{strip("h8a", "TAKE PHOTOS", 104, 270, 140, "ink", CREAM, pad=(30, 8, 30, 22))}{strip("h8b", "FIND A BUCKET", 104, 270, 134, "red", CREAM, pad=(30, 8, 30, 22))}""")

# 9. follow -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
s9 = scene("s9", "teal", f"""{gp("cd9", 100, 520, 880, 590, cut("cd9c", 0, 0, 880, 590, [(0, 5), (440, 0), (875, 6), (880, 584), (420, 590), (4, 585)], "cream") + cut("lg9", 46, 52, 788, 206, box(788, 206), "cream") + f'<img class="i" src="assets/img/logo.svg" alt="" style="left:72px;top:81px;width:740px" />' + gp("bt9", 110, 340, 660, 180, cut("bt9a", 0, 0, 660, 170, [(6, 0), (654, 4), (660, 164), (0, 170)], "red") + PP("FOLLOW", 0, 18, 132, CREAM, "width:660px;text-align:center") + gp("bf9", 0, 0, 660, 180, cut("bt9b", 0, 0, 660, 170, [(6, 0), (654, 4), (660, 164), (0, 170)], "forest", shadow=False) + PP("FOLLOWING", 0, 18, 132, CREAM, "width:660px;text-align:center")), "transform-origin:50% 50%;"), "transform-origin:50% 100%;")}
{gp("hn9", 700, 1060, 300, 1300, cut("hn9c", 10, 560, 280, 900, box(280, 900), "kraft") + img("hn9h", "h_point", 0, 0, 300))}{gp("mv9", 30, 1400, 560, 700, sleuth("d9", 0, 0, .84), "")}
{strip("h9a", "FOLLOW US", 104, 270, 150, "ink", CREAM, pad=(30, 8, 30, 22))}""")
s9 = s9.replace('id="bt9"', 'id="bt9" data-layout-allow-overlap')  # FOLLOWING covers FOLLOW

order = [s2, s3, s4, s5, s6, s7, s8, s9, s1]  # later scenes slide in over earlier ones; the hook comes back last
grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f"""<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #5fa8a0; }}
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
BREAKS = {"vo01": [-4, -7], "vo02": [4], "vo03": [5, 5, -5], "vo04": [-4, -6, -7], "vo05": [-5, 4], "vo06": [-8], "vo07": [3, 4, 4, 6], "vo08": [-4, -4], "vo09": [-3, 3], "vo10": [-7]}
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
    <div id="ill" class="clip il" data-start="1.9" data-duration="7.8" data-track-index="1">Strata Management Act 2013, s.142.<br>Peninsular Malaysia.</div>
    <div id="ill1" class="clip il" data-start="13.3" data-duration="1.5" data-track-index="1">If it’s common property.<br>2015 Regulations.</div>
    <div id="ill2" class="clip il" data-start="18.1" data-duration="2.0" data-track-index="1">Counted from your written notice.<br>2015 Regulations.</div>
    <div id="ill3" class="clip il" data-start="20.6" data-duration="3.8" data-track-index="1">Example only.<br>General information, not legal advice.</div>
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
    <title>Your ceiling is dripping</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #5fa8a0; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #5fa8a0; }}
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
