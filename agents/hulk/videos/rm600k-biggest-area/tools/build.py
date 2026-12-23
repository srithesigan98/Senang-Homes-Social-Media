#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 27.75
START = {"vo01": .10, "vo02": 1.95, "vo03": 5.00, "vo04": 9.30, "vo05": 11.75, "vo06": 14.55, "vo07": 16.85, "vo08": 18.16, "vo09": 25.10}
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#3b6fb5"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "SpecialElite", "CaveatBrush", "LibreFranklin"))
dur = lambda f: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", R / f], capture_output=True, text=True).stdout), 3)
rnd = random.Random(23)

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


# the floors: 1 metre is 69 px everywhere, seen from above at 50 degrees, so widths and depths compare truly
PX, X0, BY, SIN = 69, 104, 1084, math.sin(math.radians(50))
SQFT = {"r1": 425, "r2": 580, "r3": 850, "r4": 1050}
side = lambda sq: math.sqrt(sq * .092903)
W = {k: side(v) * PX for k, v in SQFT.items()}
def room(i, r):
    """dollhouse floor: the picture has .3 m of air and 46 px of paper edge around the floor (tools/props/prep3.py)"""
    q = PX / 100; w = (SIZE[r][0]) * q; h = SIZE[r][1] * q; a = (30 + 46) * q
    return f'<img id="{i}" class="i" src="assets/img/{r}.webp" alt="" style="left:{X0 - a:.1f}px;top:{BY + a - h:.1f}px;width:{w:.1f}px" />'
SIZE = {"r1": (780, 710), "r2": (886, 791), "r3": (1041, 910), "r4": (1139, 985)}
def outline(i, r, label, col=INK):
    w, d = W[r], W[r] * SIN
    return f'<div id="{i}" class="gp" style="left:{X0}px;top:{BY - d:.0f}px;width:{w:.0f}px;height:{d:.0f}px;border:7px dashed {col}"><b class="tx lb" style="right:-7px;top:-7px">{label}</b></div>'
def blade(i, x, y, metres=10.6):
    """tape measure blade, 69 px to the metre"""
    t = "".join(f'<path d="M{k * PX / 10:.1f} 0V{(50 if k % 10 == 0 else 24 if k % 5 == 0 else 14)}" stroke="{INK}" stroke-width="{4 if k % 10 == 0 else 2.4}"/>' for k in range(1, int(metres * 10)))
    n = "".join(f'<text x="{k * PX - 8}" y="44" text-anchor="end" font-family="Anton" font-size="30" fill="{RED if k % 5 == 0 else INK}">{k}</text>' for k in range(1, int(metres) + 1))
    w = metres * PX
    return f'<div id="{i}" class="gp" style="left:{x}px;top:{y}px;width:{w:.0f}px;height:50px;background:{MUST};border-top:3px solid #fff3c9;border-bottom:4px solid #9a6a0c"><svg class="ov2" viewBox="0 0 {w:.0f} 50" style="width:{w:.0f}px;height:50px">{t}{n}</svg></div>'
hook = lambda x, y: f'<i class="ln" style="left:{x - 12}px;top:{y - 10}px;width:16px;height:76px;background:#6d6a64;border:3px solid {INK}"></i>'
trousers = lambda i, x, y, k=1.0: f'<div class="gp" style="left:{x}px;top:{y}px;transform:scale({k});transform-origin:0 0">' + cut(i, 0, 0, 300, 620, [(22, 0), (278, 0), (290, 560), (296, 618), (178, 618), (168, 560), (150, 170), (134, 560), (124, 618), (4, 618), (12, 560)], "ink") + "</div>"
def buyer(p, x, y, k=.72, head=True):
    """the buyer: denim jacket, tape measure for a head. (x, y) is the top left of a 560 x 1180 box"""
    h = f'<div id="{p}-head" class="gp" style="left:112px;top:-40px;width:336px;height:336px">{img(p + "-t", "tape", 0, 0, 336)}</div>' if head else ""
    return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:560px;height:1180px"><div class="gp" style="left:0;top:0;width:560px;height:1180px;transform-origin:0 0;transform:scale({k})">{trousers(p + "-leg", 130, 590)}{img(p + "-hl", "h_R", -8, 586, 104)}{img(p + "-hr", "h_L", 464, 586, 104)}{img(p + "-g", "denim", 0, 246, 560)}{h}</div></div>'
