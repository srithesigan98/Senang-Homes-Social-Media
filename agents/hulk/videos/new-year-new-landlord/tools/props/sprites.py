#!/usr/bin/env python3
"""Draws every cut-out as SVG. Usage: sprites.py <out folder>; then shoot.cjs, then print.py. Drawing helpers come from "This banana skin is about to do 70 km/h"."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(11)
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#3f9c93", "#2f74c0"
JKT, JKTD, SHIRT, TRO, GLOVE, SKIN = "#efb136", "#b97d17", "#fbf6ea", "#2f4a63", "#fffdf6", "#ead9ba"
DEF = """<defs><linearGradient id="v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
<linearGradient id="h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
<radialGradient id="o" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>"""
def save(n, w, h, body, vb=None): (O / f"{n}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb or f"0 0 {w} {h}"}">{DEF}{body}</svg>')
def P(d, c, sh="v", ex=""): return f'<path d="{d}" fill="{c}" {ex}/>' + (f'<path d="{d}" fill="url(#{sh})"/>' if sh else "")
S = lambda d, c, w, ex="": f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {ex}/>'
limb = lambda d, c, w: S(d, c, w) + S(d, "#000", w * .3, f'opacity=".16" transform="translate({w * .24:.0f} {w * .2:.0f})"')
C = lambda x, y, q, c, sh=None: f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="{c}"/>' + (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{q:.1f}" fill="url(#{sh})"/>' if sh else "")
E = lambda x, y, a, b, c, sh=None, ex="": f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{c}" {ex}/>' + (f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="url(#{sh})" {ex}/>' if sh else "")
R_ = lambda x, y, w, h, c, q=0, sh=None: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{q}" fill="{c}"/>' + (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{q}" fill="url(#{sh})"/>' if sh else "")
pts = lambda A: "M" + "L".join(f"{a:.1f} {b:.1f}" for a, b in A) + "Z"
T = lambda s, x, y, z, c, ex="": f'<text x="{x}" y="{y}" font-family="Anton" font-size="{z}" fill="{c}" text-anchor="middle" {ex}>{s}</text>'


# the landlord: a yellow jacket, white gloves, and a house for a head -------------------------------------------------------
# the head is its own picture; its eyes and mouth are left out, tools/build.py adds paper ones that move
def glove(x, y, q=30): return E(x, y, q, q * .94, GLOVE, "o") + "".join(S(f"M{x + (n - 1) * q * .36:.0f} {y - q * .1:.0f}v{q * .5:.0f}", "#8d8676", 3) for n in range(3))
def arm(s, ex, ey, hx, hy): return limb(f"M{260 + s * 84} 384Q{ex} {ey} {hx} {hy}", JKT, 58) + S(f"M{hx + (ex - hx) * .10:.0f} {hy + (ey - hy) * .10:.0f}L{hx + (ex - hx) * .16:.0f} {hy + (ey - hy) * .16:.0f}", SHIRT, 60) + glove(hx, hy)
def torso():
    return R_(232, 300, 56, 70, SKIN, 10, "v") + P("M170 372C176 346 214 340 260 340C306 340 344 346 350 372L366 640H154Z", JKT, "v") + P("M214 342L260 470L306 342Z", SHIRT, None) + P("M246 352H274L282 380L272 392L286 470L260 500L234 470L248 392L238 380Z", RED, "v") + P("M214 342L180 362L196 420L184 430L258 560L260 480Z", JKTD, None) + P("M306 342L340 362L324 420L336 430L262 560L260 480Z", "#d5951f", None) + C(260, 584, 9, INK) + C(260, 616, 9, INK) + P("M300 520h46v12h-46Z", JKTD, None) + P("M306 520l8 -22l12 14l12 -16l4 24Z", RED, None)
def legs(lg=((216, 630, 206, 830), (304, 630, 314, 830))):
    return "".join(limb(f"M{x0} {y0}L{x1} {y1}", TRO, 74) + P(f"M{x1 - 38} {y1 + 48}V{y1 + 18}Q{x1 - 36} {y1 - 6} {x1} {y1 - 4}Q{x1 + 38 if x1 > 260 else x1 + 34} {y1} {x1 + 34} {y1 + 48}Z", INK, "h") for x0, y0, x1, y1 in lg)
def man(l, a, **k): return legs(**k) + torso() + arm(-1, *l) + arm(1, *a)
hip, hipr = (96, 480, 176, 560), (424, 480, 344, 560)
save("ll_stand", 540, 900, man((130, 480, 146, 610), (390, 480, 374, 610)))
save("ll_up", 540, 900, man((60, 320, 46, 170), (460, 320, 474, 170)))
save("ll_point", 540, 900, man(hip, (430, 380, 500, 270)))
save("ll_shrug", 540, 900, man((70, 480, 44, 410), (450, 480, 476, 410)))
save("ll_run", 540, 900, man((110, 430, 80, 330), (420, 460, 450, 540), lg=((216, 630, 150, 800), (304, 630, 356, 830))))
def house(w=360, h=340):
    out = R_(262, 26, 46, 96, "#a5452c", 3, "v") + R_(254, 18, 62, 20, "#7d3320", 3)
    out += R_(44, 128, 272, 204, "#fbf0d8", 4, "v") + "".join(S(f"M52 {y}H308", "#dccba6", 3, 'opacity=".8"') for y in range(156, 330, 26))
    out += P("M180 14L356 140L334 164L180 56L26 164L4 140Z", "#7d2a17", None) + P("M180 6L352 132L332 152L180 44L28 152L8 132Z", RED, "h") + P("M180 46L300 132H60Z", "#f3e2bd", None) + C(180, 106, 17, "#2f4a63") + C(180, 106, 17, "url(#o)")
    out += "".join(R_(x - 52, 158, 104, 100, "#2f4a63", 6) + R_(x - 44, 166, 88, 84, "#8fc3cf", 3) for x in (112, 248))
    return out + "".join(R_(x - 58, 256, 116, 14, "#a5452c", 3) + "".join(C(x - 44 + n * 22, 252 - (n % 2) * 6, 10, ("#6aa84f", "#e27d9b")[n % 2]) for n in range(5)) for x in (112, 248))
save("hh", 360, 340, house())
def plain():   # the old head: a paper egg in a party hat
    return P("M90 170L150 6L210 170Z", TEAL, "v") + "".join(P(f"M{90 + 60 * a:.0f} {170 - 164 * a:.0f}L{210 - 60 * b:.0f} {170 - 164 * b:.0f}L{210 - 60 * (b + .13):.0f} {170 - 164 * (b + .13):.0f}L{90 + 60 * (a + .13):.0f} {170 - 164 * (a + .13):.0f}Z", MUST, None) for a, b in ((.08, .22), (.42, .56))) + C(150, 16, 22, RED, "o") + E(150, 268, 118, 122, SKIN, "o") + S("M40 200Q150 146 260 200", "#8d8676", 4)
save("ph", 300, 400, plain())
save("shades", 330, 110, S("M20 26H310", INK, 14) + "".join(P(f"M{x} 22h126q4 78 -62 78q-66 0 -64 -78Z", INK, None) + P(f"M{x + 22} 34h34l-22 44q-14 -12 -12 -44Z", "#8d9396", None, 'opacity=".7"') for x in (26, 178)))
def deck():   # lying on a deckchair with a coconut, sure that the tenant pays for everything
    g = S("M110 560L470 190", "#8a5a2b", 20) + S("M560 560L230 250", "#a5703a", 20) + S("M400 470L520 560", "#8a5a2b", 16)
    band = "".join(P(f"M{110 + n * 44:.0f} {90 + n * 38 - (n > 5) * (n - 5) * 26:.0f}l44 {38 - (n > 4) * 26:.0f}l-26 44l-44 {-38 + (n > 4) * 26:.0f}Z", (RED, CREAM)[n % 2], "h") for n in range(0))
    sling = P("M96 70Q250 380 430 420L590 400L596 432L430 462Q210 420 60 92Z", CREAM, "h") + "".join(P(f"M{a} {b}L{c} {d}L{e} {f}L{g_} {h}Z", RED, None) for a, b, c, d, e, f, g_, h in ((132, 138, 166, 194, 134, 212, 98, 158), (204, 250, 246, 300, 216, 326, 170, 270), (292, 346, 344, 380, 322, 416, 262, 368), (404, 412, 462, 416, 460, 458, 404, 456), (524, 408, 566, 403, 570, 438, 524, 446)))
    man_ = f'<g transform="translate(16 -178) rotate(-42 260 480)">{torso()}</g>'
    leg = limb("M420 380L600 372L650 470", TRO, 66) + limb("M420 384L610 330L740 372", TRO, 66) + P("M716 330Q760 300 774 330L770 420Q730 420 716 400Z", INK, "h") + P("M612 470h76q22 22 20 46h-96Z", INK, "h")
    arm_ = limb("M250 214Q330 330 420 250", JKT, 54) + glove(430, 238, 28)
    coco = E(462, 196, 56, 48, "#7a4a22", "o") + E(462, 172, 44, 16, "#fbf6ea") + S("M470 172L502 86L540 78", RED, 9) + P("M430 160L392 92Q440 84 452 150Z", TEAL, "v")
    return g + sling + man_ + leg + coco + arm_
save("deck", 800, 600, deck())
def burst(c, d, n=18):   # a paper firework
    out = ""
    for k in range(n):
        a = k * 2 * math.pi / n; r0, r1 = 46, (196 if k % 2 else 150); w = 7
        out += P(pts([(210 + r0 * math.cos(a) + w * .5 * math.sin(a), 210 + r0 * math.sin(a) - w * .5 * math.cos(a)), (210 + r1 * math.cos(a) + w * math.sin(a), 210 + r1 * math.sin(a) - w * math.cos(a)), (210 + r1 * math.cos(a) - w * math.sin(a), 210 + r1 * math.sin(a) + w * math.cos(a)), (210 + r0 * math.cos(a) - w * .5 * math.sin(a), 210 + r0 * math.sin(a) + w * .5 * math.cos(a))]), (c, d)[k % 2], None) + C(210 + r1 * math.cos(a), 210 + r1 * math.sin(a), 13 if k % 2 else 9, (c, d)[k % 2])
    return out
for n, (c, d) in enumerate(((MUST, RED), ("#6cc2b8", CREAM), ("#e27d9b", MUST))): save(f"fw{n}", 420, 420, burst(c, d))
save("web", 260, 200, "".join(S(f"M0 0L{x} {y}", "#7c8790", 4) for x, y in ((250, 10), (230, 90), (150, 160), (60, 190), (4, 180))) + "".join(S(f"M{250 * k:.0f} {10 * k:.0f}Q{200 * k:.0f} {52 * k:.0f} {230 * k:.0f} {90 * k:.0f}Q{160 * k:.0f} {100 * k:.0f} {150 * k:.0f} {160 * k:.0f}Q{96 * k:.0f} {140 * k:.0f} {60 * k:.0f} {190 * k:.0f}Q{30 * k:.0f} {160 * k:.0f} {4 * k:.0f} {180 * k:.0f}", "#7c8790", 4) for k in (.35, .62, .9)))
save("sun", 420, 420, "".join(P(pts([(210 + 138 * math.cos(a - .12), 210 + 138 * math.sin(a - .12)), (210 + 204 * math.cos(a), 210 + 204 * math.sin(a)), (210 + 138 * math.cos(a + .12), 210 + 138 * math.sin(a + .12))]), "#f08a2c", None) for a in [k * math.pi / 8 for k in range(16)]) + C(210, 210, 128, MUST, "o"))
