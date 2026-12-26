#!/usr/bin/env python3
"""Draws every cut-out as SVG (the drawing helpers come from "Meet your neighbours"). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(76)
INK, CREAM, RED, MUST, TEAL, BLUE, BRONZE, LEAF = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#3f9c93", "#2f74c0", "#a9713f", "#5c8f4a"
SK, HAIR, FUR, FURD = "#e6b78f", "#211c1d", "#c98544", "#8e5426"
DEF = """<defs><linearGradient id="v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
<radialGradient id="o" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>"""
def save(n, w, h, body, vb=None): (O / f"{n}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb or f"0 0 {w} {h}"}">{DEF}{body}</svg>')
def P(d, c, sh="v", ex=""): return f'<path d="{d}" fill="{c}" {ex}/>' + (f'<path d="{d}" fill="url(#{sh})"/>' if sh else "")
S = lambda d, c, w, ex="": f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {ex}/>'
limb = lambda d, c, w: S(d, c, w) + (S(d, "#000", w * .3, f'opacity=".16" transform="translate({w * .24:.0f} {w * .2:.0f})"') if w > 40 else "")
C = lambda x, y, q, c, sh=None: f'<circle cx="{x}" cy="{y}" r="{q}" fill="{c}"/>' + (f'<circle cx="{x}" cy="{y}" r="{q}" fill="url(#{sh})"/>' if sh else "")
E = lambda x, y, a, b, c, sh=None, ex="": f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{c}" {ex}/>' + (f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="url(#{sh})" {ex}/>' if sh else "")
hand = lambda x, y, sk=SK: E(x, y, 34, 31, sk) + E(x, y, 34, 31, "url(#o)", None, 'opacity=".6"')

# the lead: black bob, striped tee, coral dungarees --------------------------------------------------------------
def eyes(cx, cy, mood):
    if mood == "joy": return "".join(S(f"M{cx + k * 44 - 17} {cy + 6}q17 -24 34 0", INK, 9) for k in (-1, 1))
    e = "".join(E(cx + k * 44, cy, 11, 14, INK) + C(cx + k * 44 - 3, cy - 5, 4, "#fff") for k in (-1, 1))
    if mood == "sulk": e += S(f"M{cx - 72} {cy - 34}L{cx - 24} {cy - 18}M{cx + 72} {cy - 34}L{cx + 24} {cy - 18}", HAIR, 11)
    if mood == "worry": e += S(f"M{cx - 68} {cy - 22}L{cx - 28} {cy - 38}M{cx + 68} {cy - 22}L{cx + 28} {cy - 38}", HAIR, 10)
    return e
def mouth(cx, cy, mood):
    if mood == "sulk": return S(f"M{cx - 26} {cy + 14}q26 -26 52 0", "#7a2415", 10)
    if mood == "worry": return S(f"M{cx - 28} {cy + 6}q10 -14 20 0t20 0t18 0", "#7a2415", 9)
    if mood == "blow": return ""
    if mood == "chew": return E(cx + 4, cy + 2, 17, 13, "#7a2415")
    return f'<path d="M{cx - 34} {cy - 4}C{cx - 22} {cy + 36} {cx + 22} {cy + 36} {cx + 34} {cy - 4}Z" fill="#7a2415"/><path d="M{cx - 28} {cy - 2}H{cx + 28}L{cx + 20} {cy + 8}H{cx - 20}Z" fill="#fff"/>'
def face(cx, mood, y=192, sk=SK): return eyes(cx, y, mood) + S(f"M{cx - 5} {y + 16}q8 12 16 0", "#000", 6, 'opacity=".35"') + E(cx - 68, y + 36, 21, 13, RED, None, 'opacity=".38"') + E(cx + 68, y + 36, 21, 13, RED, None, 'opacity=".38"') + mouth(cx, y + 56, mood)
skull = lambda cx, sk: P(f"M{cx - 108} 182C{cx - 108} 104 {cx - 60} 72 {cx} 72C{cx + 60} 72 {cx + 108} 104 {cx + 108} 182C{cx + 108} 262 {cx + 58} 312 {cx} 312C{cx - 58} 312 {cx - 108} 262 {cx - 108} 182Z", sk, "o")
def bob(cx, mood):   # hair behind, face, fringe
    return (P(f"M{cx} 28C{cx - 100} 24 {cx - 152} 96 {cx - 146} 190C{cx - 144} 250 {cx - 152} 292 {cx - 164} 322C{cx - 120} 336 {cx - 84} 330 {cx - 70} 318H{cx + 70}C{cx + 84} 330 {cx + 120} 336 {cx + 164} 322C{cx + 152} 292 {cx + 144} 250 {cx + 146} 190C{cx + 152} 96 {cx + 100} 24 {cx} 28Z", HAIR, None) + skull(cx, SK) + face(cx, mood)
            + P(f"M{cx - 118} 196C{cx - 128} 96 {cx - 70} 44 {cx} 44C{cx + 70} 44 {cx + 128} 96 {cx + 118} 196C{cx + 104} 168 {cx + 98} 150 {cx + 92} 138C{cx + 40} 152 {cx - 40} 152 {cx - 92} 138C{cx - 98} 150 {cx - 104} 168 {cx - 118} 196Z", HAIR, None) + S(f"M{cx - 60} 74C{cx - 20} 58 {cx + 30} 60 {cx + 62} 78", "#5a4e52", 10, 'opacity=".7"'))
neck = lambda cx, sk=SK: P(f"M{cx - 36} 290H{cx + 36}V356C{cx + 18} 380 {cx - 18} 380 {cx - 36} 356Z", sk)
def tee(cx, bot, waist=0):
    d = f"M{cx - 106} 358C{cx - 70} 336 {cx + 70} 336 {cx + 106} 358C{cx + 140} 372 {cx + 150} 402 {cx + 152} 440L{cx + 154} {bot}H{cx - 154}L{cx - 152} 440C{cx - 150} 402 {cx - 140} 372 {cx - 106} 358Z"; i = f"t{cx}{bot}"
    s = "".join(f'<rect x="{cx - 170}" y="{y}" width="340" height="17" fill="{BLUE}"/>' for y in range(372, bot, 44))
    return f'<clipPath id="{i}"><path d="{d}"/></clipPath><path d="{d}" fill="{CREAM}"/><g clip-path="url(#{i})">{s}</g><path d="{d}" fill="url(#v)" opacity=".8"/>'
bib = lambda cx, bot: P(f"M{cx - 88} 470H{cx + 88}L{cx + 104} 590L{cx + 152} 600L{cx + 158} {bot}H{cx - 158}L{cx - 152} 600L{cx - 104} 590Z", RED) + S(f"M{cx - 78} 480L{cx - 96} 356M{cx + 78} 480L{cx + 96} 356", "#c23f1d", 26) + C(cx - 74, 486, 13, MUST) + C(cx + 74, 486, 13, MUST) + P(f"M{cx - 48} 520H{cx + 48}V586C{cx + 30} 604 {cx - 30} 604 {cx - 48} 586Z", "#c23f1d", None)
def legs(cx): return P(f"M{cx - 158} 700H{cx + 158}L{cx + 142} 930H{cx + 22}L{cx} 790L{cx - 22} 930H{cx - 142}Z", RED) + P(f"M{cx - 132} 940C{cx - 132} 916 {cx - 32} 916 {cx - 30} 944L{cx - 26} 1010H{cx - 158}C{cx - 158} 976 {cx - 146} 952 {cx - 132} 940Z", CREAM) + P(f"M{cx + 30} 944C{cx + 32} 916 {cx + 132} 916 {cx + 132} 940C{cx + 146} 952 {cx + 158} 976 {cx + 158} 1010H{cx + 26}Z", CREAM) + S(f"M{cx - 152} 992H{cx - 32}M{cx + 32} 992H{cx + 152}", TEAL, 13) + S(f"M{cx - 140} 918H{cx - 24}M{cx + 24} 918H{cx + 140}", "#c23f1d", 26)
def sleeve(x0, y0, x1, y1, x2, y2):   # upper arm in the striped tee, forearm bare
    s = f"M{x0} {y0}Q{x1} {y1} {(x1 + x2) / 2:.0f} {(y1 + y2) / 2:.0f}"; n = ""
    for k in (.3, .62, .92): 
        x = (1 - k) ** 2 * x0 + 2 * k * (1 - k) * x1 + k * k * (x1 + x2) / 2; y = (1 - k) ** 2 * y0 + 2 * k * (1 - k) * y1 + k * k * (y1 + y2) / 2
        dx = 2 * (1 - k) * (x1 - x0) + 2 * k * ((x1 + x2) / 2 - x1); dy = 2 * (1 - k) * (y1 - y0) + 2 * k * ((y1 + y2) / 2 - y1); q = math.hypot(dx, dy) or 1; a, b = -dy / q * 34, dx / q * 34
        n += S(f"M{x - a:.0f} {y - b:.0f}L{x + a:.0f} {y + b:.0f}", BLUE, 13, 'stroke-linecap="butt"')
    return limb(f"M{(x1 + x2) / 2:.0f} {(y1 + y2) / 2:.0f}L{x2} {y2}", SK, 46) + limb(s, CREAM, 78) + n + hand(x2, y2)
def band(q, w=78):   # a whole sleeve along a cubic, striped across
    f = lambda k: [(1 - k) ** 3 * q[0][i] + 3 * k * (1 - k) ** 2 * q[1][i] + 3 * k * k * (1 - k) * q[2][i] + k ** 3 * q[3][i] for i in (0, 1)]; n = ""
    for k in (.12, .27, .42, .57, .72, .87):
        (x, y), (u, v) = f(k), f(k + .01); d = math.hypot(u - x, v - y); a, b = -(v - y) / d * (w / 2 - 4), (u - x) / d * (w / 2 - 4); n += S(f"M{x - a:.0f} {y - b:.0f}L{x + a:.0f} {y + b:.0f}", BLUE, 13, 'stroke-linecap="butt"')
    return limb("M%d %dC%d %d %d %d %d %d" % sum(q, ()), CREAM, w) + n
x = 350
def pants(cx, c, d, shoe=INK): return P(f"M{cx - 150} 700H{cx + 150}L{cx + 134} 940H{cx + 20}L{cx} 800L{cx - 20} 940H{cx - 134}Z", c) + "".join(P(f"M{a - 58} 946C{a - 56} 922 {a + 50} 922 {a + 52} 946L{a + 60} 1010H{a - 72}C{a - 72} 980 {a - 66} 960 {a - 58} 946Z", shoe) for a in (cx - 82, cx + 86)) + S(f"M{cx} 806V730", d, 8)
def shirt(cx, bot, c): return P(f"M{cx - 106} 358C{cx - 70} 334 {cx + 70} 334 {cx + 106} 358C{cx + 146} 372 {cx + 158} 402 {cx + 160} 440L{cx + 164} {bot}H{cx - 164}L{cx - 160} 440C{cx - 158} 402 {cx - 146} 372 {cx - 106} 358Z", c)
def puffs(cx, cy, q=1.): return "".join(C(cx + a * q, cy + b * q, k * q, "#ffffff", "o") for a, b, k in ((-20, 10, 26), (18, 14, 27), (0, -16, 29), (-28, -14, 19), (26, -12, 20)))
plug = lambda cx: puffs(cx - 134, 214, .95) + puffs(cx + 134, 214, .95)
def arms2(cx, c, l, r, sk=SK, w=80):   # two arms out of a plain shirt: (elbow x, y, hand x, y)
    out = ""
    for s, (a, b, u, v) in ((-1, l), (1, r)): out += limb(f"M{(a + u) / 2:.0f} {(b + v) / 2:.0f}L{u} {v}", sk, 48) + limb(f"M{cx + s * 116} 420Q{a} {b} {(a + u) / 2:.0f} {(b + v) / 2:.0f}", c, w) + hand(u, v, sk)
    return out


# the traveller: curls, a sleep mask, moon pyjamas, bunny slippers ------------------------------------------------------
SKN, PJ, PJD, PINK, PINKD = "#c98d5e", "#7fb0dc", "#5a8dbd", "#f4b3bd", "#d97f91"
def bunny(a, b, q=1., rot=0, ear=0):   # one slipper; (a, b) is the middle of the sole
    e = lambda s, k: f'<g transform="rotate({k} {s * 30} -84)">' + E(s * 30, -150, 23, 74, PINK, "o") + E(s * 30, -146, 10, 52, PINKD) + "</g>"
    return (f'<g transform="translate({a} {b}) rotate({rot}) scale({q})">' + e(-1, -12 - ear) + e(1, 14 + ear) + P("M-104 0C-116 -62 -66 -112 0 -112C66 -112 116 -62 104 0Z", PINK, "o") + P("M-108 -14H108V6C108 14 100 18 92 18H-92C-100 18 -108 14 -108 6Z", CREAM)
            + E(-34, -62, 11, 15, INK) + C(-38, -68, 4, "#fff") + E(34, -62, 11, 15, INK) + C(30, -68, 4, "#fff") + P("M-12 -44H12L0 -30Z", RED, None) + S("M0 -30q-14 16 -26 4M0 -30q14 16 26 4", INK, 5) + E(-66, -42, 16, 10, RED, None, 'opacity=".35"') + E(66, -42, 16, 10, RED, None, 'opacity=".35"') + "</g>")
moons = lambda pts, q=1: "".join(f'<path transform="translate({a} {b}) rotate({(a * 7 + b) % 50 - 25}) scale({q})" d="M10 -18A19 19 0 1 0 10 18A15 15 0 1 1 10 -18Z" fill="{CREAM}"/>' for a, b in pts)
def pleg(cx, hip, foot, rot=0, ear=0): return P(f"M{hip - 74} 690H{hip + 74}L{cx + 62} {foot - 84}H{cx - 62}Z", PJ) + moons([(hip - 18, 760), ((hip + cx) // 2 + 22, 830 - (1010 - foot) // 3)], .8) + S(f"M{cx - 60} {foot - 90}H{cx + 60}", CREAM, 16) + bunny(cx, foot - 8, .92, rot, ear)
def ptop(cx, bot): return shirt(cx, bot, PJ) + moons([(cx - 104, 440), (cx - 60, 540), (cx + 74, 470), (cx + 112, 580), (cx - 110, 640), (cx + 60, 660)]) + P(f"M{cx - 62} 342L{cx} 430L{cx + 62} 342L{cx + 44} 326H{cx - 44}Z", CREAM) + P(f"M{cx - 36} 334L{cx} 388L{cx + 36} 334Z", SKN) + S(f"M{cx} 432V{bot - 6}", CREAM, 9) + "".join(C(cx, y, 10, MUST) for y in range(480, bot - 20, 78)) + S(f"M{cx - 160} {bot - 8}H{cx + 160}", CREAM, 12)
curls = lambda cx: "".join(C(cx + 122 * math.cos(a), 150 + 118 * math.sin(a), 52, HAIR) for a in [math.pi * (.94 + k * .134) for k in range(9)])
fringe = lambda cx: "".join(C(cx + a, b, q, HAIR) for a, b, q in ((-84, 96, 40), (-40, 66, 44), (10, 58, 44), (58, 74, 42), (92, 104, 34))) + S(f"M{cx + 20} 20C{cx + 30} -24 {cx + 70} -30 {cx + 84} -2", HAIR, 18)
def mask(cx, y, down=False):   # the sleep mask, on the forehead or over the eyes
    return S(f"M{cx - 124} {y - 6}H{cx + 124}", INK, 16) + P(f"M{cx - 96} {y - 34}C{cx - 40} {y - 50} {cx + 40} {y - 50} {cx + 96} {y - 34}C{cx + 112} {y + 20} {cx + 60} {y + 44} {cx + 26} {y + 34}C{cx + 10} {y + 22} {cx - 10} {y + 22} {cx - 26} {y + 34}C{cx - 60} {y + 44} {cx - 112} {y + 20} {cx - 96} {y - 34}Z", RED) + "".join(S(f"M{cx + k * 50 - 24} {y - 4}q24 22 48 0M{cx + k * 50 - 14} {y + 8}l-6 12M{cx + k * 50} {y + 12}v13M{cx + k * 50 + 14} {y + 8}l6 12", CREAM, 7) for k in (-1, 1))
def down(cx, y=206): return "".join(E(cx + k * 44, y, 25, 22, "#fff") + C(cx + k * 44, y + 12, 11, INK) + S(f"M{cx + k * 44 - 27} {y - 6}q27 -22 54 0", INK, 7) for k in (-1, 1))
def yo(cx, mood, m="up"):
    f = face(cx, mood, 204, SKN)
    if mood == "look": f = down(cx) + S(f"M{cx - 5} 224q8 12 16 0", "#000", 6, 'opacity=".35"') + S(f"M{cx - 24} 274q24 -18 48 0", "#5e1c10", 9)
    if m == "over": f = S(f"M{cx - 5} 232q8 12 16 0", "#000", 6, 'opacity=".35"') + E(cx, 272, 17, 20, "#5e1c10") + E(cx, 282, 11, 8, RED)
    return curls(cx) + skull(cx, SKN) + f + fringe(cx) + (mask(cx, 196, True) if m == "over" else mask(cx, 108))
arm = lambda d, u, v: limb(d, PJ, 80) + hand(u, v, SKN)
cuff = lambda a, b, c, d: S(f"M{a} {b}L{c} {d}", CREAM, 16)
x = 380
trail = limb(f"M262 430C176 500 150 580 168 664", PJ, 80) + cuff(132, 650, 206, 660) + hand(168, 700, SKN)
wave = lambda q=0: limb(f"M498 430C590 460 640 400 {640 + q} 320", PJ, 80) + cuff(602 + q, 316, 680 + q, 324) + hand(642 + q, 280, SKN)
swing = limb("M498 430C590 480 620 560 590 650", PJ, 80) + cuff(554, 640, 628, 656) + hand(586, 690, SKN)
neckk = lambda cx: neck(cx, SKN)
save("yo_a", 800, 1100, pleg(x + 88, x + 74, 930, 14, 8) + pleg(x - 92, x - 74, 1024, 0, 0) + trail + neckk(x) + ptop(x, 730) + yo(x, "smile") + swing, "0 -50 800 1100")
save("yo_b", 800, 1100, pleg(x - 88, x - 74, 930, -14, 8) + pleg(x + 92, x + 74, 1024, 0, 0) + trail + neckk(x) + ptop(x, 730) + yo(x, "smile") + swing, "0 -50 800 1100")
stand = pleg(x - 88, x - 74, 1024, -4) + pleg(x + 88, x + 74, 1024, 4)
peace = S("M632 262L606 176M648 262L676 178", SKN, 25)
save("yo_hi", 800, 1100, stand + trail + neckk(x) + ptop(x, 730) + yo(x, "joy") + peace + wave(), "0 -50 800 1100")
save("yo_look", 800, 1100, stand + trail + neckk(x) + ptop(x, 730) + yo(x, "look") + limb("M498 430C600 470 640 360 560 250", PJ, 80) + hand(520, 212, SKN), "0 -50 800 1100")
save("yo_time", 800, 1100, pleg(x + 88, x + 74, 930, 14, 8) + pleg(x - 92, x - 74, 1024, 0, 0) + neckk(x) + ptop(x, 730) + yo(x, "joy") + limb("M262 430C150 470 130 560 190 620", PJ, 80) + hand(204, 640, SKN) + wave(), "0 -50 800 1100")
save("yo_time2", 800, 1100, pleg(x - 88, x - 74, 930, -14, 8) + pleg(x + 92, x + 74, 1024, 0, 0) + neckk(x) + ptop(x, 730) + yo(x, "joy") + limb("M262 430C150 470 130 560 190 620", PJ, 80) + hand(204, 640, SKN) + wave(), "0 -50 800 1100")
save("yo_nap", 640, 570, '<g transform="translate(-60 20) rotate(-9 380 300)">' + neckk(x) + ptop(x, 560) + yo(x, "smile", "over") + "</g>", "0 -50 640 570")
ride = "".join(limb(f"M{x + k * 60} 700C{x + k * 200} 660 {x + k * 250} 720 {x + k * 236} 800", PJ, 104) + bunny(x + k * 246, 850, .92, k * -16, 10) for k in (-1, 1))
save("yo_ride", 800, 960, ride + neckk(x) + ptop(x, 740) + yo(x, "joy") + limb("M262 430C160 450 120 380 130 300", PJ, 80) + hand(130, 264, SKN) + wave(), "0 -50 800 960")

# the suitcase, which has a face -------------------------------------------------------------------------------------------
def case(ex="", mood="smile", wings=False, sz="0 0 560 720"):
    h = S("M200 210V60H360V210", "#8e8a84", 22) + S("M196 60H364", INK, 34)
    w = "".join(f'<g transform="translate({280 + k * 190} 400) scale({k * 1.9} 1.9)">' + "".join(P(f"M0 {a}C{b} {a - 90} {b + 90} {a - 70} {b + 60} {a + 30}C{b} {a + 60} 40 {a + 60} 0 {a + 50}Z", c) for a, b, c in ((40, 60, "#e6e0d0"), (0, 100, CREAM), (-50, 140, "#ffffff"))) + "</g>" for k in (-1, 1)) if wings else ""
    b = "".join(C(280 + k * 150, 676, 32, INK) + C(280 + k * 150, 676, 13, "#8e8a84") for k in (-1, 1)) + P("M96 200H464C490 200 504 214 504 240V620C504 646 490 660 464 660H96C70 660 56 646 56 620V240C56 214 70 200 96 200Z", MUST) + "".join(S(f"M{q} 216V644", "#c98a1c", 9) for q in (120, 440)) + P("M56 236C56 214 70 200 96 200H140L56 280ZM504 236C504 214 490 200 464 200H420L504 280ZM56 624C56 646 70 660 96 660H140L56 580ZM504 624C504 646 490 660 464 660H420L504 580Z", "#8a5a34", None)
    st = f'<g transform="rotate(-12 180 580)">' + E(180, 584, 50, 32, TEAL) + f'<text x="180" y="598" font-family="Anton" font-size="38" text-anchor="middle" fill="{CREAM}">KUL</text></g><g transform="rotate(10 380 590)"><rect x="326" y="562" width="108" height="52" fill="{RED}"/><text x="380" y="604" font-family="Anton" font-size="42" text-anchor="middle" fill="{CREAM}">TOKYO</text></g>'
    return w + h + b + eyes(280, 370, mood) + E(200, 420, 20, 12, RED, None, 'opacity=".5"') + E(360, 420, 20, 12, RED, None, 'opacity=".5"') + mouth(280, 440, mood) + st + ex
save("case", 560, 720, case())
save("case_w", 960, 720, case(mood="smile", wings=True), "-200 0 960 720")
save("case_bye", 760, 720, limb("M56 420C-10 420 -30 360 -26 300", "#8a5a34", 30) + C(-26, 286, 26, CREAM) + limb("M504 420C570 420 590 360 586 300", "#8a5a34", 30) + C(586, 286, 26, CREAM) + case(mood="joy"), "-100 0 760 720")

# Tokyo, politely looking down ----------------------------------------------------------------------------------------------
sk1, sk2 = "#f3d7b6", "#ecc49a"; X = 300
def gaze(cx, sk, m): return down(cx, 200) + S(f"M{cx - 5} 218q8 12 16 0", "#000", 6, 'opacity=".35"') + (E(cx, 268, 14, 17, "#5e1c10") if m == "o" else S(f"M{cx - 24} 262q24 18 48 0", "#5e1c10", 9))
topk = lambda cx, c=HAIR: P(f"M{cx - 120} 200C{cx - 132} 74 {cx - 70} 36 {cx} 36C{cx + 70} 36 {cx + 132} 74 {cx + 120} 200C{cx + 104} 150 {cx + 80} 122 {cx} 118C{cx - 80} 122 {cx - 104} 150 {cx - 120} 200Z", c, None)
save("lo_suit", 620, 1040, pants(X, "#2b3040", "#1b1f2b") + arms2(X, "#39405a", (150, 540, 158, 690), (470, 540, 470, 660), sk2) + P("M400 676H560V800H400Z", "#6b4a33") + S("M446 676V652H514V676", "#6b4a33", 14) + neck(X, sk2) + shirt(X, 760, "#39405a") + P(f"M{X - 56} 340L{X} 470L{X + 56} 340Z", CREAM) + P(f"M{X - 16} 372H{X + 16}L{X + 24} 456L{X} 486L{X - 24} 456Z", RED) + skull(X, sk2) + gaze(X, sk2, "o") + topk(X))
gy = "#d5d2cb"; paras = P("M300 -190C120 -190 20 -80 10 20C70 -10 110 -10 150 20C200 -10 250 -10 300 20C350 -10 400 -10 450 20C490 -10 530 -10 590 20C580 -80 480 -190 300 -190Z", TEAL) + S("M300 -190V20M300 -190C220 -140 170 -80 150 20M300 -190C380 -140 430 -80 450 20", CREAM, 7)
save("lo_gran", 620, 1240, '<g transform="translate(150 0)">' + S("M300 20V620", "#6b4a33", 14) + paras + "</g>" + P(f"M{X - 130} 700H{X + 130}L{X + 150} 930H{X - 150}Z", "#6d4a80") + "".join(P(f"M{X + k * 60 - 50} 1010C{X + k * 60 - 46} 946 {X + k * 60 + 46} 946 {X + k * 60 + 50} 1010Z", CREAM) + S(f"M{X + k * 60 - 50} 1004h100", RED, 14) for k in (-1, 1)) + neck(X, sk1) + shirt(X, 740, "#b88bb0") + P(f"M{X - 160} 480L{X} 640L{X + 160} 480V560L{X} 720L{X - 160} 560Z", "#6d4a80", None) + skull(X, sk1) + gaze(X, sk1, "smile") + "".join(f'<circle cx="{X + k * 46}" cy="204" r="36" fill="#fff" fill-opacity=".2" stroke="{INK}" stroke-width="8"/>' for k in (-1, 1)) + C(X, 24, 50, gy, "o") + topk(X, gy) + limb("M414 430C480 480 480 560 452 600", "#b88bb0", 78) + hand(452, 610, sk1) + limb("M186 430C120 510 130 600 220 610", "#b88bb0", 78) + hand(236, 612, sk1), "0 -200 620 1240")
save("lo_kid", 620, 860, "".join(P(f"M{X + k * 56 - 44} 740C{X + k * 56 - 40} 700 {X + k * 56 + 40} 700 {X + k * 56 + 44} 740L{X + k * 56 + 48} 810H{X + k * 56 - 48}Z", RED) + limb(f"M{X + k * 56} 640V720", sk1, 46) for k in (-1, 1)) + P(f"M{X - 176} 390C{X - 176} 350 {X + 176} 350 {X + 176} 390V560H{X - 176}Z", RED) + neck(X, sk1) + shirt(X, 660, CREAM) + S(f"M{X - 80} 350V560M{X + 80} 350V560", RED, 26) + P(f"M{X - 164} 640H{X + 164}L{X + 176} 700H{X - 176}Z", "#2b3a5c") + skull(X, sk1) + gaze(X, sk1, "o") + topk(X) + P(f"M{X - 140} 122C{X - 140} -6 {X + 140} -6 {X + 140} 122Z", MUST, "o") + P(f"M{X - 176} 116C{X - 100} 92 {X + 100} 92 {X + 176} 116C{X + 176} 140 {X + 100} 128 {X} 128C{X - 100} 128 {X - 176} 140 {X - 176} 116Z", "#d9961f") + limb("M414 430C520 470 520 560 440 600", CREAM, 74) + hand(430, 606, sk1) + S("M414 612L372 640", sk1, 18) + limb("M186 430C130 520 130 580 150 640", CREAM, 74) + hand(152, 650, sk1), "0 -20 620 860")
DG, DC = "#d8944a", "#fbf0dc"
save("shiba", 760, 620, S("M150 330C70 300 60 200 140 190C200 184 210 250 170 262", DG, 52) + S("M150 322C96 300 92 226 142 218", DC, 16) + "".join(limb(f"M{a} 420V560", DG, 62) + E(a + 8, 574, 42, 24, DC) for a in (210, 290, 460, 530)) + P("M140 330C150 260 300 262 420 280C540 280 590 330 580 410C560 480 480 470 380 470C260 480 150 470 140 330Z", DG) + P("M240 450C330 484 470 486 560 420C540 480 480 478 400 478C320 482 270 480 240 450Z", DC, None) + P("M438 236L420 120L510 176ZM650 240L676 130L584 176Z", DG) + P("M448 214L440 152L492 182ZM640 218L654 160L602 184Z", "#b56a3a", None) + E(546, 300, 126, 112, DG, "o") + P("M436 340C450 280 510 330 546 330C582 330 642 280 656 340C650 400 600 416 546 416C492 416 442 400 436 340Z", DC, None) + E(496, 262, 24, 12, DC) + E(596, 262, 24, 12, DC) + "".join(E(546 + k * 48, 294, 13, 17, INK) + C(546 + k * 48, 302, 5, "#fff") for k in (-1, 1)) + E(546, 344, 24, 17, INK) + S("M546 360V376M546 376q-20 18 -36 4M546 376q20 18 36 4", INK, 8) + P("M520 392C520 440 572 440 572 392Z", RED) + S("M446 428C500 458 600 456 646 420", RED, 26) + C(546, 452, 18, MUST))
def star(n, col, inner, txt, w=520, sz=120):
    q = 26; pts = [((w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.cos(k * math.pi / q)), (w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.sin(k * math.pi / q))) for k in range(2 * q)]
    save(n, w, w, P("M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in pts) + "Z", col, None) + f'<text x="{w / 2}" y="{w / 2 + sz * .37:.0f}" font-family="Anton" font-size="{sz}" text-anchor="middle" fill="{inner}">{txt}</text>')
star("st_bye", RED, CREAM, "BYE!", 520, 170); star("st_z", MUST, INK, "ZZZ", 520, 170); star("st_boing", TEAL, CREAM, "BOING", 520, 130)
# a stopwatch, a passport, a pair of proper shoes
tick = "".join(S(f"M{330 + 236 * math.sin(a):.0f} {400 - 236 * math.cos(a):.0f}L{330 + (206 if k % 3 else 186) * math.sin(a):.0f} {400 - (206 if k % 3 else 186) * math.cos(a):.0f}", INK, 8 if k % 3 else 16) for k, a in enumerate(i * math.pi / 6 for i in range(12)))
save("watch", 660, 720, P("M290 40H370V120H290Z", "#8e8a84") + P("M250 20H410V66H250Z", INK) + '<g transform="rotate(42 330 400)">' + P("M306 60H354V130H306Z", "#8e8a84") + "</g>" + C(330, 400, 300, MUST, "o") + C(330, 400, 252, CREAM) + tick)
save("pass", 460, 620, P("M40 30H400C416 30 424 38 424 54V566C424 582 416 590 400 590H40Z", "#8c2331") + S("M66 30V590", "#6d1723", 10) + C(236, 270, 96, "none") + f'<circle cx="236" cy="270" r="92" fill="none" stroke="{MUST}" stroke-width="12"/><path d="M144 270H328M236 178C180 230 180 310 236 362M236 178C292 230 292 310 236 362" fill="none" stroke="{MUST}" stroke-width="9"/><text x="236" y="130" font-family="Anton" font-size="66" text-anchor="middle" fill="{MUST}">PASSPORT</text><rect x="196" y="440" width="80" height="50" rx="8" fill="none" stroke="{MUST}" stroke-width="9"/>')
print(len(list(O.glob("*.svg"))), "drawn")