def partner(p, x, y, k=.6):
    return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:460px;height:1100px"><div class="gp" style="left:0;top:0;width:460px;height:1100px;transform-origin:0 0;transform:scale({k})">{cut(p + "-l1", 120, 900, 220, 300, [(20, 0), (80, 0), (74, 250), (84, 296), (4, 296), (26, 250)], "ink", shadow=False)}{cut(p + "-l2", 120, 900, 220, 300, [(130, 0), (190, 0), (182, 250), (206, 296), (126, 296), (136, 250)], "ink", shadow=False)}{img(p + "-hl", "h_R", -8, 590, 92)}{img(p + "-hr", "h_L", 382, 590, 92)}{img(p + "-g", "coat", 0, 232, 466)}<div id="{p}-head" class="gp" style="left:78px;top:26px;width:310px;height:310px">{img(p + "-t", "lamp", 0, 0, 310)}</div></div></div>'
def kid(p, x, y, k=.6):
    return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:400px;height:760px"><div class="gp" style="left:0;top:0;width:400px;height:760px;transform-origin:0 0;transform:scale({k})">{cut(p + "-l1", 90, 520, 220, 230, [(40, 0), (90, 0), (86, 190), (92, 226), (24, 226), (44, 190)], "ink", shadow=False)}{cut(p + "-l2", 90, 520, 220, 230, [(130, 0), (180, 0), (176, 190), (196, 226), (128, 226), (134, 190)], "ink", shadow=False)}{img(p + "-g", "kid", 0, 220, 400)}<div id="{p}-head" class="gp" style="left:70px;top:0;width:260px;height:260px">{img(p + "-t", "ball", 0, 0, 260)}</div></div></div>'
def sheet(i, bg):
    """a scene's background: a sheet of craft paper with a torn edge on every side, so it can slide in over the last one"""
    pts = [(x, rnd.uniform(0, 26)) for x in range(0, 1301, 52)] + [(1300 - rnd.uniform(0, 26), y) for y in range(40, 2140, 52)] + [(1300 - x, 2140 - rnd.uniform(0, 26)) for x in range(0, 1301, 52)] + [(rnd.uniform(0, 26), 2140 - y) for y in range(40, 2140, 52)]
    p = "polygon(" + ",".join(f"{a:.0f}px {b:.0f}px" for a, b in pts) + ")"
    return f'<i class="ps" style="clip-path:{p};background:rgba(22,16,10,.4);transform:translate(-10px,-10px)"></i><i class="ps" style="clip-path:{p};background:#fbf4e4"></i><i id="{i}" class="ps" style="clip-path:{p};background-image:url(assets/img/p_{bg}.webp);transform:scale(.988)"></i>'
ground = lambda i, bg, y=1700: cut(i, -80, y, 1260, 420, rag(1260) + [(1260, 420), (0, 420)], bg)
sq = lambda i, t="0", x=104, y=384, s=118, bg="mustard", c=INK: strip(i, f'<span id="{i}-n">{t}</span> SQ FT', x, y, s, bg, c, pad=(26, 6, 26, 14))
def scene(i, bg, body): return f'<div id="{i}" class="sc"><div id="{i}-in" class="sc" style="overflow:visible">{sheet(i + "-bg", bg)}{body}</div></div>'

