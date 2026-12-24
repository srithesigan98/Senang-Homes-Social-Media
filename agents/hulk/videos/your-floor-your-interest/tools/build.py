#!/usr/bin/env python3
"""Builds compositions/film.html (paper collage, all scenes), captions.html and index.html. Times are film seconds; the voice is the clock."""
import html, json, random, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent
FILM = 28.25
START = {"vo01": .10, "vo02": 1.92, "vo03": 7.42, "vo04": 11.28, "vo05": 12.98, "vo06": 17.15, "vo07": 22.20, "vo08": 27.30}
INK, CREAM, RED, MUST, TEAL = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0"
FONT = "".join(f'@font-face {{ font-family: {n}; src: url("assets/fonts/{n}.woff2") format("woff2"); }}\n    ' for n in ("Anton", "SpecialElite", "CaveatBrush", "LibreFranklin"))
dur = lambda f: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", R / f], capture_output=True, text=True).stdout), 3)
rnd = random.Random(11)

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

def figure(p, who, x, y, k=1.0):
    """a buyer: a museum photo of a garment, cut-out hands and a lift button for a head"""
    if who == "3":
        legs = cut(p + "-legs", 150, 760, 260, 400, [(40, 0), (118, 0), (112, 330), (118, 395), (20, 395), (52, 330)], "ink", shadow=False) + cut(p + "-leg2", 150, 760, 260, 400, [(142, 0), (222, 0), (208, 330), (242, 395), (144, 395), (148, 330)], "ink", shadow=False)
        body = legs + img(p + "-hl", "h_R", 14, 592, 104) + img(p + "-hr", "h_L", 446, 572, 104) + img(p + "-g", "dress", 28, 186, 504)
    else:
        legs = cut(p + "-legs", 130, 540, 300, 620, [(22, 0), (278, 0), (290, 560), (296, 618), (178, 618), (168, 560), (150, 170), (134, 560), (124, 618), (4, 618), (12, 560)], "ink")
        body = legs + img(p + "-hl", "h_R", -8, 536, 104) + img(p + "-hr", "h_L", 464, 536, 104) + img(p + "-g", "denim", 0, 196, 560)
    head = f'<div id="{p}-head" class="gp" style="left:152px;top:0;width:256px;height:256px">{img(p + "-b", "b" + who, 0, 0, 256)}<i id="{p}-lit" class="lit" style="left:41px;top:39px;width:168px;height:168px;background:{RED if who == "3" else TEAL}"></i></div>'
    return f'<div id="{p}" class="gp" style="left:{x}px;top:{y}px;width:560px;height:1160px"><div class="gp" style="left:0;top:0;width:560px;height:1160px;transform-origin:0 0;transform:scale({k})">{body}{head}</div></div>'

# scene 1: the two lift buttons -------------------------------------------------------------------
def btn(i, n, x, col): return f'<div id="{i}" class="gp" style="left:{x}px;top:634px;width:400px;height:400px">{img(i + "-i", "b" + n, 0, 0, 400)}<i id="{i}-lit" class="lit" style="left:64px;top:61px;width:262px;height:262px;background:{col}"></i></div>'
s1 = f'''<div id="s1" class="sc"><img id="bg1" class="bg" src="assets/img/p_red.webp" alt="" />
{"".join(img(f"c1{k}", "coin", x, 700, 170) for k, x in enumerate((150, 330, 520, 700, 250, 610)))}
{img("panel1", "panel", 42, 528, 1000)}{tape(20, 520, -32, 170)}{tape(890, 1060, -30, 170)}
{btn("k3", "3", 96, RED)}{btn("k38", "38", 590, TEAL)}
{strip("h1a", "FLOOR 3", 108, 284, 128)}{strip("h1b", "OR FLOOR 38?", 108, 420, 128, "mustard")}
<div id="hand1" class="gp" style="left:330px;top:980px;width:470px;height:1300px">{img("hand1-i", "h_point", 0, 0, 470)}{cut("cuff1", 60, 850, 330, 520, [(6, 14), (120, 0), (318, 20), (330, 520), (0, 520)], "forest")}</div></div>'''

