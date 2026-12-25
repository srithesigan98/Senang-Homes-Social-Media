#!/usr/bin/env python3
"""Draws every cut-out as SVG. Usage: sprites.py <out folder>; then shoot.cjs, then print.py. Drawing helpers come from "This banana skin is about to do 70 km/h"."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(11)
INK, CREAM, RED, MUST, TEAL, BLUE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#3f9c93", "#2f74c0"
FUR, FURD, SKIN, PAD = "#a9713f", "#7d4f28", "#f3d6ae", "#e7b48c"
BAND = ["#e4512b", "#f08a2c", "#efb136", "#6aa84f", "#3f9c93", "#3b6fb5", "#7b5aa6", "#e27d9b"]  # 16 bands of 17 steps, twice through these eight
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

# the macaque ------------------------------------------------------------------------------------------------------------
# eyes and mouth are left out: tools/build.py adds paper ones that move
def head(cx=260, cy=170):
    k = lambda x, y: (cx + x - 260, cy + y - 170); out = ""
    for s in (-1, 1): out += C(cx + s * 122, cy + 2, 46, FUR, "o") + C(cx + s * 126, cy + 4, 27, PAD)
    out += P(f"M{cx - 118} {cy + 6}C{cx - 122} {cy - 74} {cx - 70} {cy - 122} {cx - 30} {cy - 124}L{cx - 22} {cy - 152}L{cx} {cy - 128}L{cx + 20} {cy - 156}L{cx + 30} {cy - 124}C{cx + 72} {cy - 120} {cx + 122} {cy - 74} {cx + 118} {cy + 6}C{cx + 116} {cy + 84} {cx + 62} {cy + 122} {cx} {cy + 122}C{cx - 62} {cy + 122} {cx - 116} {cy + 84} {cx - 118} {cy + 6}Z", FUR, "o")
    out += P(f"M{cx} {cy - 58}C{cx - 34} {cy - 92} {cx - 98} {cy - 72} {cx - 94} {cy - 6}C{cx - 92} {cy + 22} {cx - 84} {cy + 34} {cx - 82} {cy + 50}C{cx - 78} {cy + 96} {cx - 40} {cy + 112} {cx} {cy + 112}C{cx + 40} {cy + 112} {cx + 78} {cy + 96} {cx + 82} {cy + 50}C{cx + 84} {cy + 34} {cx + 92} {cy + 22} {cx + 94} {cy - 6}C{cx + 98} {cy - 72} {cx + 34} {cy - 92} {cx} {cy - 58}Z", SKIN, "o")
    return out + "".join(E(cx + s * 9, cy + 40, 5, 4, FURD) for s in (-1, 1)) + "".join(E(cx + s * 64, cy + 46, 17, 11, RED, None, 'opacity=".35"') for s in (-1, 1))
hand = lambda x, y, q=27: E(x, y, q, q * .92, SKIN, "o")
def arm(s, ex, ey, hx, hy): return limb(f"M{260 + s * 74} 352Q{ex} {ey} {hx} {hy}", FUR, 46) + hand(hx, hy)
def body(l, a, legs=((214, 505, 190, 600), (306, 505, 330, 600)), tail=1, front=""):
    out = S("M330 520C440 560 500 470 456 390C430 344 376 372 398 414C408 430 424 428 428 414" if tail else "M330 520C420 560 520 560 520 620", FURD, 22)
    for x0, y0, x1, y1 in legs: out += limb(f"M{x0} {y0}L{x1} {y1}", FUR, 54) + E(x1 + (10 if x1 > 260 else -10), y1 + 22, 44, 22, SKIN, "o")
    out += P("M178 360C186 316 334 316 342 360C366 430 372 540 260 548C148 540 154 430 178 360Z", FUR, "o") + E(260, 448, 62, 82, SKIN, "o")
    return out + limb("M260 300V350", FUR, 92) + arm(-1, *l) + arm(1, *a) + head(260, 208) + front
def bag(x, y, c): return S(f"M{x - 26} {y}Q{x} {y - 44} {x + 26} {y}", INK, 7) + P(f"M{x - 52} {y}H{x + 52}L{x + 60} {y + 122}H{x - 60}Z", c, "v") + E(x - 20, y - 6, 22, 16, "#6aa84f", "o") + E(x + 22, y - 10, 17, 24, "#e4512b", "o") + P(f"M{x - 52} {y}H{x + 52}L{x + 53} {y + 22}H{x - 53}Z", c, None)
hip, hipr = (120, 420, 176, 452), (400, 420, 344, 452)
save("mk_up", 540, 660, body(hip, (420, 330, 432, 170)))
save("mk_point", 540, 660, body(hip, (420, 400, 500, 332)))
save("mk_cheer", 540, 660, body((100, 330, 78, 190), (420, 330, 442, 190)))
save("mk_wave", 540, 660, body(hip, (430, 360, 462, 214)))
save("mk_stand", 540, 660, body((136, 430, 150, 500), (384, 430, 370, 500)))
save("mk_run0", 540, 660, body((120, 400, 96, 330), (404, 430, 420, 480), ((214, 505, 176, 560), (306, 505, 322, 606))))
save("mk_run1", 540, 660, body((116, 430, 100, 480), (400, 400, 424, 330), ((214, 505, 198, 606), (306, 505, 344, 560))))
save("mk_bags", 540, 700, body((136, 430, 120, 500), (384, 430, 400, 500), front=bag(112, 536, "#efe5cf") + bag(408, 536, "#efb136") + hand(118, 506, 24) + hand(402, 506, 24)))
save("mk_head", 340, 330, head(170, 178))
save("mk_paw", 80, 74, E(40, 36, 34, 30, SKIN, "o") + "".join(S(f"M{24 + n * 15} 44v16", FURD, 4, 'opacity=".5"') for n in range(3)))

# the hill ------------------------------------------------------------------------------------------------------------------
W, H, CX = 1240, 1180, 640
ROCK = ["#e6dcc6", "#d8ccb3", "#c8ba9f", "#b6a88d", "#a2947b", "#d9bf94"]
def outline():
    prof = [(0, 1180), (0, 760), (46, 640), (90, 470), (150, 400), (190, 300), (262, 226), (330, 210), (372, 130), (470, 72), (560, 84), (640, 34), (740, 62), (800, 60), (870, 140), (930, 158), (988, 260), (1050, 330), (1090, 470), (1160, 560), (1196, 700), (1240, 800), (1240, 1180)]
    out = []
    for (a, b), (c, d) in zip(prof, prof[1:]):
        out.append((a, b)); n = max(1, int(math.hypot(c - a, d - b) / 46))
        out += [(a + (c - a) * k / n + r.uniform(-11, 11), b + (d - b) * k / n + r.uniform(-11, 11)) for k in range(1, n)] if b < 1100 else []
    return out + [(1240, 1180)]
def top(x):   # height of the hill's edge at x
    q = [(a, b) for a, b in OUT if b < 1180]; return min((abs(a - x), b) for a, b in q)[1]
def leaf(x, y, q, n=9):   # a clump of trees
    out = ""
    for c in ("#24523a", "#3c7a3f", "#5f9f4b", "#86bd5c"):
        k = ("#24523a", "#3c7a3f", "#5f9f4b", "#86bd5c").index(c)
        out += "".join(C(x + r.uniform(-1, 1) * q * (1.25 - k * .22), y + r.uniform(-.55, .45) * q - k * q * .17, q * r.uniform(.34, .5) * (1 - k * .16), c) for _ in range(n - k * 2))
    return out
OUT = outline()
def cliff():
    out = f'<clipPath id="hl"><path d="{pts(OUT)}"/></clipPath><g clip-path="url(#hl)">' + R_(0, 0, W, H, "#bcae93")
    x = -20
    while x < W:   # limestone: tall ribs, each broken into facets
        w = r.uniform(34, 74); y = 0; lean = r.uniform(-16, 16)
        while y < H:
            h = r.uniform(70, 230); c = r.choice(ROCK); j = lambda: r.uniform(-12, 12)
            out += f'<path d="{pts([(x + j(), y + j()), (x + w + j(), y + j()), (x + w + lean + j(), y + h + j()), (x + lean + j(), y + h + j())])}" fill="{c}"/>'
            if r.random() < .55: out += S(f"M{x + w:.0f} {y:.0f}l{lean + j():.0f} {h * .8:.0f}", "#5d5444", r.uniform(3, 8), 'opacity=".55"')
            y += h * .92
        x += w
    for _ in range(46):   # rain stains and cracks
        a, b = r.uniform(20, W - 20), r.uniform(120, 900); out += S(f"M{a:.0f} {b:.0f}q{r.uniform(-14, 14):.0f} {r.uniform(50, 90):.0f} {r.uniform(-10, 10):.0f} {r.uniform(120, 260):.0f}", r.choice(["#4c4538", "#6b5f4b", "#f6efdf", "#b98a57"]), r.uniform(4, 15), f'opacity="{r.uniform(.18, .42):.2f}"')
    out += R_(0, 0, W, H, "url(#v)") + "</g>"
    cave = [(446, 640), (430, 560), (452, 470), (498, 402), (560, 356), (640, 336), (716, 352), (782, 398), (826, 470), (846, 560), (832, 640)]
    out += P(pts([(a + r.uniform(-9, 9), b + r.uniform(-9, 9)) for a, b in cave]), "#17191b", None) + P(pts([(520, 640), (536, 560), (584, 500), (640, 482), (704, 500), (748, 560), (762, 640)]), "#2b2a2a", None)
    for n in range(17): a = 470 + n * 21.5; y = 336 + abs(a - 640) ** 1.55 * .034; q = r.uniform(26, 82); out += P(pts([(a - 12, y - 12), (a + 12, y - 12), (a + r.uniform(-3, 3), y + q)]), r.choice(["#cbbda2", "#a99a80", "#e0d5bd"]), None)
    for a, b, q in ((60, 640, 58), (150, 380, 66), (262, 214, 70), (380, 120, 78), (500, 70, 74), (640, 44, 82), (770, 64, 74), (880, 142, 72), (990, 264, 66), (1090, 440, 62), (1180, 640, 60), (250, 520, 44), (330, 700, 50), (170, 800, 54), (980, 560, 46), (900, 760, 52), (1070, 820, 58), (60, 940, 60), (1160, 960, 62), (310, 930, 50), (960, 1000, 54)): out += leaf(a, b, q)
    for n in range(26): out += leaf(n * 50, 1168 + r.uniform(-12, 10), 46, 7)
    return out
def stair(colour=True):
    """272 steps seen from below: 16 bands of 17, each band one colour, three lanes"""
    n, y0, y1, w0, w1 = 272, 1180, 612, 420, 176; hs = [2.62 - 1.05 * k / n for k in range(n)]; f = (y0 - y1) / sum(hs); y = y0; out = ""; yb = [y0]
    X = lambda y: (w0 + (w1 - w0) * (y0 - y) / (y0 - y1)) / 2
    for k in range(n):
        h = hs[k] * f; c = BAND[(k // 17) % 8] if colour else "#b9ad96"; a, b = X(y), X(y - h)
        out += f'<path d="{pts([(CX - a, y), (CX + a, y), (CX + b, y - h), (CX - b, y - h)])}" fill="{c}"/><path d="M{CX - b:.1f} {y - h * .74:.2f}H{CX + b:.1f}V{y - h:.2f}H{CX - b:.1f}Z" fill="{"#fff8e6" if colour else "#dcd1bb"}" opacity="{.62 if colour else .8}"/>'
        y -= h
        if k % 17 == 16: yb.append(y)
    for s in (-1, -1 / 3, 1 / 3, 1): out += P(pts([(CX + s * X(y0) - 9, y0), (CX + s * X(y0) + 9, y0), (CX + s * X(y1) + 4, y1), (CX + s * X(y1) - 4, y1)]), "#f7efdc" if abs(s) == 1 else "#8d6b2c", "v")
    return out, [round((v - y1) / (y0 - y1), 4) for v in yb]
save("hill", W, H + 60, cliff() + stair(False)[0], f"0 -60 {W} {H + 60}")
s, yb = stair(); save("stair", 460, 580, s, f"{CX - 230} 606 460 580"); (O / "bands.txt").write_text(" ".join(map(str, yb)))
for n in range(16):   # one flight of a condo staircase: 17 steps from the side. Odd ones climb the other way
    c = BAND[n % 8]; w, h, rw = 442, 62, 26; q = [(0, h)]
    for k in range(17): q += [(k * rw, h - (k + 1) * h / 17), ((k + 1) * rw, h - (k + 1) * h / 17)]
    q += [(w, 14), (40, h)]; g = P(pts(q), c, None) + "".join(R_(k * rw, h - (k + 1) * h / 17, rw, 1.8, "#fff8e6") for k in range(17)) + S(f"M6 {h - 22}L{w - 8} -14", "#fbf6ea", 4) + "".join(S(f"M{10 + k * rw} {h - (k + 1) * h / 17}v-18", "#fbf6ea", 2.4) for k in range(0, 17, 2))
    save(f"fl{n:02d}", 460, 86, f'<g transform="{"translate(460 0) scale(-1 1)" if n % 2 else ""}"><g transform="translate(9 20)">{g}</g></g>')

# things -----------------------------------------------------------------------------------------------------------------------
save("moon", 420, 420, C(210, 210, 200, "#fbf0cf", None) + "".join(C(a, b, q, "#e3d3a6") for a, b, q in ((150, 130, 38), (260, 210, 54), (140, 270, 30), (290, 320, 26), (230, 100, 20), (90, 200, 18))) + C(210, 210, 200, "url(#o)"))
def lamp(): return E(60, 92, 50, 22, "#a4562a", "o") + E(60, 82, 40, 12, "#5b2f17") + P("M60 10C84 44 78 78 60 78C42 78 36 44 60 10Z", "#f6b92f", None) + P("M60 36C72 54 70 74 60 74C50 74 48 54 60 36Z", "#fff3c4", None)
save("lamp", 120, 124, lamp())
def ruler():
    out = R_(6, 6, 118, 900, "#efb136", 6, "v")   # 30 px a centimetre
    for k in range(0, 31): y = 906 - k * 30; out += (S(f"M124 {y}h{-54 if k % 5 == 0 else -30}", INK, 5) if 0 < k < 30 else "") + (T(k, 42, y + 15, 40, INK) if k % 5 == 0 and 0 < k < 30 else "")
    return out
save("ruler", 130, 912, ruler())
def train():
    out = ""
    for c in range(2):   # two carriages and a nose
        x = 20 + c * 560; out += R_(x, 40, 546, 236, "#eef0ee", 18, "h") + R_(x, 186, 546, 30, BLUE) + R_(x, 216, 546, 16, MUST) + R_(x + 6, 262, 534, 30, "#33383d", 6)
        for k in range(4): out += R_(x + 34 + k * 132, 78, 84, 74, "#20303a", 10) + P(f"M{x + 44 + k * 132} 146L{x + 82 + k * 132} 84h22L{x + 66 + k * 132} 146Z", "#7fa3ad", None, 'opacity=".6"')
        for k in (0, 1): out += R_(x + 124 + k * 264, 66, 36, 196, "#cfd5d4", 4, "v") + S(f"M{x + 142 + k * 264} 70v188", "#6e7678", 4)
    out += P("M1140 40H1290C1390 60 1450 150 1466 220C1472 258 1452 276 1420 276H1140Z", "#eef0ee", "h") + P("M1296 66C1366 84 1408 134 1426 172H1296Z", "#20303a", None) + P("M1312 80L1366 160H1340L1300 92Z", "#7fa3ad", None, 'opacity=".6"') + P("M1140 186H1452L1464 216H1140Z", BLUE, None) + P("M1140 216H1464L1468 232H1140Z", MUST, None) + E(1440, 246, 13, 9, "#fff3c4") + R_(1140, 262, 290, 30, "#33383d", 6) + R_(1172, 78, 84, 74, "#20303a", 10)
    return out + "".join(C(a, 296, 25, "#23272b", "o") + C(a, 296, 9, "#8d9396") for a in (90, 160, 420, 490, 650, 720, 980, 1050, 1200, 1270, 1370))
save("train", 1490, 330, train())
shoe = lambda x, y, c, s=1: P(f"M{x} {y}c{0} {-16 * s} {8} {-26 * s} {18} {-28 * s}c{10} {10} {30} {14} {44} {18}c{8} {2} {10} {10} {8} {10}Z", c, None) + R_(x - 1, y - 3, 72, 7, CREAM, 3)
def rack():
    out = "".join(R_(20, y, 330, 14, "#c48a4c", 3, "h") for y in (70, 160, 250)) + R_(14, 30, 16, 270, "#a56c35", 3) + R_(340, 30, 16, 270, "#a56c35", 3)
    for (x, y, c) in ((40, 70, RED), (120, 70, "#2b2f34"), (214, 70, BLUE), (52, 160, "#efb136"), (150, 160, "#e27d9b"), (244, 160, "#3f9c93"), (40, 250, "#2b2f34"), (134, 250, "#fbf6ea"), (236, 250, RED)): out += shoe(x, y, c)
    return out
save("rack", 370, 310, rack())
def bike():
    wh = lambda x: f'<circle cx="{x}" cy="250" r="96" fill="none" stroke="{INK}" stroke-width="15"/><circle cx="{x}" cy="250" r="82" fill="none" stroke="#c9c2b3" stroke-width="5"/>' + "".join(S(f"M{x} 250L{x + 80 * math.cos(k * .785):.0f} {250 + 80 * math.sin(k * .785):.0f}", "#8d8676", 3) for k in range(8)) + C(x, 250, 11, INK)
    return wh(118) + wh(424) + S("M118 250L204 122H366L270 250ZM204 122L270 250M192 88L204 122M366 122L424 250M366 122L352 62", RED, 15) + S("M352 62h-34M352 62l40 -10q22 10 6 28", INK, 13) + P("M150 88q42 -26 92 0q-40 18 -92 0Z", INK, None) + C(270, 250, 24, INK) + C(270, 250, 12, "#c9c2b3") + R_(376, 92, 74, 50, "#c48a4c", 6, "h")
save("bike", 540, 360, bike())
save("pot", 260, 380, "".join(P(f"M130 230Q{130 + dx * .4:.0f} {120 + dy} {130 + dx} {60 + dy}Q{130 + dx * .9:.0f} {170 + dy * .5:.0f} 130 236Z", c, "v") for dx, dy, c in ((-104, 50, "#3c7a3f"), (104, 40, "#3c7a3f"), (-64, 0, "#5f9f4b"), (66, -6, "#5f9f4b"), (0, -46, "#86bd5c"), (-118, 110, "#5f9f4b"), (116, 112, "#5f9f4b"))) + P("M64 236H196L178 366H82Z", "#c5622f", "v") + R_(54, 222, 152, 34, "#d9743d", 6, "v"))
save("box", 300, 250, R_(10, 40, 280, 200, "#c99a63", 4, "h") + P("M10 40L40 8H262L290 40Z", "#dcb27c", None) + R_(128, 10, 44, 230, "#ecd9a8") + T("OLD FAN", 80, 200, 30, "#6b4722") + "")
def door():   # a fire door, seen from the corridor
    out = R_(0, 0, 420, 800, "#b9452a", 4, "v") + R_(20, 20, 380, 760, "#cf5a38", 4) + R_(20, 20, 380, 760, "url(#v)", 4) + R_(246, 120, 84, 250, "#1f262b", 8) + S("M262 350L312 140M292 352L324 220", "#7fa3ad", 9, 'opacity=".5"') + S("M288 120v250M246 245h84", "#8d9396", 3) + R_(300, 440, 74, 26, "#d9dcda", 12, "h") + C(352, 453, 21, "#c3c8c6", "o")
    return out + R_(44, 128, 172, 96, CREAM, 5) + T("FIRE DOOR", 130, 170, 36, "#b9331a") + T("KEEP SHUT", 130, 211, 36, INK) + R_(40, 700, 340, 64, "#c9cdcb", 4, "h")
save("door", 420, 800, door())
save("closer", 210, 74, R_(6, 6, 118, 40, "#c9cdcb", 6, "h") + S("M100 30L190 58", "#8d9396", 13))