# 1. hook: a home that is far too small ----------------------------------------------------------------
s1 = scene("s1", "blue", f"""{ground("g1", "ink", 1716)}
<div id="you1" class="gp" style="left:220px;top:692px;width:640px;height:1180px">{trousers("y1l", 154, 620, 1.1)}{img("y1a", "h_R", 6, 634, 118)}{img("y1b", "h_L", 520, 634, 118)}{img("y1g", "denim", 0, 246, 640)}
<div id="y1h" class="gp" style="left:140px;top:-30px;width:360px;height:360px">{img("y1t", "tape", 0, 0, 360)}</div>{img("y1home", "house", 72, 252, 506)}</div>
{blade("bl1", 0, 976, 15.6)}
{strip("h1a", "RM600K", 100, 262, 214, "mustard", pad=(32, 8, 32, 24))}{strip("h1b", "HOW BIG?", 104, 500, 124, "cream")}""")

# 2. six places ---------------------------------------------------------------------------------------
# schematic: placed by real latitude and longitude, not a street map
GEO = {"KLCC": (3.158, 101.712), "BANGSAR": (3.129, 101.679), "BUKIT JALIL": (3.058, 101.692), "MONT KIARA": (3.170, 101.652), "SENTUL": (3.186, 101.692), "TAMAN MELAWATI": (3.212, 101.752)}
pos = {n: (456 + (lo - 101.702) * 7000, 696 + (3.212 - la) * 2700) for n, (la, lo) in GEO.items()}
def pin(k, n):
    x, y = pos[n]; dx, dy = {"SENTUL": (40, -142), "TAMAN MELAWATI": (-150, 12), "MONT KIARA": (30, -112)}.get(n, (34, -30))
    lab = strip(f"pl{k}", n, round(x + dx), round(y + dy), 44, "cream", pad=(14, 5, 14, 9))
    return lab + f'<div id="pn{k}" class="gp" style="left:{x - 48:.0f}px;top:{y - 134:.0f}px;width:96px;height:144px">{img(f"pi{k}", "pin", 0, 0, 96)}</div>'
river = "M700 392C640 470 610 560 560 640S500 740 470 790S330 900 250 1010S120 1080 40 1130"
s2 = scene("s2", "red", f"""<div id="map" class="gp" style="left:0;top:0;width:1080px;height:1920px">{cut("mp", 40, 560, 1000, 980, rag(1000, 40, 9) + [(1000 - rnd.uniform(0, 9), y) for y in range(40, 980, 44)] + [(1000 - x, 980 - rnd.uniform(0, 9)) for x in range(0, 1000, 40)] + [(rnd.uniform(0, 9), 980 - y) for y in range(40, 980, 44)], "cream")}
{svg("mr", f'<g transform="translate(0 190)"><path d="{river}" fill="none" stroke="#8fc2ba" stroke-width="30"/><path d="M300 380C350 480 420 560 470 640S480 740 470 790" fill="none" stroke="#8fc2ba" stroke-width="22"/></g><g fill="none" stroke="#cdbf9f" stroke-width="12"><path d="M60 760C300 700 520 760 1020 700M60 1010C360 940 700 1060 1020 960M300 580C330 820 420 1100 400 1520M640 580C640 800 560 1100 700 1520M60 1330C380 1260 700 1360 1020 1280"/></g><g stroke="#b9a987" stroke-width="3" opacity=".7"><path d="M373 566V1534M706 566V1534M46 880H1034M46 1210H1034"/></g>')}
{"".join(pin(k, n) for k, n in enumerate(GEO))}</div>
{strip("h2a", "SAME BUDGET", 104, 270, 118, "mustard")}{strip("h2b", "SIX PLACES", 104, 404, 118, "cream")}{strip("h2c", "ONE = NOTHING", 104, 404, 118, "ink", CREAM)}""")

