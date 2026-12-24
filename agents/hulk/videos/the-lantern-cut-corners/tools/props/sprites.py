#!/usr/bin/env python3
"""Draws every cut-out as SVG. The two residents use the same drawing helpers as "55 Weekends"; scissors, towers and rays are new. Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(7)
INK, CREAM, RED, MUST, TEAL, BLUE, BRONZE, TERRA = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#3f9c93", "#2f74c0", "#a9713f", "#a4482a"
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
arm = lambda d, h, w=74: limb(d, CREAM, w) + S(d, BLUE, w - 8, 'stroke-dasharray="1 44" stroke-linecap="butt" opacity="0"') + h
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
MUG = lambda x, y, c=TEAL: P(f"M{x - 34} {y - 40}H{x + 34}L{x + 28} {y + 40}H{x - 28}Z", c) + S(f"M{x + 34} {y - 22}q30 4 24 26q-6 18 -30 16", c, 12)
steam = lambda x, y: "".join(S(f"M{x + k} {y}q-14 -20 0 -38t0 -38", CREAM, 9, 'opacity=".85"') for k in (-14, 14))
# the lead at her window, and waving
save("me_tea", 700, 720, sleeve(236, 420, 150, 560, 210, 660) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "joy") + sleeve(464, 420, 580, 540, 530, 430) + MUG(520, 372) + steam(520, 318))
save("me_up", 760, 1200, legs(x) + sleeve(236, 420, 120, 440, 70, 270) + sleeve(464, 420, 590, 440, 640, 270) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "smile"))
# number nine: glasses, beard, green hoodie, waves over the gate
sk2 = "#a86f47"; G9 = "#4d7f3c"; hood = lambda bot: P(f"M244 358C280 334 420 334 456 358C492 372 502 402 504 440L508 {bot}H192L196 440C198 402 208 372 244 358Z", G9) + S("M322 352V470M378 352V470", CREAM, 9)
face9 = skull(x, sk2) + C(238, 200, 24, sk2) + C(462, 200, 24, sk2) + P("M242 214C246 330 300 346 350 346C400 346 454 330 458 214C440 250 420 238 400 232C370 222 330 222 300 232C280 238 260 250 242 214Z", HAIR, None) + eyes(x, 186, "joy") + "".join(f'<rect x="{x + k * 46 - 36}" y="152" width="72" height="62" rx="20" fill="#fff" fill-opacity=".16" stroke="{INK}" stroke-width="9"/>' for k in (-1, 1)) + mouth(x, 262, "smile") + P("M232 176C214 80 280 30 350 34C430 30 486 84 468 176C450 140 430 120 410 112C370 128 320 128 290 112C262 126 244 146 232 176Z", HAIR, None)
save("nine", 700, 720, limb("M200 430C130 520 130 600 200 660", G9, 80) + hand(214, 664, sk2) + neck(x, sk2) + hood(720) + face9)
save("nine_arm", 260, 420, limb("M80 380C150 330 170 220 150 110", G9, 78) + hand(148, 70, sk2) + "".join(S(f"M{148 + a} 52L{148 + b} {c}", sk2, 20) for a, b, c in ((-22, -34, 14), (-6, -8, 4), (12, 18, 6), (26, 42, 22))))
# scissors, one half at a time. The pivot sits at (560, 200) in both
def half(flip):
    b = P("M500 176C620 150 900 150 1290 206C1040 236 760 246 560 232C520 228 492 210 500 176Z", "#c3ccd0") + S("M600 214C820 224 1040 222 1240 208", "#fff", 7, 'opacity=".75"') + S("M560 176C760 160 960 166 1180 192", "#6d7a80", 5, 'opacity=".6"')
    h = P("M590 160C500 150 430 190 356 226L330 282C420 290 500 262 596 232Z", RED) + f'<path fill-rule="evenodd" d="M356 214C250 150 70 170 44 268C20 372 190 420 300 366C360 336 392 262 356 214ZM304 250C326 280 304 316 268 332C196 362 98 336 108 280C120 216 246 206 304 250Z" fill="{RED}"/>' + S("M70 262C90 200 220 180 320 226", "#ff8f6d", 9, 'opacity=".8"')
    g = b + h; return f'<g transform="translate(0 400) scale(1 -1)">{g}</g>' if flip else g
save("sc_a", 1320, 440, half(False)); save("sc_b", 1320, 440, half(True)); 
# KL on the horizon: the needle and the twins, flat paper
def tw(cx, w, top, bot, c):
    q = f'<rect x="{cx - w / 2}" y="{top + 150}" width="{w}" height="{bot - top - 150}" fill="{c}"/>' + "".join(f'<rect x="{cx - w * k / 2}" y="{top + y}" width="{w * k}" height="60" fill="{c}"/>' for k, y in ((.82, 100), (.6, 56), (.36, 20))) + S(f"M{cx} {top + 30}V{top - 60}", c, 9)
    return q + "".join(f'<rect x="{cx - w / 2}" y="{y}" width="{w}" height="6" fill="#fff" opacity=".45"/>' for y in range(top + 170, bot, 22)) + f'<rect x="{cx}" y="{top + 150}" width="{w / 2}" height="{bot - top - 150}" fill="#000" opacity=".12"/>'
save("twins", 420, 900, tw(110, 120, 80, 900, "#9fb5b4") + tw(310, 120, 80, 900, "#9fb5b4") + '<rect x="160" y="500" width="100" height="26" fill="#8aa3a2"/>' + S("M168 560L210 526L252 560", "#8aa3a2", 9))
save("needle", 260, 1000, P("M112 330H148L160 1000H100Z", "#a9bcb8", None) + P("M130 20L138 210H122Z", "#a9bcb8", None) + P("M84 210H176L196 262C196 300 160 336 130 344C100 336 64 300 64 262Z", "#8fa7a4", None) + '<rect x="60" y="250" width="140" height="16" fill="#fff" opacity=".5"/>')
# rays behind the lantern
R0 = 620; save("rays", 1240, 1240, "".join(P(f"M{R0 + 210 * math.cos(a - .05):.0f} {R0 + 210 * math.sin(a - .05):.0f}L{R0 + q * math.cos(a - .055):.0f} {R0 + q * math.sin(a - .055):.0f}L{R0 + q * math.cos(a + .055):.0f} {R0 + q * math.sin(a + .055):.0f}L{R0 + 210 * math.cos(a + .05):.0f} {R0 + 210 * math.sin(a + .05):.0f}Z", c, None) for i in range(18) for a, q, c in [(i * math.pi / 9, 600 if i % 2 else 470, MUST if i % 2 else CREAM)]))
save("tram", 1500, 260, P("M40 60C60 24 110 14 160 14H1340C1390 14 1440 24 1460 60V214H40Z", CREAM, None) + f'<rect x="40" y="150" width="1420" height="34" fill="{RED}"/>' + "".join(f'<rect x="{k * 178 + 96}" y="52" width="{96 if k % 3 else 66}" height="{72 if k % 3 else 130}" rx="8" fill="#2c3b44"/>' for k in range(8)) + S("M516 18V212M994 18V212", INK, 9) + "".join(C(a, 226, 20, INK) for a in (150, 250, 420, 620, 720, 890, 1090, 1190, 1350)))
print(sorted(p.name for p in O.glob("*.svg")))
