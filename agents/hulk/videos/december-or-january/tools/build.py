#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, math, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 30.0
START = {"vo01": .10, "vo02": 1.90, "vo03": 7.55, "vo04": 10.35, "vo05": 16.10, "vo06": 17.40, "vo07": 21.65, "vo08": 27.10}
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

# the cast: two buyers with a tear-off calendar for a head, and a lawyer with a magnifying glass for a head -----------
def limb(i, sx, sy, w=92, hand="h_fist", flip=False):
    """an arm that turns at the shoulder (sx, sy); tools/motion.js sets the angle, 0 hangs straight down"""
    h = w * 511 / 153
    return f'<div id="{i}" class="gp" style="left:{sx - w / 2:.0f}px;top:{sy - 24:.0f}px;width:{w}px;height:{h + 90:.0f}px">{img(i + "h", hand, -3, round(h - 36), round(w * 1.06), "transform:scaleX(-1);" if flip else "")}{img(i + "a", "arm", 0, 0, w)}</div>'
def legs(p, x, y, h=300):
    return "".join(cut(f"{p}-g{n}", x + dx, y, 110, h, [(20, 0), (82, 0), (76, h - 46), (100 if n else 84, h - 4), (18 if n else 2, h - 4), (26, h - 46)], "ink", shadow=False) for n, dx in enumerate((0, 110)))
trousers = lambda i, x, y, bg: cut(i, x, y, 300, 640, [(22, 0), (278, 0), (290, 560), (296, 638), (178, 638), (168, 560), (150, 170), (134, 560), (124, 638), (4, 638), (12, 560)], bg)
def person(p, x, y, k, w, inner): return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:{w * k:.0f}px;height:{1330 * k:.0f}px"><div class="gp" style="left:0;top:0;width:{w}px;height:1330px;transform-origin:0 0;transform:scale({k})">{inner}</div></div>'
calhead = lambda p, src, x: f'<div id="{p}-head" class="gp" style="left:{x}px;top:0;width:330px;height:386px">{img(p + "-t", src, 0, 0, 330)}</div>'
def dec(p, x, y, k, near=True):
    """the December buyer: a museum dress. (x, y) is the top left of a 520 x 1330 box, scaled by k"""
    return person(p, x, y, k, 520, legs(p, 150, 1110) + limb(p + "-al", 122, 416) + (limb(p + "-ar", 405, 416, flip=True) if near else "") + img(p + "-g", "dress", 40, 336, 480) + calhead(p, "cald", 91))
def jan(p, x, y, k, near=True):
    """the January buyer: a museum polka-dot blouse and paper trousers"""
    return person(p, x, y, k, 520, trousers(p + "-tr", 100, 688, "mustard") + (limb(p + "-al", 75, 470) if near else "") + limb(p + "-ar", 445, 470, flip=True) + img(p + "-g", "blouse", 10, 336, 500) + calhead(p, "calj", 85))
def lawyer(p, x, y, k):
    return person(p, x, y, k, 520, legs(p, 150, 1130, 280) + img(p + "-hl", "h_fist", 22, 706, 92) + img(p + "-hr", "h_fist", 408, 706, 92, "transform:scaleX(-1);") + img(p + "-g", "coat", 30, 350, 460) + f'<div id="{p}-head" class="gp" style="left:122px;top:-40px;width:280px;height:452px">{img(p + "-t", "mag", 0, 0, 280)}</div>')
def paper(i, x, y, w, h, title, body="", bg="cream"):
    """a plain sheet with a printed heading and grey rules. Not a copy of any real form.
    The flag is on the paper face only: the checker takes a tilted sheet for a cover over its own words. Arms and labels are still tested."""
    return f'<div id="{i}" class="gp" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">{cut(i + "p", 0, 0, w, h, [(0, 3), (w - 2, 0), (w, h - 3), (3, h)], bg).replace("<div ", "<div data-layout-allow-occlusion ", 1)}{title}{body}</div>'