# 3 to 5. the ranking: one floor after another, all on the same spot ---------------------------------------
def rank(i, bg, gnd, name, r, obj, prev, ns=100, extra="", hx=0):
    x = X0 + W[r]
    return scene(i, bg, f"""{ground(i + "g", gnd)}{obj}{extra}{room(i + "r", r)}{"".join(outline(f"{i}o{k}", a, l) for k, (a, l) in enumerate(prev))}
{buyer(i + "y", x - 87 + hx, 912, head=False)}{hook(X0, BY + 12)}{blade(i + "b", X0, BY + 12)}
<div id="{i}h2" class="gp" style="left:{x - 6:.0f}px;top:883px;width:242px;height:242px">{img(i + "ht", "tape", 0, 0, 242)}</div>
{strip(i + "n", name, 104, 266, ns, "cream")}{sq(i + "q")}""")
s3 = rank("s3", "teal", "kraft", "KLCC &amp; CITY CENTRE", "r1", img("s3k", "sky", 600, 356, 440), [], 84)
s4 = rank("s4", "cream", "red", "BANGSAR", "r2", img("s4k", "cup", 712, 366, 330), [("r1", "425")], 116)
s5 = rank("s5", "sky", "leaf", "BUKIT JALIL", "r3", img("s5k", "stadium", 676, 520, 380), [("r1", "425"), ("r2", "580")], 116, partner("s5p", 96, 1262, .5))

# 6. nothing at all ---------------------------------------------------------------------------------------
s6 = scene("s6", "kraft", f"""<div id="tw6" class="gp" style="left:700px;top:560px;width:300px;height:1190px">{img("tw6-i", "ts0", 0, 0, 300)}</div>{ground("g6", "ink")}
<div id="o6" class="gp" style="left:104px;top:660px;width:433px;height:424px;border:7px dashed {INK}"></div>
{buyer("you6", 76, 700, .86)}
{strip("t6", "RM600K", 300, 820, 92, "mustard", pad=(20, 6, 20, 12))}
{strip("h6a", "MONT KIARA", 104, 266, 116, "cream")}{strip("h6b", "NOTHING", 104, 392, 172, "red", CREAM, pad=(28, 6, 28, 18))}{note("n6", "on our list", 668, 486, 76, INK)}""")

# 7. who is number one? -----------------------------------------------------------------------------------
s7 = scene("s7", "red", f"""{ground("g7", "ink")}<div class="gp" style="left:402px;top:1004px;width:10px;height:10px"><div id="up7" class="gp" style="left:0;top:0;transform-origin:0 0;transform:rotate(-90deg)">{blade("bl7", 0, 0, 19).replace("class=", "data-layout-allow-overlap class=", 1)}</div></div>
{buyer("you7", 292, 1010, .84)}
{"".join(strip(f"o{k}", c, x, y, s, b, col, pad=(24, 4, 24, 18)) for k, (c, x, y, s, b, col) in enumerate((("N", 100, 312, 236, "cream", INK), ("O.", 262, 286, 236, "ink", CREAM), ("1", 540, 262, 300, "mustard", INK), ("?", 716, 312, 236, "cream", "#c8401f"))))}""")

# 8. a tie ------------------------------------------------------------------------------------------------
hill = lambda i, pts, bg, y: cut(i, -80, y, 1260, 900, pts + [(1260, 900), (0, 900)], bg)
ridge = [(0, 210), (90, 150), (170, 190), (260, 70), (330, 120), (410, 20), (470, 90), (560, 40), (640, 150), (740, 90), (830, 170), (930, 60), (1010, 130), (1110, 80), (1190, 160), (1260, 120)]
s8 = scene("s8", "sky", f"""{hill("hl1", ridge, "leaf", 1180)}{hill("hl2", [(x, 90 + 60 * math.sin(x / 150) + rnd.uniform(0, 14)) for x in range(0, 1261, 60)], "forest", 1330)}
<div id="tr8" class="gp" style="left:470px;top:1380px;width:640px;height:430px">{img("tr8-i", "train", 0, 0, 640)}</div>{ground("g8", "kraft", 1760)}
{room("s8r", "r4")}{outline("s8o0", "r1", "425")}{outline("s8o1", "r2", "580")}{outline("s8o2", "r3", "850")}
{"".join(f'<b id="bd{k}" class="tx bd" style="left:{X0 + (x + side(1050) / 2) * PX - 30:.0f}px;top:{BY - (side(1050) / 2 - z) * PX * SIN - 34:.0f}px">{k + 1}</b>' for k, (x, z) in enumerate(((-3.35, -3.25), (3.1, -3.25), (3.35, 2.2))))}
{buyer("s8y", X0 + W["r4"] - 87, 912, head=False)}{hook(X0, BY + 12)}{blade("s8b", X0, BY + 12)}<div id="s8h2" class="gp" style="left:{X0 + W["r4"] - 6:.0f}px;top:883px;width:242px;height:242px">{img("s8ht", "tape", 0, 0, 242)}</div>
{partner("s8p", 96, 1262, .53)}{kid("s8c", 372, 1452, .56)}
{strip("h8t", "IT’S A TIE!", 128, 560, 220, "red", CREAM, pad=(34, 8, 34, 24))}
{strip("h8a", "SENTUL", 104, 266, 88, "cream", pad=(20, 6, 20, 12))}{strip("h8b", "TAMAN MELAWATI", 356, 262, 88, "ink", CREAM, pad=(20, 6, 20, 12))}{sq("s8q", s=132, y=376)}""")

