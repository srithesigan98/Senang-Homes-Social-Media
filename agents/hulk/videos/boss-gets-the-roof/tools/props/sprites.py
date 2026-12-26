#!/usr/bin/env python3
"""Draws every cut-out as SVG: Boss the Chihuahua, a ginger cat, the human (drawing helpers from "Meet your neighbours"), a drink, papers. Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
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

# Boss: a Chihuahua. Two kilos, most of it ears ---------------------------------------------------------------------------
FA, FAD, CR, EARI, GOLD = "#d9a05c", "#a8703a", "#fbf0dc", "#e8ab98", "#efb136"
def g(body, dx=0, dy=0, rot=0, sx=1., sy=None): return f'<g transform="translate({dx} {dy}) rotate({rot}) scale({sx} {sx if sy is None else sy})">{body}</g>'
def ear(rot=0): return f'<g transform="rotate({rot} -92 -84)">' + P("M-34 -122C-66 -206 -150 -286 -226 -300C-246 -200 -214 -88 -140 -34Z", FA, "o") + P("M-64 -128C-96 -194 -152 -240 -204 -254C-212 -182 -188 -110 -136 -66Z", EARI, None) + "</g>"
def ears(m): q = {"up": 0, "half": -34, "down": -100, "back": -46, "perk": 8}[m]; return ear(q) + f'<g transform="scale(-1 1)">{ear(q)}</g>'
def eye(k, m):
    x = k * 74
    if m == "joy": return S(f"M{x - 34} 8q34 -44 68 0", INK, 15)
    if m == "tired": return C(x, -2, 41, FAD) + C(x, 0, 36, INK) + C(x - 10, 6, 9, "#fff") + P(f"M{x - 44} -6C{x - 40} -56 {x + 40} -56 {x + 44} -6Z", FA, None) + S(f"M{x - 42} -6H{x + 42}", FAD, 8)
    if m == "up": return C(x, -4, 44, FAD) + C(x, -4, 39, "#fff") + C(x + 5, -18, 29, INK) + C(x - 4, -28, 9, "#fff")
    if m == "side": return C(x, -4, 44, FAD) + C(x, -4, 39, "#fff") + C(x + 15, 2, 28, INK) + C(x + 7, -7, 9, "#fff")
    if m == "cam": return C(x, -4, 44, FAD) + C(x, -4, 39, "#fff") + C(x, 0, 24, INK) + C(x - 8, -8, 8, "#fff")
    return C(x, -4, 46, FAD) + C(x, -4, 41, INK) + C(x - 13, -18, 14, "#fff") + C(x + 13, 12, 7, "#fff")
def shades(col=RED): return S("M-150 -26L-120 -22M150 -26L120 -22", col, 14) + "".join(P(f"M{k * 74 - 60} -40C{k * 74 - 30} -50 {k * 74 + 30} -50 {k * 74 + 60} -40C{k * 74 + 64} 20 {k * 74 + 34} 48 {k * 74} 48C{k * 74 - 34} 48 {k * 74 - 64} 20 {k * 74 - 60} -40Z", col, None) + P(f"M{k * 74 - 46} -28C{k * 74 - 22} -36 {k * 74 + 22} -36 {k * 74 + 46} -28C{k * 74 + 50} 14 {k * 74 + 26} 34 {k * 74} 34C{k * 74 - 26} 34 {k * 74 - 50} 14 {k * 74 - 46} -28Z", "#20262b", None) + S(f"M{k * 74 - 26} 8L{k * 74 + 4} -24M{k * 74 - 8} 18L{k * 74 + 20} -12", "#8fd0dc", 9, 'opacity=".8"') for k in (-1, 1)) + S("M-18 -30q18 -14 36 0", col, 14)
def specs(): return "".join(f'<circle cx="{k * 74}" cy="-2" r="54" fill="#fff" fill-opacity=".22" stroke="{INK}" stroke-width="12"/>' for k in (-1, 1)) + S("M-22 -8q22 -18 44 0M-128 -10L-150 -26M128 -10L150 -26", INK, 11)
def hat(): return P("M-122 -92C-126 -232 126 -232 122 -92Z", MUST, "o") + P("M-24 -208C-26 -170 -26 -130 -24 -92H24C26 -130 26 -170 24 -208Z", "#d9961f", None) + P("M-160 -96C-100 -122 100 -122 160 -96C156 -66 100 -78 0 -78C-100 -78 -156 -66 -160 -96Z", "#d9961f", None)
def lick(m):
    n = E(0, 42, 26, 18, INK) + E(-7, 36, 8, 4, "#fff", None, 'opacity=".5"') + S("M0 58V74", INK, 8)
    if m == "joy": return n + P("M-44 74C-36 124 36 124 44 74C20 84 -20 84 -44 74Z", "#7a2415", None) + P("M-20 92C-20 140 24 140 22 92C8 86 -8 86 -20 92Z", "#ee8d8d", None)
    if m == "smirk": return n + S("M-34 74q18 16 34 2q22 20 56 -14", INK, 8)
    if m == "sad": return n + S("M-34 94q34 -30 68 0", INK, 8)
    if m == "o": return n + E(0, 92, 16, 18, "#7a2415")
    return n + S("M0 74q-20 20 -40 4M0 74q20 20 40 4", INK, 8)
def bhead(e="up", eyes="big", m="flat", acc="", front=""):
    f = P("M-152 -8C-158 -112 -94 -160 0 -160C94 -160 158 -112 152 -8C148 58 98 92 64 108C42 136 -42 136 -64 108C-98 92 -148 58 -152 -8Z", FA, "o") + P("M-13 -154C-18 -84 -24 -44 -56 16C-88 58 -66 114 0 126C66 114 88 58 56 16C24 -44 18 -84 13 -154Z", CR, None)
    return ears(e) + f + E(-70, -66, 17, 10, CR) + E(70, -66, 17, 10, CR) + (acc if eyes is None else eye(-1, eyes) + eye(1, eyes) + acc) + E(-112, 48, 20, 12, RED, None, 'opacity=".3"') + E(112, 48, 20, 12, RED, None, 'opacity=".3"') + lick(m) + front
collar = lambda y=134, w=64: S(f"M{-w} {y - 8}Q0 {y + 26} {w} {y - 8}", RED, 27) + C(0, y + 34, 27, GOLD, "o") + f'<text x="0" y="{y + 48}" font-family="Anton" font-size="38" text-anchor="middle" fill="{INK}">B</text>'
def sit(h, ex="", tail=True):   # seen from the front, feet at y = 484 under the head
    return (S("M96 430C196 440 240 350 196 292", FA, 34) if tail else "") + "".join(E(k * 104, 398, 62, 76, FA, "o") + E(k * 116, 466, 50, 21, CR) for k in (-1, 1)) + P("M-66 104C-108 200 -128 330 -112 430C-104 462 104 462 112 430C128 330 108 200 66 104Z", FA) + P("M-44 120C-66 220 -56 316 0 340C56 316 66 220 44 120Z", CR, None) + "".join(limb(f"M{k * 42} 280L{k * 37} 440", FA, 46) + E(k * 37, 462, 35, 22, CR) + S(f"M{k * 37 - 10} 462v14M{k * 37 + 10} 462v14", FAD, 5) for k in (-1, 1)) + collar() + ex + h
def boss(n, h, ex="", tail=True): save(n, 640, 840, g(sit(h, ex, tail), 320, 320))
boss("b_cool", bhead("up", None, "smirk", shades())); boss("b_sit", bhead("up", "big")); boss("b_up", bhead("perk", "up", "o")); boss("b_cam", bhead("half", "cam", "flat")); boss("b_side", bhead("up", "side", "flat"))
save("b_sad", 840, 840, g(sit(bhead("down", "big", "sad")), 420, 320)); boss("b_joy", bhead("up", "joy", "joy")); boss("b_hat", bhead("half", "tired", "flat", "", hat()))
tie = P("M-22 150H22L34 300L0 340L-34 300Z", TEAL) + S("M-28 210L30 186M-32 270L32 244", CR, 9)
boss("b_specs", bhead("up", "side", "flat", specs()), tie)
mag = lambda: "".join((f'<circle cx="74" cy="-6" r="104" fill="#dff1f2" stroke="{INK}" stroke-width="18"/>', C(74, -6, 82, FAD), C(74, -6, 74, "#fff"), C(74, 0, 50, INK), C(56, -20, 17, "#fff"), S("M150 72L236 170", "#8a5a34", 34), E(212, 150, 40, 34, CR), S("M196 138v24M212 134v28M228 138v24", FAD, 5)))
boss("b_mag", bhead("up", "side", "flat", ""), tie + limb("M66 220C150 260 220 230 218 160", FA, 40)); 
save("b_mag", 640, 840, g(sit(bhead("up", "side", "o", mag()), tie + limb("M66 220C150 270 226 250 222 176", FA, 40)), 320, 320))
def side(h, legs_, tail="M212 410C130 390 84 300 140 236", hy=300, hx=620, q=.86):   # walking to the right, face to us
    return S(tail, FA, 32) + "".join(limb(f"M{a} {b}Q{c} {d} {e} {f}", FA if i > 1 else "#c08a4a", 36) + E(e + 12, f + 4, 32, 17, CR if i > 1 else "#e5d6bb") for i, (a, b, c, d, e, f) in enumerate(legs_)) + P("M196 420C196 344 300 346 420 352C520 340 620 330 632 420C632 508 570 530 510 520C430 494 340 500 290 520C226 524 196 480 196 420Z", FA) + P("M520 420C560 470 610 470 630 420C634 500 570 532 510 520C500 490 500 440 520 420Z", CR, None) + g(collar(150, 70), hx - 14, hy + 4, 0, .8) + g(h, hx, hy, 0, q)
La = [(530, 480, 470, 580, 450, 690), (270, 480, 330, 570, 330, 690), (560, 480, 610, 580, 626, 690), (250, 480, 210, 570, 176, 690)]; Lb = [(530, 480, 570, 580, 560, 690), (270, 480, 230, 570, 262, 690), (560, 480, 540, 560, 590, 640), (250, 480, 300, 560, 250, 690)]
for n, l in (("a", La), ("b", Lb)): save("b_walk" + n, 880, 740, side(bhead("up", "big"), l), "0 -20 880 740"); save("b_sadw" + n, 880, 740, side(bhead("down", "big", "sad"), l, "M212 420C150 430 120 480 130 540", 330), "0 -20 880 740")
save("b_leap", 980, 700, g(side(bhead("back", "joy", "joy"), [(540, 470, 640, 540, 740, 520), (260, 470, 170, 560, 70, 560), (570, 470, 680, 510, 790, 470), (240, 460, 140, 520, 40, 510)], "M212 400C120 380 60 330 40 260"), 60, 30), "0 0 980 700")
reach = lambda u: S("M250 650C150 660 110 590 150 530", FA, 32) + limb(f"M290 640Q250 730 {286 + u} 790", "#c08a4a", 38) + limb(f"M300 640Q340 720 {330 - u} 790", FA, 40) + "".join(E(a, 800, 36, 17, CR) for a in (298 + u, 344 - u)) + P("M226 640C220 520 250 440 280 380H380C400 460 390 560 350 650C320 690 240 690 226 640Z", FA) + P("M330 400C400 440 396 560 350 640C326 600 316 470 330 400Z", CR, None) + limb(f"M300 440Q390 430 {452} {330 - u}", "#c08a4a", 36) + limb(f"M340 440Q440 430 {500} {344 + u}", FA, 38) + E(456, 318 - u, 24, 24, CR) + E(504, 332 + u, 24, 24, CR) + g(collar(146, 66), 312, 250, 0, .8) + g(bhead("perk", "up", "o"), 316, 240, 10, .84)
save("b_reacha", 640, 890, reach(0), "0 -60 640 890"); save("b_reachb", 640, 890, reach(26), "0 -60 640 890")
save("b_peek", 640, 560, g("".join(limb(f"M{k * 60} 120L{k * 76} 190", FA, 44) + E(k * 78, 200, 38, 24, CR) for k in (-1, 1)) + bhead("up", "joy", "joy"), 320, 320))
save("beard", 420, 700, P("M60 40C100 0 170 6 210 34C250 6 320 0 360 40C410 130 370 330 330 440C300 540 250 640 210 690C170 640 120 540 90 440C50 330 10 130 60 40Z", "#f7f5ef", "o") + S("M110 80C100 240 140 400 180 560M210 90V640M310 80C320 240 280 400 240 560M160 90C160 260 180 380 200 500M260 90C260 260 240 380 220 500", "#cfc9bb", 9) + P("M210 24C150 -14 70 6 30 70C90 66 160 78 210 56C260 78 330 66 390 70C350 6 270 -14 210 24Z", "#ffffff", "o"))

# the cat who was here first ---------------------------------------------------------------------------------------------------
CA, CAD = "#e08a3c", "#b9601f"
def chead(m): 
    f = P("M-150 -60L-138 -196L-46 -138ZM150 -60L138 -196L46 -138Z", CA, "o") + P("M-126 -96L-120 -160L-74 -128ZM126 -96L120 -160L74 -128Z", EARI, None) + P("M-160 0C-164 -100 -100 -146 0 -146C100 -146 164 -100 160 0C156 84 90 126 0 126C-90 126 -156 84 -160 0Z", CA, "o") + S("M0 -140V-86M-44 -136L-34 -92M44 -136L34 -92M-154 10L-112 16M-150 44L-110 40M154 10L112 16M150 44L110 40", CAD, 14) + P("M-66 60C-70 20 -24 22 0 34C24 22 70 20 66 60C60 100 -60 100 -66 60Z", CR, None)
    e = "".join(C(k * 68, -10, 38, "#f6e27a") + E(k * 68 + 12, -8, 13, 28, INK) for k in (-1, 1)) if m == "off" else shades("#2f74c0")
    return f + e + P("M-14 30H14L0 46Z", "#c2566a", None) + S("M0 46q-18 22 -38 8M0 46q18 22 38 8", INK, 7) + S("M-84 54L-190 36M-84 66L-190 76M84 54L190 36M84 66L190 76", "#fff", 5)
save("c_loaf", 700, 620, S("M560 520C650 520 670 420 600 380", CA, 44) + P("M120 560C90 380 180 300 350 300C520 300 610 380 580 560C560 590 140 590 120 560Z", CA, "o") + S("M170 420L230 440M160 480L226 490M530 420L470 440M540 480L474 490", CAD, 16) + E(270, 566, 54, 24, CR) + E(430, 566, 54, 24, CR) + g(chead("cool"), 350, 230))
save("c_off", 880, 720, S("M210 420C120 400 130 260 190 130", CA, 44) + "".join(limb(f"M{a} 480L{b} 660", CA if i % 2 else CAD, 54) + E(b + 8, 672, 40, 18, CR) for i, (a, b) in enumerate(((270, 320), (240, 200), (540, 500), (580, 630)))) + P("M190 430C190 350 300 360 420 360C540 350 630 350 636 430C636 520 560 540 510 520C420 500 340 500 290 520C220 526 190 500 190 430Z", CA) + S("M300 366V430M370 362V430M440 362V430", CAD, 18) + g(chead("off"), 640, 300, 0, .9), "0 0 880 720")

# the human ---
x = 350
inarm = lambda dx, dy, q, h: g(P("M-80 90C-110 200 -96 320 0 330C96 320 110 200 80 90Z", FA) + P("M-44 110C-60 200 -50 290 0 300C50 290 60 200 44 110Z", CR, None) + collar() + h, dx, dy, 0, q)
save("hu_hold", 800, 1100, legs(x) + neck(x) + tee(x, 720) + bib(x, 710) + bob(x, "smile") + inarm(x, 560, .56, bhead("up", "joy", "joy")) + sleeve(x + 120, 420, x + 210, 640, x - 20, 716) + sleeve(x - 120, 420, x - 214, 650, x + 34, 752), "0 -50 800 1100")
save("hu_press", 900, 1100, legs(x) + neck(x) + tee(x, 720) + bib(x, 710) + bob(x, "smile") + inarm(x - 50, 570, .56, bhead("perk", "side", "o")) + sleeve(x - 120, 420, x - 236, 650, x + 14, 742) + sleeve(x + 118, 420, x + 250, 500, x + 400, 430), "0 -50 900 1100")
save("hu_look", 800, 1100, legs(x) + neck(x) + sleeve(x - 120, 420, x - 210, 560, x - 176, 690) + tee(x, 720) + bib(x, 710) + bob(x, "smile") + sleeve(x + 118, 420, x + 230, 470, x + 40, 520), "0 -50 800 1100")
def swim(up):   # front crawl to the right; the water hides the rest
    cap = P("M-116 -8C-126 -128 -66 -150 0 -150C66 -150 126 -128 116 -8C60 -40 -60 -40 -116 -8Z", RED, "o") + S("M-112 -30C-50 -62 50 -62 112 -30", CREAM, 12)
    gog = S("M-112 10H112", INK, 14) + "".join(E(k * 44, 14, 36, 27, "#2c4a55") + S(f"M{k * 44 - 14} 20L{k * 44 + 4} 2", "#8fd0dc", 8) for k in (-1, 1))
    f = P("M-108 0C-108 -80 -60 -112 0 -112C60 -112 108 -80 108 0C108 80 58 124 0 124C-58 124 -108 80 -108 0Z", SK, "o") + gog + E(-66, 56, 20, 12, RED, None, 'opacity=".4"') + E(66, 56, 20, 12, RED, None, 'opacity=".4"') + mouth(0, 70, "smile") + cap
    b = P("M90 300C200 250 420 250 560 300V420H90Z", BLUE) + "".join(S(f"M{q} 270V420", CREAM, 14) for q in (180, 260, 340, 420)) + limb(f"M110 330L{0 if up else 20} {250 if up else 320}", SK, 50)
    a = limb("M520 320C560 130 700 60 800 150", SK, 54) + E(812, 164, 40, 32, SK) if up else limb("M520 340C620 300 740 330 830 350", SK, 54) + E(850, 354, 42, 30, SK)
    return b + a + g(f, 600, 230) if up else b + g(f, 600, 230) + a
save("hu_swima", 960, 440, swim(True), "-40 0 960 440"); save("hu_swimb", 960, 440, swim(False), "-40 0 960 440")

# a coconut, a gift bow, a licence, the house rules, a no-dogs sign ----------------------------------------------------------------
save("coco", 460, 620, S("M290 250L360 60L420 40", RED, 20) + S("M170 230L120 60", "#8a5a34", 9) + P("M-10 100C40 10 180 -10 250 60C180 50 60 70 -10 100Z", MUST, "o") + S("M120 34L120 72M60 52L110 70M190 28L130 68", "#d9961f", 7) + P("M60 330C60 200 400 200 400 330C420 480 330 590 230 590C130 590 40 480 60 330Z", LEAF, "o") + E(230, 268, 120, 40, CREAM) + E(230, 272, 92, 26, "#dff1f2"), "-20 0 460 620")
save("bow", 900, 520, P("M450 230C340 60 120 20 70 110C30 190 120 330 260 330C350 330 420 280 450 230Z", RED, "o") + P("M450 230C560 60 780 20 830 110C870 190 780 330 640 330C550 330 480 280 450 230Z", RED, "o") + P("M430 260L250 500L340 470L390 520L470 290ZM470 260L650 500L560 470L510 520L430 290Z", "#c23f1d") + S("M130 130C210 130 330 170 410 224M770 130C690 130 570 170 490 224", "#a8301a", 14) + P("M384 190H516V300H384Z", RED, "o"))
sq = lambda x0, y0, w, n, gap=46: "".join(S(f"M{x0} {y0 + i * gap}q14 -14 28 0t28 0" + "t28 0" * int((w - 56 - (i % 3) * 40) / 28), "#8d8878", 7) for i in range(n))
paw = lambda a, b, q, c: g(E(0, 20, 34, 28, c) + E(-38, -14, 14, 19, c) + E(-14, -34, 14, 20, c) + E(14, -34, 14, 20, c) + E(38, -14, 14, 19, c), a, b, -12, q)
save("lic", 760, 520, P("M20 30H740V490H20Z", CREAM, None) + P("M20 30H740V120H20Z", TEAL, None) + f'<text x="380" y="100" font-family="Anton" font-size="72" text-anchor="middle" fill="{CREAM}">DOG LICENCE</text>' + P("M54 156H284V446H54Z", "#a9d6d0", None) + g(bhead("up", "cam", "flat"), 170, 330, 0, .5) + "".join(f'<text x="320" y="{204 + i * 74}" font-family="Anton" font-size="50" fill="{INK}">{t}</text>' for i, t in enumerate(("NAME: BOSS", "SIZE: SMALL", "JOB: BOSS"))) + S("M320 440H560", INK, 6) + paw(640, 400, 1.5, RED))
save("rules", 600, 760, P("M30 60H570V740H30Z", "#8a5a34") + P("M60 110H540V710H60Z", CREAM, None) + P("M210 20H390V110H210Z", "#8e8a84") + f'<text x="300" y="206" font-family="Anton" font-size="76" text-anchor="middle" fill="{INK}">HOUSE RULES</text>' + "".join(f'<rect x="96" y="{258 + i * 110}" width="54" height="54" fill="none" stroke="{INK}" stroke-width="9"/>' + S(f"M106 {284 + i * 110}l16 18l30 -46", TEAL, 13) + sq(184, 276 + i * 110, 300 - i * 40, 1) + sq(184, 312 + i * 110, 230 + i * 20, 1) for i in range(4)))
save("nodog", 560, 560, C(280, 280, 262, RED) + C(280, 280, 206, CREAM) + g(P("M-150 50C-150 6 -90 -4 0 -4C44 -4 66 -40 70 -88C40 -110 34 -60 22 -40C4 -60 10 -140 62 -150C100 -160 128 -146 142 -120L206 -104C216 -76 196 -62 150 -60C140 -30 140 0 136 20C132 60 116 74 110 134H76L70 72H-70L-76 134H-110L-116 74Z", INK, None) + S("M-146 40C-190 20 -190 -30 -160 -60", INK, 20), 262, 296) + S("M110 110L450 450", RED, 54))
print(len(list(O.glob("*.svg"))), "drawn")