# scene 2: same price, same loan --------------------------------------------------------------------
def tags(p, cx): return strip(p + "p", "RM500K", cx, 902, 84, "cream", align="center") + strip(p + "l", "90% LOAN", cx, 1024, 56, "cream", align="center")
s2 = f'''<div id="s2" class="sc"><img id="bg2" class="bg" src="assets/img/p_mustard.webp" alt="" />
{svg("seams", "".join(f'<path d="M{x} -40V1700" stroke="#b97a14" stroke-width="7" opacity=".55"/><path d="M{x+7} -40V1700" stroke="#ffd98a" stroke-width="4" opacity=".6"/>' for x in (70, 540, 1010)))}
{cut("floor2", -60, 1650, 1200, 420, rag(1200) + [(1200, 420), (0, 420)], "ink")}
{figure("a2", "3", -18, 566)}{figure("b2", "38", 470, 566)}
{tags("ta", 262)}{tags("tb", 750)}
{strip("eq", "=", 506, 930, 110, "red", CREAM, align="center", pad=(24, 0, 24, 14))}
{strip("h2a", "SAME PRICE", 108, 284, 112)}{strip("h2b", "SAME LOAN", 108, 408, 112, "red", CREAM)}
{strip("h2c", "RM9,100", 104, 276, 172, "red", CREAM, pad=(28, 8, 28, 20))}{strip("h2d", "MORE", 730, 330, 106, "cream", pad=(20, 8, 20, 14))}
{note("n2", "before the keys!", 128, 494, 66)}{img("key2", "key", 560, 470, 104)}
{strip("q3", "?", 262, 938, 200, "cream", RED, align="center", pad=(40, 6, 40, 20))}{strip("q38", "?", 750, 938, 200, "cream", "#23686b", align="center", pad=(40, 6, 40, 20))}
</div>'''