# 9. compare the size, comment SPACE -------------------------------------------------------------------------
mini = lambda i, r, x, k: f'<img id="{i}" class="i" src="assets/img/{r}.webp" alt="" style="left:{x}px;top:{640 - SIZE[r][1] * k:.0f}px;width:{SIZE[r][0] * k:.0f}px" />'
s9 = scene("s9", "mustard", f"""{strip("h9", "COMPARE THE SIZE", 104, 262, 98, "cream")}
{mini("m1", "r1", 112, .29)}{mini("m4", "r4", 452, .29)}{strip("m1t", "425", 226, 576, 70, "red", CREAM, align="center", pad=(18, 4, 18, 10))}{strip("m4t", "1,050", 618, 576, 70, "red", CREAM, align="center", pad=(18, 4, 18, 10))}
{strip("c9a", "COMMENT", 108, 692, 116, "ink", CREAM)}{strip("c9b", "“SPACE”", 108, 824, 196, "cream", pad=(30, 8, 30, 24))}{note("c9n", "for the full list", 134, 1066, 78, "#6b2410")}
<div id="hand9" class="gp" style="left:560px;top:1290px;width:430px;height:1200px">{img("hand9-i", "h_point", 0, 0, 400)}{cut("cuff9", 46, 720, 290, 520, [(6, 14), (120, 0), (278, 20), (290, 520), (0, 520)], "red")}</div>""")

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
    .lb {{ background: {INK}; color: {CREAM}; font: 34px/1 Anton; padding: 6px 12px 8px; }} .bd {{ width: 68px; height: 68px; border-radius: 50%; background: {MUST}; border: 6px solid {CREAM}; font: 38px/54px Anton; text-align: center; box-shadow: 4px 6px 0 rgba(22,16,10,.35); }}
  </style>
  <div id="root" data-composition-id="film" data-width="1080" data-height="1920">
{chr(10).join(order)}
{grain}
  </div>
  <script>
    (() => {{
    const FILM = {FILM}, W = {json.dumps({k: round(v, 1) for k, v in W.items()})};
{(R / "tools/motion.js").read_text()}
    window.__timelines = window.__timelines || {{}}; window.__timelines["film"] = tl;
    }})();
  </script>
</template>
""")

# captions -----------------------------------------------------------------------------------------------
BREAKS = {"vo01": [4], "vo02": [4, 4], "vo03": [4, 3], "vo04": [4, 1], "vo05": [4, 1], "vo06": [2, 4], "vo07": [4], "vo08": [3, 4, 1, 4], "vo09": [4, 4]}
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
    <div id="ill" class="clip" data-start="5.0" data-duration="18.9" data-track-index="1">Biggest on our list up to RM600K,<br>Dec 2026. To scale, not real layouts.</div>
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
    <title>Where Is RM600K Biggest?</title>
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