rules = lambda x, y, n, w, gap=30: "".join(f'<i class="rl" style="left:{x}px;top:{y + k * gap}px;width:{w * (1 if k % 3 else .8):.0f}px"></i>' for k in range(n))
SX, SY, SW, SH = 122, 582, 119, 142  # the sheet of duty stamps: 6 across, 4 down, RM500 each
stamps = lambda p, n0=0, n1=24: "".join(img(f"{p}{k}", "duty", SX + (k % 6) * SW + 2, SY + (k // 6) * SH + 2, 115) for k in range(n0, n1))
album = lambda i: cut(i, SX - 24, SY - 24, 6 * SW + 48, 4 * SH + 48, [(0, 4), (760, 0), (762, 612), (4, 614)], "cream")

# 1. hook: tug of war over one agreement ------------------------------------------------------------------
split = lambda i, bg, a=600, b=480: cut(i, -80, -80, a + 160, 2100, [(0, 0)] + [(a + 80 - (a - b) * t / 2100 + rnd.uniform(-9, 9), t) for t in range(0, 2101, 60)] + [(rnd.uniform(0, 22), 2100 - t) for t in range(0, 2101, 60)], bg)
s1 = scene("s1", "blue", f"""{split("sp1", "mustard")}{ground("g1", "ink", 1800)}
<div id="tug" class="gp" style="left:0;top:0;width:1080px;height:1920px">
{paper("spa1", 402, 808, 292, 468, '<b class="pp" style="left:0;top:26px;width:292px;text-align:center;font-size:42px">SALE &amp;<br>PURCHASE</b><b class="pp" style="left:0;top:114px;width:292px;text-align:center;font-size:42px">AGREEMENT</b>', rules(40, 176, 3, 212) + rules(40, 356, 2, 212))}
<div class="gp" style="left:0;top:0;transform:scale(.9);transform-origin:0 0">{limb("t1n", 388, 1130, flip=True)}{limb("t1m", 786, 1184)}</div>{dec("d1", -15, 640, .9, near=False)}{jan("j1", 640, 640, .9, near=False)}</div>
{strip("h1a", "DEC OR JAN?", 100, 262, 172, "cream", pad=(30, 8, 30, 20))}{strip("h1b", "RM10,500 APART", 104, 474, 118, "red", CREAM, pad=(26, 8, 26, 16))}""")

# 2. same home, different date ----------------------------------------------------------------------------
s2 = scene("s2", "cream", f"""<div id="tw2" class="gp" style="left:398px;top:640px;width:290px;height:1190px">{img("tw2i", "ts0", 0, 0, 290)}<i id="win2" class="ln" style="left:26px;top:128px;width:190px;height:66px;border:12px solid {RED}"></i></div>
{ground("g2", "red", 1712)}{dec("d2", 40, 896, .62)}{jan("j2", 720, 896, .62)}
<div id="sg2" class="gp" style="left:330px;top:690px;width:420px;height:470px">{paper("spa2", 0, 0, 420, 440, '<b class="pp" style="left:0;top:36px;width:420px;text-align:center;font-size:52px">AGREEMENT</b>', rules(50, 116, 5, 320) + '<b class="pp" style="left:50px;top:296px;font:700 30px/1 LibreFranklin">Signed on:</b><i class="rl" style="left:50px;top:400px;width:320px;background:#1d2023"></i>')}<svg class="ov2" viewBox="0 0 420 440" style="width:420px;height:440px">{ink("sig2", "M70 392C90 340 112 336 108 372S96 404 122 380S150 344 156 374S186 398 200 372S226 352 232 380S268 392 300 366", BLUE, 9)}</svg></div>
<div id="pen2" class="gp" style="left:372px;top:560px;width:150px;height:530px">{img("pen2i", "pen", 0, 0, 118)}</div>
{strip("h2a", "SAME RM600K HOME", 104, 264, 104, "mustard")}{strip("h2b", "DIFFERENT DATE", 104, 384, 104, "ink", CREAM)}{strip("h2c", "+RM10,500", 104, 384, 196, "red", CREAM, pad=(32, 8, 32, 22))}
{strip("q2a", "?", 150, 742, 128, "cream", RED, pad=(26, 2, 26, 12))}{strip("q2b", "?", 824, 742, 128, "cream", RED, pad=(26, 2, 26, 12))}""")

# 3. December: 24 stamps ----------------------------------------------------------------------------------
s3 = scene("s3", "mustard", f"""{ground("g3", "red", 1760)}{album("al3")}{stamps("a")}{dec("d3", 330, 1262, .7)}
{strip("h3a", "DECEMBER 2026", 104, 270, 74, "cream")}{strip("h3b", '<span id="h3n">RM0</span>', 104, 368, 172, "red", CREAM, pad=(30, 6, 30, 18))}{note("n3", "1 stamp = RM500", 626, 284, 56, INK)}
<div id="rb3" class="gp" style="left:{SX - 60}px;top:{SY - 140}px;width:230px;height:240px">{img("rb3i", "rubber", 0, 0, 230)}</div>""")

# 4. January: 18 go, half of the last 6 go, 3 stay ------------------------------------------------------------
holes = "".join(f'<i class="ps2" style="left:{SX + (k % 6) * SW + 8}px;top:{SY + (k // 6) * SH + 8}px;width:103px;height:126px;border-color:#b9b2a0"></i>' for k in range(24))
s4 = scene("s4", "blue", f"""{ground("g4", "leaf", 1760)}{album("al4")}{holes}{stamps("b", 18, 21)}<div id="cut4" class="gp" style="left:0;top:0;width:1080px;height:1920px">{stamps("b", 21, 24)}</div>
<div id="rip4" class="gp" style="left:0;top:0;width:1080px;height:1920px">{cut("rp4", SX - 24, SY - 24, 762, 3 * SH + 34, [(0, 4), (760, 0), (762, 3 * SH + 22)] + [(762 - x, 3 * SH + 22 + rnd.uniform(-7, 9)) for x in range(30, 762, 30)] + [(3, 3 * SH + 22)], "cream")}{stamps("b", 0, 18)}</div>
{strip("f4a", "FIRST RM500K", 160, 636, 116, "ink", CREAM)}{strip("f4b", "EXEMPT", 160, 772, 186, "forest", CREAM, pad=(30, 6, 30, 18))}{strip("f4c", "REST: HALF", 500, 1022, 84, "ink", CREAM, pad=(20, 6, 20, 12))}
{jan("j4", 520, 1262, .7)}
<div id="sc4" class="gp" style="left:349px;top:980px;width:260px;height:600px">{img("sc4o", "scio", 0, 0, 260)}{img("sc4c", "scic", 41, 0, 178)}</div>
{strip("h4a", "JANUARY 2027", 104, 270, 74, "cream")}{strip("h4b", "RM1,500", 104, 368, 172, "red", CREAM, pad=(30, 6, 30, 18))}""")

# 5. the catch --------------------------------------------------------------------------------------------
s5 = scene("s5", "red", f"""<div id="tr5" class="gp" style="left:90px;top:640px;width:900px;height:440px">{img("tr5o", "trapo", 0, 0, 900)}{img("tr5s", "traps", 0, 0, 900)}{img("bt5", "duty", 574, 92, 168, "transform:rotate(9deg);")}</div>
<div id="hd5" class="gp" style="left:640px;top:1000px;width:260px;height:1100px">{img("hd5h", "h_hold", 0, 0, 260, "transform:scaleY(-1);")}{cut("hd5c", 14, 330, 232, 1100, [(10, 12), (116, 0), (222, 14), (232, 1100), (0, 1100)], "mustard")}</div>
{strip("h5", "THE CATCH", 104, 290, 214, "cream", INK, pad=(34, 8, 34, 24))}""")

# 6. who gets it ------------------------------------------------------------------------------------------
row6 = lambda n, y, t, s: f'<i class="bx" style="left:78px;top:{y}px"></i><b class="pp" id="r6{n}" style="left:200px;top:{y + (92 - s) / 2:.0f}px;font-size:{s}px">{t}</b>'
s6 = scene("s6", "sky", f"""{ground("g6", "leaf", 1740)}{dec("d6", 130, 1284, .72)}{jan("j6", 560, 1284, .72)}
<div id="cb6" class="gp" style="left:92px;top:356px;width:800px;height:900px">{img("cb6i", "clip", 0, 0, 720)}<div class="gp" style="left:0;top:190px;width:720px;height:600px">{row6(0, 20, "MALAYSIAN", 92)}{row6(1, 176, "NEVER OWNED<br>A HOME", 72)}{row6(2, 372, "UP TO RM750K", 74)}</div>
<svg class="ov2" viewBox="0 0 720 900" style="width:720px;height:900px">{"".join(ink(f"tk6{n}", f"M{84} {y + 236}L{118} {y + 276}L{196} {y + 176}", RED, 20) for n, y in enumerate((20, 176, 372)))}</svg></div>
{strip("h6", "WHO GETS IT?", 104, 262, 112, "ink", CREAM)}""")

# 7. check the title --------------------------------------------------------------------------------------
s7 = scene("s7", "kraft", f"""<div id="tw7" class="gp" style="left:110px;top:600px;width:300px;height:1190px">{img("tw7i", "ts0", 0, 0, 300)}</div>{ground("g7", "ink", 1720)}
<div id="tt7" class="gp" style="left:236px;top:626px;width:420px;height:500px">{paper("tt7p", 0, 0, 420, 480, '<b class="pp" style="left:0;top:36px;width:420px;text-align:center;font-size:62px">LAND TITLE</b>', rules(50, 130, 4, 320) + f'<b class="pp" style="left:50px;top:270px;font:700 34px/1 LibreFranklin">Used for:</b><b class="pp" id="u7" style="left:50px;top:316px;font-size:112px;color:{RED}">HOME?</b>')}</div>
{lawyer("l7", 610, 850, .86)}
{strip("h7a", "MANY NEW CONDOS", 104, 264, 96, "cream")}{strip("h7b", "SERVICED RESIDENCES", 104, 378, 92, "mustard")}{strip("h7c", "ASK A LAWYER:", 104, 264, 96, "ink", CREAM)}{strip("h7d", "DOES MINE COUNT?", 104, 378, 104, "red", CREAM)}""")

# 8. title, then date; comment -------------------------------------------------------------------------------
s8 = scene("s8", "teal", f"""{strip("c8a", "COMMENT", 108, 262, 108, "ink", CREAM)}{strip("c8b", "“FIRSTHOME”", 108, 394, 168, "cream", pad=(28, 8, 28, 22))}{note("c8n", "for homes that fit", 134, 612, 78, INK)}
<div id="one8" class="gp" style="left:112px;top:744px;width:330px;height:400px">{paper("tt8", 0, 0, 300, 360, '<b class="pp" style="left:0;top:34px;width:300px;text-align:center;font-size:50px">LAND TITLE</b>', rules(38, 112, 4, 224) + f'<b class="pp" style="left:0;top:236px;width:300px;text-align:center;font-size:100px;color:#c23a18">1ST</b>')}</div>
<div id="two8" class="gp" style="left:480px;top:726px;width:330px;height:400px">{img("cal8", "calj", 0, 0, 316)}{strip("tw8", "2ND", 190, 260, 92, "ink", CREAM, pad=(18, 4, 18, 12))}</div>
<div id="hand8" class="gp" style="left:560px;top:1290px;width:430px;height:1200px">{img("hand8-i", "h_point", 0, 0, 400)}{cut("cuff8", 46, 720, 290, 520, [(6, 14), (120, 0), (278, 20), (290, 520), (0, 520)], "mustard")}</div>""")

order = [s2, s3, s4, s5, s6, s7, s8, s1]  # later scenes slide in over earlier ones; the hook comes back last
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
    .ps2 {{ position: absolute; border: 5px dashed rgba(251,246,234,.75); }}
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
BREAKS = {"vo01": [3], "vo02": [5, 3, 4, 2], "vo03": [3, 1], "vo04": [2, 5, 5], "vo05": [4], "vo06": [4, 5, 3], "vo07": [4, 3, 6], "vo08": [4, 3]}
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
    <div id="ill" class="clip" data-start="2.0" data-duration="14.0" data-track-index="1">Illustration: RM600K first home.<br>Stamp duty on the transfer only.</div>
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
    <title>December or January?</title>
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