# scene 3 to 5: one building site, the camera moves over it -------------------------------------------
trees = lambda p, xs: "".join(cut(f"{p}{k}s", x + 52, -70, 14, 90, [(0, 0), (14, 0), (14, 90), (0, 90)], "ink", shadow=False) + cut(f"{p}{k}", x, -190, 124, 150, [(40, 4), (88, 0), (118, 36), (124, 88), (96, 138), (52, 150), (14, 124), (0, 74), (10, 30)], "forest") for k, x in enumerate(xs))
dash = lambda y0: "".join(f'<path d="M300 {y}H1010" />' for y in range(y0, 2200, 150))
s3 = f'''<div id="s3" class="sc"><img id="bg3" class="bg" src="assets/img/p_sky.webp" alt="" />
<div id="cl" class="gp">{cloud("cl1", -90, 560, 420)}{cloud("cl2", 700, 330, 460)}{cloud("cl3", 620, -900, 520)}{cloud("cl4", -120, -1500, 460)}</div>
<div id="up" class="gp"><svg class="ov" viewBox="0 0 1080 1920"><g fill="none" stroke="{INK}" stroke-width="7" stroke-dasharray="26 18"><path d="M300 1330V2300M536 1330V2300M773 1330V2300M1010 1330V2300"/>{dash(1330)}</g></svg>
{figure("b4", "38", 500, 538, .69)}{strip("f38", "FLOOR 38", 693, 1366, 92, "teal", CREAM, align="center")}
{"".join(strip(f"w{k}", c, x, y, s, b, col, pad=(26, 4, 26, 20)) for k, (c, x, y, s, b, col) in enumerate((("W", 100, 292, 196, "red", CREAM), ("H", 268, 268, 204, "cream", INK), ("Y", 414, 296, 196, "ink", CREAM), ("?", 552, 262, 212, "mustard", INK))))}</div>
<div id="w" class="gp"><div id="crane" class="gp">{img("crane-i", "crane", -835, -790, 1125)}</div>
<div id="sk" class="tw" style="clip-path:inset(1800px 0 0 0)"><img src="assets/img/tb1.webp" alt="" /></div><div id="fin" class="tw" style="clip-path:inset(1800px 0 0 0)"><img src="assets/img/tb0.webp" alt="" /></div>
<i id="hot" style="position:absolute;left:56px;top:-540px;width:1806px;height:180px;background:{RED};mix-blend-mode:multiply"></i></div>
<div id="s3o" class="gp">{img("bank", "bank", 56, 424, 470)}
<svg class="ov" viewBox="0 0 1080 1920"><path id="loan" d="M112 1700V950q0-22 22-22H438q22 0 22 22V1700" fill="none" stroke="{INK}" stroke-width="7" stroke-dasharray="24 16"/></svg>
{img("stack3", "stack", 108, 1650, 372)}{note("n3", "not paid out:<br>no interest yet", 142, 948, 52)}
{img("coin3", "coin", 232, 700, 150)}{img("pinch", "h_pinch", -40, 560, 330)}
{strip("i3", "INTEREST ON THIS", 104, 1404, 62, "red", CREAM)}</div>
{strip("h3", "THE BANK PAYS", 104, 280, 112)}{strip("h3b", "IN STAGES", 548, 408, 112, "red", CREAM)}
<div id="gr" class="gp">{trees("tr", (-40, 930))}{cut("grs", -80, 0, 1260, 1100, rag(1260) + [(1260, 1100), (0, 1100)], "kraft")}<i id="haz" style="position:absolute;left:-60px;top:96px;width:1220px;height:54px;transform:rotate(-1.2deg);background:repeating-linear-gradient(120deg,{MUST} 0 46px,{INK} 46px 92px);box-shadow:5px 8px 0 rgba(22,16,10,.25)"></i></div>
<div id="s5o" class="gp"><svg class="ov" viewBox="0 0 1080 1920"><path id="slot" d="M34 794H1046V966H34Z" fill="none" stroke="{RED}" stroke-width="11" stroke-dasharray="34 20"/></svg>
{strip("u5", "YOUR UNIT", 112, 676, 88, "red", CREAM)}{strip("h5", "FLOOR 38: NOT BUILT YET", 100, 284, 90, "teal", CREAM)}
<div class="gp" style="left:100px;top:560px;width:460px;height:392px;overflow:hidden"><div id="peek" class="gp" style="left:0;top:0;width:460px;height:800px">{img("pk-g", "dress", 20, 232, 420)}{img("pk-b", "b3", 116, 60, 232)}<i id="pk-lit" class="lit" style="left:153px;top:95px;width:152px;height:152px;background:{RED}"></i></div></div>
{img("pk-l", "h_R", 122, 868, 96)}{img("pk-r", "h_L", 436, 868, 96)}
<div id="bill" class="gp" style="left:524px;top:596px;width:400px;height:520px">{cut("bill-p", 0, 0, 400, 520, rag(400, 24, 9) + [(400, 506), (388, 518), (12, 512), (0, 500)], "cream")}<b class="tx" style="left:34px;top:34px;font:96px/1 SpecialElite">BILL</b><b class="tx" style="left:36px;top:142px;font:42px/1 SpecialElite">Floor 3</b>{"".join(f'<i class="ln" style="left:36px;top:{212 + n * 40}px;width:{w}px"></i>' for n, w in enumerate((310, 270, 320, 210)))}
<div id="stamp" class="tx" style="left:28px;top:356px;width:330px;text-align:center;font:84px/1 Anton;color:{RED};border:11px solid {RED};padding:8px 0 16px">1ST BILL</div></div></div></div>'''

# scene 6: the tower rises while both receipts print. Lengths are drawn to scale from the two totals.
A3, A38, PX = 23100, 14000, 24 / 1000
L3, L38 = round(A3 * PX), round(A38 * PX)
def receipt(i, x, top, L, extra=0):
    lines = "".join(f'<i class="ln" style="left:{18 + (n % 3) * 6}px;top:{16 + n * 30}px;width:{(128, 104, 146, 92)[n % 4]}px"></i>' for n in range(L // 30))
    ext = f'<i style="position:absolute;left:0;bottom:0;width:190px;height:{extra}px;background:{MUST};opacity:.75;mix-blend-mode:multiply"></i>' if extra else ""
    zig = "polygon(0 0,190px 0," + ",".join(f"{190 - n * 19}px {L - (0 if n % 2 else 12)}px" for n in range(11)) + ")"
    return f'<div class="gp" style="left:{x}px;top:{top}px;width:206px;height:{L + 24}px;overflow:hidden"><div id="{i}" class="gp" style="left:0;top:0;width:190px;height:{L}px"><i style="position:absolute;inset:0;transform:translate(8px,8px);clip-path:{zig};background:rgba(22,16,10,.3)"></i><div style="position:absolute;inset:0;clip-path:{zig};background-image:url(assets/img/p_cream.webp)">{lines}{ext}</div></div></div>'
head = lambda i, n, x, y, w, c: f'<div id="{i}" class="gp" style="left:{x}px;top:{y}px;width:{w}px;height:{w}px">{img(i + "-i", "b" + n, 0, 0, w)}<i id="{i}-lit" class="lit" style="left:{w*.16:.0f}px;top:{w*.153:.0f}px;width:{w*.656:.0f}px;height:{w*.656:.0f}px;background:{c}"></i></div>'
s6 = f'''<div id="s6" class="sc"><img class="bg" src="assets/img/p_sky.webp" alt="" />
{cut("shL", -60, -60, 600, 2060, [(0, 0), (560, 0)] + [(560 + rnd.uniform(-13, 13), y) for y in range(50, 2060, 48)] + [(560, 2060), (0, 2060)], "red")}{cut("shR", 520, -60, 640, 2060, [(640, 0), (30, 0)] + [(30 + rnd.uniform(-13, 13), y) for y in range(50, 2060, 48)] + [(30, 2060), (640, 2060)], "teal")}
<div id="tws" class="gp" style="left:405px;top:620px;width:222px;height:880px"><div id="crane6" class="gp" style="left:94px;top:880px">{img("crane6-i", "crane", -128, -122, 172)}</div>
<img id="sk6" class="i" src="assets/img/ts1.webp" alt="" style="left:0;top:0;width:222px;height:880px" /><img id="fin6" class="i" src="assets/img/ts0.webp" alt="" style="left:0;top:0;width:222px;height:880px" />
<i id="b6a" class="fl" style="top:814px;background:{RED}"></i><i id="b6b" class="fl" style="top:44px;background:{TEAL}"></i></div>
{svg("lead", ink("ld3", "M404 1445C372 1432 356 1408 344 1376", CREAM, 9) + ink("ld38", "M628 675C660 660 676 630 688 588", CREAM, 9))}
{img("st6a", "stack", 60, 1620, 290)}{img("st6b", "stack", 700, 1620, 290)}
{receipt("r3", 168, 566, L3, L3 - L38)}{receipt("r38", 690, 566, L38)}
<i class="pr" style="left:140px;top:548px"></i><i class="pr" style="left:662px;top:548px"></i>
{head("hd3", "3", 170, 270, 176, RED)}{head("hd38", "38", 692, 270, 176, TEAL)}
{strip("n3t", "RM23,100", 258, 446, 86, align="center", pad=(20, 6, 20, 12))}{strip("n38t", "RM14,000", 780, 446, 86, align="center", pad=(20, 6, 20, 12))}
{cut("gr6", -80, 1500, 1260, 520, rag(1260) + [(1260, 520), (0, 520)], "kraft")}
{svg("mk6", ink("ring6", f"M150 {566 + L38 + 16}C240 {566 + L38 - 34} 392 {566 + L38 - 18} 396 {566 + L38 + 96}S330 {566 + L3 + 26} 236 {566 + L3 + 22}S120 {566 + L38 + 190} 140 {566 + L38 + 70}S250 {566 + L38 - 44} 330 {566 + L38 - 8}", INK, 13))}
{strip("d6", "RM9,100 MORE", 404, 990, 80, "mustard", pad=(24, 8, 24, 16))}
<div id="tag6" class="gp" style="left:640px;top:586px;width:300px;height:250px">{cut("tag6-p", 0, 0, 300, 250, [(60, 0), (240, 0), (300, 58), (300, 250), (0, 250), (0, 58)], "mustard")}<b class="tx" style="left:0;width:300px;text-align:center;top:62px;font:84px/1 Anton">PRICE</b><b class="tx" style="left:0;width:300px;text-align:center;top:162px;font:58px/1 CaveatBrush;color:#a3280d">often higher</b><i style="position:absolute;left:136px;top:18px;width:28px;height:28px;border-radius:50%;background:{INK}"></i></div>
</div>'''

# scene 7: compare both, comment FLOOR ------------------------------------------------------------------
s7 = f'''<div id="s7" class="sc">{cut("sh7", -80, -60, 1260, 2100, rag(1260) + [(1260, 2100), (0, 2100)], "forest")}
{strip("h7", "COMPARE BOTH", 108, 288, 126, "mustard")}{head("hd7a", "3", 128, 452, 256, RED)}{head("hd7b", "38", 520, 452, 256, TEAL)}
{strip("vs7", "VS", 452, 534, 84, "red", CREAM, align="center", pad=(16, 4, 16, 12))}
{strip("c7a", "COMMENT", 112, 742, 124, "red", CREAM)}{strip("c7b", "“FLOOR”", 112, 894, 214, "cream", pad=(30, 8, 30, 24))}{note("c7n", "for the free calculator", 134, 1164, 70, "#f2d58c")}
<div id="hand7" class="gp" style="left:560px;top:1262px;width:470px;height:1300px">{img("hand7-i", "h_point", 0, 0, 430)}{cut("cuff7", 50, 780, 310, 520, [(6, 14), (120, 0), (298, 20), (310, 520), (0, 520)], "red")}</div></div>'''

doors = '<div id="doors" class="sc"><img id="dl" class="i" src="assets/img/door.webp" alt="" style="left:-20px;top:-20px;width:560px" /><img id="dr" class="i" src="assets/img/door.webp" alt="" style="left:540px;top:-20px;width:560px" /></div>'
grain = "".join(f'<img id="gn{k}" class="gn" src="assets/img/grain{k}.webp" alt="" />' for k in range(3))
(R / "compositions/film.html").write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: {RED}; }}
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
  </style>
  <div id="root" data-composition-id="film" data-width="1080" data-height="1920">
{s1}
{s2}
{s3}
{s6}
{s7}
{doors}
{grain}
  </div>
  <script>
    (() => {{
    const L3 = {L3}, L38 = {L38}, A3 = {A3}, A38 = {A38}, FILM = {FILM};
{(R / "tools/motion.js").read_text()}
    window.__timelines = window.__timelines || {{}}; window.__timelines["film"] = tl;
    }})();
  </script>
</template>
''')

# captions -----------------------------------------------------------------------------------------------
BREAKS = {"vo01": [5], "vo02": [4, 3, 3, 3, 2], "vo03": [4, 3, 3, 5], "vo04": [6], "vo05": [4, 5, 4], "vo06": [4, 2, 2, 2], "vo07": [3, 4, 3], "vo08": [1]}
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
    <div id="ill" class="clip" data-start="2.2" data-duration="22" data-track-index="1">Illustration: RM500K condo, 90%<br>loan, 3.8%, 40 floors, 36 months</div>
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
    <title>Your Floor Changes Your Interest</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: {RED}; }}
      #root {{ position: relative; width: 100%; height: 100%; background: {RED}; }}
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
