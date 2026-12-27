#!/usr/bin/env python3
"""Draws every cut-out as SVG (the drawing helpers come from "All 110 of them"). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(40)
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
neck = lambda cx, sk=SK: P(f"M{cx - 36} 290H{cx + 36}V356C{cx + 18} 380 {cx - 18} 380 {cx - 36} 356Z", sk)
X = x = 350
def pants(cx, c, d, shoe=INK): return P(f"M{cx - 150} 700H{cx + 150}L{cx + 134} 940H{cx + 20}L{cx} 800L{cx - 20} 940H{cx - 134}Z", c) + "".join(P(f"M{a - 58} 946C{a - 56} 922 {a + 50} 922 {a + 52} 946L{a + 60} 1010H{a - 72}C{a - 72} 980 {a - 66} 960 {a - 58} 946Z", shoe) for a in (cx - 82, cx + 86)) + S(f"M{cx} 806V730", d, 8)
def shirt(cx, bot, c): return P(f"M{cx - 106} 358C{cx - 70} 334 {cx + 70} 334 {cx + 106} 358C{cx + 146} 372 {cx + 158} 402 {cx + 160} 440L{cx + 164} {bot}H{cx - 164}L{cx - 160} 440C{cx - 158} 402 {cx - 146} 372 {cx - 106} 358Z", c)
def arms2(cx, c, l, r, sk=SK, w=80):   # two arms out of a plain shirt: (elbow x, y, hand x, y)
    out = ""
    for s, (a, b, u, v) in ((-1, l), (1, r)): out += limb(f"M{(a + u) / 2:.0f} {(b + v) / 2:.0f}L{u} {v}", sk, 48) + limb(f"M{cx + s * 116} 420Q{a} {b} {(a + u) / 2:.0f} {(b + v) / 2:.0f}", c, w) + hand(u, v, sk)
    return out
sk1, sk2, sk3, sk4, sk5, sk6 = "#f3d7b6", "#e6b78f", "#d9a273", "#c98d5e", "#a86c42", "#7d4c2e"
grey = "#c9c6c0"
specs = lambda cx, c=INK: "".join(f'<circle cx="{cx + k * 46}" cy="194" r="36" fill="#fff" fill-opacity=".35" stroke="{c}" stroke-width="9"/>' for k in (-1, 1)) + S(f"M{cx - 12} 190q12 -10 24 0", c, 9)
def hair(kind, c):
    u, v = X - 1, X + 1
    top = P(f"M{X - 120} 200C{X - 132} 74 {X - 70} 36 {X} 36C{X + 70} 36 {X + 132} 74 {X + 120} 200C{X + 104} 150 {X + 80} 122 {X} 118C{X - 80} 122 {X - 104} 150 {X - 120} 200Z", c, None)
    if kind == "bob": return P(f"M{X} 28C{X - 104} 24 {X - 154} 96 {X - 148} 200C{X - 146} 260 {X - 150} 300 {X - 160} 326H{X + 160}C{X + 150} 300 {X + 146} 260 {X + 148} 200C{X + 154} 96 {X + 104} 24 {X} 28Z", c, None), top
    if kind == "long": return P(f"M{X} 26C{X - 112} 22 {X - 160} 100 {X - 152} 220C{X - 150} 320 {X - 176} 400 {X - 170} 450H{X + 170}C{X + 176} 400 {X + 150} 320 {X + 152} 220C{X + 160} 100 {X + 112} 22 {X} 26Z", c, None), top
    if kind == "bun": return C(X, 26, 50, c), top
    if kind == "short": return "", top
    if kind == "side": return "", sidehair.replace(HAIR, c) if False else P(f"M{X - 120} 196C{X - 134} 70 {X - 60} 30 {X + 20} 34C{X + 100} 38 {X + 132} 90 {X + 120} 196C{X + 108} 160 {X + 104} 140 {X + 92} 118C{X + 30} 140 {X - 40} 120 {X - 80} 96C{X - 100} 130 {X - 108} 160 {X - 120} 196Z", c, None)
    if kind == "curl": return "".join(C(X + 130 * math.cos(a), 156 + 122 * math.sin(a), 50, c) for a in [math.pi * (.9 + k * .15) for k in range(9)]), "".join(C(X + a, b, 40, c) for a, b in ((-70, 82), (-22, 62), (28, 62), (74, 84)))
    if kind == "spike": return "", P(f"M{X - 118} 180L{X - 140} 80L{X - 90} 100L{X - 80} 24L{X - 30} 78L{X} 6L{X + 36} 78L{X + 84} 24L{X + 92} 100L{X + 142} 82L{X + 118} 180C{X + 80} 128 {X - 80} 128 {X - 118} 180Z", c, None)
    if kind == "bald": return "", S(f"M{X - 108} 206C{X - 118} 176 {X - 116} 150 {X - 104} 130M{X + 108} 206C{X + 118} 176 {X + 116} 150 {X + 104} 130", c, 26)
    if kind == "tails": return C(X - 158, 170, 52, c) + C(X + 158, 170, 52, c) + C(X - 128, 130, 16, RED) + C(X + 128, 130, 16, RED), top
def scarf(c): return P(f"M{X} 26C{X - 118} 26 {X - 160} 110 {X - 146} 220C{X - 140} 320 {X - 190} 400 {X - 196} 470H{X + 196}C{X + 190} 400 {X + 140} 320 {X + 146} 220C{X + 160} 110 {X + 118} 26 {X} 26Z", c), P(f"M{X} 40C{X - 104} 40 {X - 134} 116 {X - 126} 206C{X - 118} 296 {X - 70} 350 {X} 356C{X + 70} 350 {X + 118} 296 {X + 126} 206C{X + 134} 116 {X + 104} 40 {X} 40ZM{X} 100C{X + 60} 100 {X + 96} 140 {X + 96} 204C{X + 96} 262 {X + 50} 302 {X} 302C{X - 50} 302 {X - 96} 262 {X - 96} 204C{X - 96} 140 {X - 60} 100 {X} 100Z", c, None, 'fill-rule="evenodd"')
def turban(c): return "", P(f"M{X - 132} 168C{X - 156} 40 {X - 60} -4 {X} -4C{X + 60} -4 {X + 156} 40 {X + 132} 168C{X + 80} 116 {X + 30} 100 {X} 96C{X - 30} 100 {X - 80} 116 {X - 132} 168Z", c, "o") + S(f"M{X} 96C{X - 60} 60 {X - 110} 70 {X - 136} 120M{X} 96C{X + 60} 60 {X + 110} 70 {X + 136} 120M{X - 20} 90C{X - 50} 30 {X - 80} 30 {X - 100} 44", "#000", 7, 'opacity=".25"')
def cap(c): return "", P(f"M{X - 124} 156C{X - 124} 40 {X + 124} 40 {X + 124} 156Z", c, "o") + P(f"M{X - 130} 146H{X + 176}C{X + 180} 172 {X + 150} 178 {X + 120} 172H{X - 130}Z", c) + S(f"M{X - 124} 152H{X + 124}", "#000", 6, 'opacity=".25"')

FL = lambda a, b, q, c, m=MUST: "".join(E(a + q * math.cos(k * 1.2566), b + q * math.sin(k * 1.2566), q * .62, q * .62, c) for k in range(5)) + C(a, b, q * .5, m)
def songkok(c="#1d2023"): return "", P(f"M{X - 120} 200C{X - 130} 120 {X - 108} 96 {X - 100} 96H{X + 100}C{X + 108} 96 {X + 130} 120 {X + 120} 200C{X + 108} 170 {X + 104} 156 {X + 98} 140H{X - 98}C{X - 104} 156 {X - 108} 170 {X - 120} 200Z", HAIR, None) + P(f"M{X - 114} 142C{X - 116} 90 {X - 108} 40 {X - 96} 14C{X - 40} -2 {X + 40} -2 {X + 96} 14C{X + 108} 40 {X + 116} 90 {X + 114} 142C{X + 60} 122 {X - 60} 122 {X - 114} 142Z", c) + S(f"M{X - 96} 18C{X - 40} 34 {X + 40} 34 {X + 96} 18", "#fff", 5, 'opacity=".22"')
feet = lambda sk, w=82: "".join(P(f"M{X + a - 52} 1010C{X + a - 58} 970 {X + a - 30} 950 {X + a} 950C{X + a + 30} 950 {X + a + 58} 970 {X + a + 52} 1010Z", sk) for a in (-w, w))
def melayu(c, sam, g, sk):   # baju melayu with a sampin
    s = feet(sk) + P(f"M{X - 148} 700H{X + 148}L{X + 132} 968H{X + 22}L{X} 800L{X - 22} 968H{X - 132}Z", c) + S(f"M{X} 806V730", "#000", 7, 'opacity=".25"') + shirt(X, 720, c)
    d = f"M{X - 168} 640C{X - 80} 664 {X + 80} 664 {X + 168} 640L{X + 176} 846C{X + 80} 870 {X - 80} 870 {X - 176} 846Z"; i = f"s{abs(hash((c, sam, g))) % 99999}{r.randrange(9999)}"
    s += f'<clipPath id="{i}"><path d="{d}"/></clipPath>' + P(d, sam, None) + f'<g clip-path="url(#{i})">' + "".join(S(f"M{X - 190 + k * 46} 630l240 240M{X - 190 + k * 46} 870l240 -240", g, 7, 'opacity=".9"') for k in range(-5, 9)) + "</g>" + f'<path d="{d}" fill="url(#v)"/>' + S(f"M{X - 172} 836C{X - 80} 860 {X + 80} 860 {X + 172} 836", g, 12)
    return s + P(f"M{X - 48} 336L{X} 352L{X + 48} 336L{X + 40} 368L{X} 386L{X - 40} 368Z", c) + "".join(C(X, y, 9, g) for y in (392, 440, 488, 536, 584))
def kurung(c, sk, pat, sk2=None):   # baju kurung: long blouse, long skirt
    s = feet(sk, 60) + P(f"M{X - 142} 780H{X + 142}L{X + 168} 984C{X + 80} 1000 {X - 80} 1000 {X - 168} 984Z", sk2 or c) + S(f"M{X - 60} 850L{X - 72} 980M{X + 60} 850L{X + 72} 980", "#000", 7, 'opacity=".2"')
    s += P(f"M{X - 106} 358C{X - 70} 334 {X + 70} 334 {X + 106} 358C{X + 146} 372 {X + 158} 402 {X + 160} 440L{X + 182} 838C{X + 80} 858 {X - 80} 858 {X - 182} 838L{X - 160} 440C{X - 158} 402 {X - 146} 372 {X - 106} 358Z", c)
    spots = [(-100, 470), (10, 520), (104, 456), (-60, 600), (90, 610), (-126, 700), (0, 700), (126, 740), (-60, 800), (56, 810)]
    s += "".join(FL(X + a, b, 21, pat) for a, b in spots) if pat else ""
    return s + S(f"M{X - 180} 832C{X - 80} 852 {X + 80} 852 {X + 180} 832", pat or MUST, 12)
def sari(c, blo, g, sk): return feet(sk, 60) + P(f"M{X - 142} 600H{X + 142}L{X + 172} 984C{X + 80} 1000 {X - 80} 1000 {X - 172} 984Z", c) + S(f"M{X - 170} 966C{X - 80} 984 {X + 80} 984 {X + 170} 966", g, 18) + "".join(S(f"M{X + a} 700L{X + a * 1.15:.0f} 960", "#000", 6, 'opacity=".2"') for a in (-70, -30, 10, 50)) + shirt(X, 620, blo) + P(f"M{X + 60} 344L{X + 128} 366L{X - 10} 660L{X - 158} 690L{X - 162} 590Z", c) + S(f"M{X + 128} 370L{X - 10} 660L{X - 156} 690", g, 14)
def kurta(c, g, sk): return feet(sk) + P(f"M{X - 128} 780H{X + 128}L{X + 118} 968H{X + 22}L{X} 860L{X - 22} 968H{X - 118}Z", CREAM) + P(f"M{X - 106} 358C{X - 70} 334 {X + 70} 334 {X + 106} 358C{X + 146} 372 {X + 158} 402 {X + 160} 440L{X + 176} 846C{X + 80} 862 {X - 80} 862 {X - 176} 846L{X - 160} 440C{X - 158} 402 {X - 146} 372 {X - 106} 358Z", c) + S(f"M{X} 366V600", g, 26) + "".join(C(X, y, 8, CREAM) for y in (400, 450, 500, 550)) + S(f"M{X - 174} 838C{X - 80} 854 {X + 80} 854 {X + 174} 838", g, 14)
def smart(c, p, sk): return feet(sk) + pants(X, p, "#000", sk) + shirt(X, 730, c) + P(f"M{X - 54} 342L{X} 400L{X + 54} 342L{X + 38} 328H{X - 38}Z", CREAM)

# what they bring --------------------------------------------------------------------------------------------------
def ketu(a, b, q=1., c="#6fb04a", d="#4d8a34"):   # one ketupat, woven
    i = f"k{r.randrange(10**8)}"; dd = "M0 -70L70 0L0 70L-70 0Z"
    w = "".join(P(f"M{-70 + 28 * m + 28 * n} {-70 - 28 * m + 28 * n + 70}l28 28l-28 28l-28 -28Z".replace("--", ""), "#9bd06c", None) for m in range(0) for n in range(0))
    cells = "".join(f'<path d="M0 -14L14 0L0 14L-14 0Z" transform="translate({(m - n) * 14} {(m + n - 4) * 14})" fill="{"#a8d878" if (m + n) % 2 else c}" stroke="{d}" stroke-width="2.5"/>' for m in range(5) for n in range(5))
    return f'<g transform="translate({a} {b}) scale({q})">' + S("M0 -66C-6 -110 -40 -120 -34 -150M0 -66C10 -110 34 -118 30 -146M-6 62C-20 100 -44 110 -40 150M6 62C16 104 40 112 34 156M0 66V140", d, 9) + cells + f'<path d="{dd}" fill="url(#o)" opacity=".5"/></g>'
def jar(a, b, q=1., k="#d59a4e", lid=RED): return f'<g transform="translate({a} {b}) scale({q})">' + P("M-62 -50H62C74 -30 74 60 62 84H-62C-74 60 -74 -30 -62 -50Z", "#e3f0ee", None, 'opacity=".95"') + "".join(C(u, v, 19, k, "o") for u, v in ((-38, 60), (0, 62), (38, 60), (-20, 28), (20, 28), (-40, -2), (0, -4), (40, -2), (-18, -30), (22, -30))) + P("M-70 -84H70V-46H-70Z", lid) + S("M-44 -20V50", "#fff", 9, 'opacity=".7"') + "</g>"
packet = lambda a, b, q=1., t=0: f'<g transform="translate({a} {b}) rotate({t}) scale({q})">' + P("M-48 -70H48V70H-48Z", "#2f9a5c") + S("M-38 -60H38V60H-38Z", MUST, 6) + P("M0 -30L30 0L0 30L-30 0Z", MUST, None) + P("M0 -14L14 0L0 14L-14 0Z", "#2f9a5c", None) + "</g>"
def tiffin(a, b, q=1.): return f'<g transform="translate({a} {b}) scale({q})">' + S("M-70 60V-96C-70 -140 70 -140 70 -96V60", "#7f8a8f", 13) + "".join(P(f"M-60 {v}H60V{v + 52}H-60Z", c) for v, c in ((-86, "#d7dcdc"), (-28, RED), (30, "#d7dcdc"))) + "</g>"
def durian(a, b, q=1.): return f'<g transform="translate({a} {b}) scale({q})">' + S("M0 -80V-116", BRONZE, 20) + P("M" + "L".join(f"{(92 if k % 2 else 70) * math.cos(k * math.pi / 13):.0f} {(100 if k % 2 else 78) * math.sin(k * math.pi / 13):.0f}" for k in range(26)) + "Z", "#8ba03c", "o") + "".join(P(f"M{u - 9} {v + 7}L{u} {v - 13}L{u + 9} {v + 7}Z", "#6d8029", None) for u, v in ((-34, -30), (4, -40), (38, -18), (-44, 12), (-8, 4), (28, 20), (-18, 44), (16, 52))) + "</g>"
def present(a, b, q=1., c=BLUE): return f'<g transform="translate({a} {b}) scale({q})">' + P("M-80 -56H80V70H-80Z", c) + P("M-14 -56H14V70H-14Z", MUST, None) + S("M0 -58C-60 -110 -70 -50 0 -58C60 -110 70 -50 0 -58", MUST, 12) + "</g>"
def balloon(a, b, c): return S(f"M{a} {b + 84}C{a - 20} {b + 160} {a + 24} {b + 220} {a} {b + 300}", INK, 5) + E(a, b, 72, 86, c, "o") + P(f"M{a - 12} {b + 96}L{a} {b + 80}L{a + 12} {b + 96}Z", c, None)

up = lambda s, c, sk: limb(f"M{X + s * 118} 430C{X + s * 178} 450 {X + s * 206} 400 {X + s * 200} 320", c, 74) + limb(f"M{X + s * 200} 312V262", sk, 44) + hand(X + s * 200, 236, sk) + "".join(S(f"M{X + s * 200 + a} 220V{b}", sk, 15) for a, b in ((-24, 196), (-8, 184), (9, 184), (25, 198)))
dn = lambda s, c, sk: limb(f"M{X + s * 118} 430C{X + s * 176} 480 {X + s * 186} 560 {X + s * 178} 640", c, 74) + hand(X + s * 178, 668, sk)
def carry(c, sk, item): return item + limb(f"M{X - 118} 430C{X - 196} 500 {X - 176} 600 {X - 96} 590", c, 74) + limb(f"M{X + 118} 430C{X + 196} 500 {X + 176} 600 {X + 96} 590", c, 74) + hand(X - 86, 588, sk) + hand(X + 86, 588, sk)
tache = lambda c: P(f"M{X} 236C{X - 22} 220 {X - 54} 226 {X - 66} 248C{X - 40} 254 {X - 18} 252 {X} 244C{X + 18} 252 {X + 40} 254 {X + 66} 248C{X + 54} 226 {X + 22} 220 {X} 236Z", c, None)

# all forty of them, one by one -------------------------------------------------------------------------------------
SKS = [sk1, "#efcda6", sk2, sk3, sk4, sk5, sk6]; GOLD = "#f2c14e"
MEL = [("#2f9a5c", "#1d5a3c"), ("#e4512b", "#7a2415"), ("#2f74c0", "#1d3f70"), ("#efb136", "#8a5a1a"), ("#b8477c", "#6d2347"), ("#3f9c93", "#1d5650"), ("#6d4a80", "#3c2549"), ("#59708f", "#2b3a5c"), ("#f0a7a0", "#a0453c"), ("#fbf6ea", "#8a6a3c")]
KUR = [("#b8477c", "#f7d0dc"), ("#3f9c93", "#fbf6ea"), ("#efb136", "#e4512b"), ("#6d4a80", "#f0a7a0"), ("#e4512b", "#fbf6ea"), ("#2f74c0", "#bfe0ea"), ("#f0a7a0", "#b8477c"), ("#5c8f4a", "#efe08a"), ("#7fb3a4", "#fbf6ea"), ("#c98544", "#fbf6ea")]
ITEMS = [lambda: ketu(X - 66, 520, .95) + ketu(X + 66, 520, .95) + ketu(X, 470, 1.0), lambda: jar(X, 500, 1.25), lambda: packet(X - 62, 500, 1.05, -14) + packet(X, 484, 1.1, 0) + packet(X + 62, 500, 1.05, 14), lambda: tiffin(X, 500, 1.15), lambda: durian(X, 490, 1.15), lambda: present(X, 500, 1.2), lambda: jar(X, 500, 1.25, "#5b3320", TEAL), lambda: present(X, 500, 1.2, "#b8477c")]
def guest(i):
    k = i % 4; n = i // 4; sk = SKS[(i * 3 + n) % 7]; back = front = extra = ""; m = ["joy", "smile", "joy", "smile", "smile"][i % 5]
    if k == 0: a, b = MEL[n]; body = melayu(a, b, GOLD, sk); arm = a; back, front = songkok(["#1d2023", "#1d2023", "#2b1d4a", "#16324a"][n % 4]); extra = tache(HAIR) if n in (1, 4, 7) else tache(grey) if n == 9 else ""
    elif k == 1: a, p = KUR[n]; body = kurung(a, sk, p); arm = a; back, front = scarf(["#fbf6ea", "#efb136", "#3f9c93", "#e4512b", "#f7d0dc", "#fbf6ea", "#6d4a80", "#efb136", "#b8477c", "#3f9c93"][n])
    elif k == 2:
        z = n % 3
        if z == 0: a, p = KUR[(n + 5) % 10]; body = kurung(a, sk, p); back, front = hair(["long", "bun", "bob", "curl"][n // 3], HAIR if n < 9 else grey); arm = a
        elif z == 1: a = ["#e4512b", "#2f74c0", "#efb136"][n // 3]; sk = [sk4, sk5, sk3][n // 3]; body = sari(a, "#6d4a80" if n != 4 else "#efb136", GOLD, sk); arm = "#6d4a80" if n != 4 else "#efb136"; back, front = hair(["long", "bun", "long"][n // 3], HAIR); extra = C(X, 146, 9, RED)
        else: a = ["#7fb3a4", "#b8477c", "#59708f"][n // 3]; sk = [sk1, sk1, sk2][n // 3]; body = smart(a, "#2b3a5c", sk); arm = a; back, front = hair(["bob", "bun", "tails"][n // 3], HAIR)
    else:
        z = n % 3
        if z == 0: a = ["#efb136", "#3f9c93", "#fbf6ea", "#b8477c"][n // 3]; sk = [sk5, sk4, sk5, sk6][n // 3]; body = kurta(a, GOLD if a != "#efb136" else RED, sk); arm = a; back, front = turban(["#e4512b", "#efb136", "#2f74c0", "#efb136"][n // 3]) if n % 2 == 0 else hair("side", HAIR); extra = tache(HAIR)
        elif z == 1: a = ["#2f74c0", "#e4512b", "#5c8f4a"][n // 3]; sk = [sk1, "#efcda6", sk2][n // 3]; body = smart(a, "#3a2f2a", sk); arm = a; back, front = hair(["spike", "side", "bald"][n // 3], HAIR if n < 7 else grey); extra = tache(grey) if n == 7 else ""
        else: a, b = MEL[(n + 3) % 10]; body = melayu(a, b, GOLD, sk); arm = a; back, front = songkok()
    p = (i * 5 + n) % 6   # the pose
    it = ITEMS[(i + n) % 8]()
    arms = {0: up(-1, arm, sk) + dn(1, arm, sk), 1: carry(arm, sk, it), 2: up(1, arm, sk) + dn(-1, arm, sk), 3: up(-1, arm, sk) + up(1, arm, sk), 4: carry(arm, sk, it), 5: dn(-1, arm, sk) + dn(1, arm, sk)}[p]
    if i in (6, 23): arms = up(1, arm, sk) + dn(-1, arm, sk); extra += balloon(X + 210, -10, RED if i == 6 else MUST)
    sp = specs(X, [INK, RED, "#3a2418"][n % 3]) if i in (1, 8, 14, 19, 27, 33, 38) else ""
    return back + body + (neck(X, sk) if k != 1 else "") + skull(X, sk) + face(X, m, 194, sk) + front + extra + sp + arms
CW, CH, K = 350, 580, .5
save("guests", CW * 8, CH * 5, "".join(f'<svg x="{(i % 8) * CW}" y="{(i // 8) * CH}" width="{CW}" height="{CH}" viewBox="0 -120 700 1160"><g>{guest(i)}</g></svg>' for i in range(40)))

# the host ------------------------------------------------------------------------------------------------------------
hb, hf = scarf(MUST); HC = "#3f9c93"
def host(mood, arms, before=""): return hb + kurung(HC, sk2, CREAM, "#2f7f77") + before + skull(X, sk2) + face(X, mood, 194) + hf + arms
def stoolp(a, b, q=1.): return f'<g transform="translate({a} {b}) scale({q})">' + S("M-74 -40L-96 150M74 -40L96 150M-30 -30L-38 140M30 -30L38 140", "#c23f1d", 24) + S("M-88 80H88", "#c23f1d", 16) + P("M-104 -74C-104 -96 104 -96 104 -74V-34H-104Z", RED) + E(0, -74, 104, 24, "#f07a56") + E(0, -74, 26, 8, "#a32f12") + "</g>"
save("host_stool", 860, 1060, host("worry", stoolp(660, 470, .95) + limb("M468 430C560 440 600 420 610 370", HC, 76) + hand(612, 392) + dn(-1, HC, sk2)), "0 -20 860 1060")
save("host_joy", 860, 1060, host("joy", up(-1, HC, sk2) + dn(1, HC, sk2)), "0 -20 860 1060")
ladle = S("M640 330L560 560", "#9aa2a5", 22) + E(652, 292, 62, 44, "#9aa2a5", "o") + E(652, 280, 50, 24, "#7a4422")
save("host_ladle", 860, 1060, host("joy", ladle + limb("M468 430C580 440 610 480 590 420", HC, 76) + hand(588, 440) + dn(-1, HC, sk2)), "0 -20 860 1060")
sweat = P("M196 96C176 130 170 150 190 160C214 156 212 130 196 96Z", "#8fcfe0", None)
save("host_oh", 860, 1060, host("worry", limb("M236 430C130 500 150 400 226 300", HC, 76) + hand(228, 290) + limb("M464 430C570 500 550 400 474 300", HC, 76) + hand(472, 290) + sweat), "0 -20 860 1060")
save("stool", 280, 300, stoolp(140, 110, 1.15))

# uncle, in the bathtub ------------------------------------------------------------------------------------------------
_, sf = songkok(); sat = lambda a, b, t: f'<g transform="translate({a} {b}) rotate({t})">' + S("M0 70V-110", "#d8b27a", 9) + "".join(P(f"M-22 {y}C-22 {y - 14} 22 {y - 14} 22 {y}V{y + 24}C22 {y + 36} -22 {y + 36} -22 {y + 24}Z", "#8e4a22") for y in (-100, -62, -24)) + "</g>"
bubs = "".join(f'<circle cx="{a}" cy="{b}" r="{q}" fill="#ffffff" fill-opacity=".9" stroke="#8fcfe0" stroke-width="6"/>' for a, b, q in ((210, 470, 40), (270, 490, 30), (590, 480, 38), (650, 470, 28), (150, 440, 24), (700, 420, 20), (330, 500, 24), (520, 500, 26)))
save("uncle_tub", 860, 860, f'<g transform="translate(80 60)">' + neck(X, sk3) + shirt(X, 560, sk3) + skull(X, sk3) + face(X, "joy", 194, sk3) + sf + tache(HAIR) + "</g>" + limb("M560 500C660 470 680 400 660 340", sk3, 66) + sat(676, 250, 12) + sat(640, 246, -10) + hand(660, 326, sk3) + limb("M300 500C200 480 190 420 210 380", sk3, 66) + ketu(204, 300, .8) + hand(212, 366, sk3) + bubs
     + P("M60 500H800C810 500 816 516 806 530H54C44 516 50 500 60 500Z", CREAM) + P("M76 530H784C790 660 740 760 640 770H220C120 760 70 660 76 530Z", "#f4f1ea") + S("M120 560C130 650 160 710 230 730", "#fff", 14) + "".join(P(f"M{a - 34} 762H{a + 34}L{a + 20} 830C{a + 10} 850 {a - 10} 850 {a - 20} 830Z", MUST) for a in (230, 630)) + S("M752 500V420C752 380 700 380 700 420", "#9aa2a5", 22), "0 -20 860 880")

# eighty shoes ----------------------------------------------------------------------------------------------------------
def sole(c): return P("M8 92C6 104 12 112 26 112H226C240 112 246 104 244 92Z", c)
def slip(st, so, ex=""): return P("M10 84C10 76 40 72 120 72C200 72 246 78 246 90C246 100 236 104 220 104H34C16 104 10 94 10 84Z", so) + S("M116 76C140 20 196 30 212 76M160 42L190 82", st, 16) + ex
def sneak(c, d, lace="#fff"): return sole("#fff") + P("M10 92C4 60 12 26 26 20C50 34 74 34 92 22C112 48 150 56 200 62C232 66 246 78 244 94Z", c) + P("M196 62C232 66 246 78 244 94H190C184 80 188 70 196 62Z", d) + S("M98 38l22 -8M116 50l20 -10M138 58l18 -12", lace, 7) + S("M30 60C60 74 90 74 120 92", d, 10)
def loaf(c, d): return sole(d) + P("M10 92C4 60 14 34 30 30C60 44 90 40 112 36C140 60 196 58 226 70C240 76 246 84 244 94Z", c) + P("M112 36C124 48 140 54 156 58L142 82C122 78 106 66 98 48Z", d, None) + S("M118 60h22", MUST, 8)
def heel(c, d): return P("M14 40C10 60 20 74 24 112H34C36 88 40 76 54 70Z", d) + P("M10 40C30 20 60 60 100 82C150 100 200 84 244 96C246 106 240 112 226 112H150C100 108 60 84 30 70C14 64 6 52 10 40Z", c) + S("M34 40C70 10 90 40 76 66", c, 11)
def croc(c, d): return P("M8 74C4 96 8 112 30 112H222C246 112 250 92 240 76C220 40 160 34 120 40C90 60 40 66 8 74Z", c) + "".join(E(a, b, 8, 7, d) for a, b in ((140, 62), (166, 58), (192, 64), (152, 82), (180, 80), (208, 84))) + S("M20 70C30 30 80 26 118 44", d, 14)
def boot(c, d): return sole(d) + P("M20 -60H110V20C140 46 210 46 236 70C246 80 246 88 244 94H12C10 40 22 0 20 -60Z", c) + S("M20 -40H110M20 -60H110", d, 10)
def bunny(c): return P("M10 80C6 104 20 112 40 112H210C240 112 250 90 236 70C214 44 160 48 120 56C80 40 14 50 10 80Z", c, "o") + S("M176 50C160 -10 186 -20 192 46M206 52C214 -4 240 0 222 60", c, 20) + C(206, 80, 7, INK) + C(230, 90, 8, RED)
SHOE = [slip("#2f74c0", "#f4f1ea"), sneak(RED, "#8e2a14"), slip("#5b3320", "#c98d5e"), loaf("#2b2422", "#0f0d0c"), heel("#b8477c", "#7a2650"), croc("#5c8f4a", "#3a6030"), sneak("#efb136", "#2f74c0", INK), bunny("#f0a7a0"), boot("#efb136", "#a86c12"), slip("#e4512b", "#1d2023"), loaf("#8e5426", "#4a2a12"), sneak("#fbf6ea", "#3f9c93", RED)]
save("shoes", 4 * 360, 3 * 250, "".join(f'<svg x="{(i % 4) * 360}" y="{(i // 4) * 250}" width="360" height="250" viewBox="0 0 360 250">' + f'<g transform="translate(74 70)">{s}</g>' + f'<g transform="translate(26 110)">{s}</g></svg>' for i, s in enumerate(SHOE)))

# rendang -----------------------------------------------------------------------------------------------------------------
def potb(c, d): return S("M110 330C40 320 40 420 112 410M650 330C720 320 720 420 648 410", "#59636a", 30) + P("M100 270H660L632 610C628 650 590 670 540 670H220C170 670 132 650 128 610Z", c) + P("M80 240H680V290H80Z", d)
lumps = lambda c, d, n=9: "".join(E(150 + k * 58, 236 - 16 * (k % 2) - 10 * math.sin(k), 48, 34, c if k % 3 else d, "o") for k in range(n))
steam = lambda c, o=.8: "".join(S(f"M{a} 150C{a - 50} 100 {a + 50} 70 {a} 10", c, 26, f'opacity="{o}"') for a in (250, 380, 510))
smoke = lambda c: "".join(C(a, b, q, c, "o") for a, b, q in ((300, 170, 66), (390, 120, 86), (480, 170, 64), (350, 60, 60), (450, 40, 54), (390, -20, 44)))
lab = lambda t, z: P("M190 380H570V540H190Z", CREAM, None) + f'<text x="380" y="{460 + z * .37:.0f}" font-family="Anton" font-size="{z}" text-anchor="middle" fill="{INK}">{t}</text>'
fire = "".join(P(f"M{a - 34} 236C{a - 50} 180 {a - 6} 170 {a} 110C{a + 30} 160 {a + 48} 180 {a + 34} 236Z", c, None) for a, c in ((210, RED), (300, MUST), (390, RED), (480, MUST), (560, RED)))
save("pot", 760, 700, steam("#ffffff") + lumps("#8a4f26", "#6b3a1a") + S("M160 226C240 214 300 236 380 222C460 212 540 236 600 224", "#c07a3a", 9, 'opacity=".7"') + potb("#8b979c", "#a9b4b8") + lab("RENDANG", 112))
save("pot27", 760, 800, smoke("#3a3a3c") + fire + lumps("#1b1817", "#2b2523") + potb("#4a4a4c", "#5c5c5e") + lab("2027", 132), "0 -90 760 800")
save("pot28", 760, 800, smoke("#8e9294") + lumps("#3a2417", "#4a2f1e") + potb("#6d7579", "#838c90") + lab("2028", 132), "0 -90 760 800")
drip = "".join(P(f"M{a - 26} 250C{a - 26} {b} {a + 26} {b} {a + 26} 250Z", "#b06a30", None) for a, b in ((150, 420), (250, 360), (360, 470), (470, 370), (590, 450)))
save("pot29", 760, 800, steam("#ffffff", .7) + E(380, 236, 280, 50, "#b06a30", "o") + potb("#8b979c", "#a9b4b8") + drip + lab("2029", 132), "0 -90 760 800")
star5 = lambda a, b, q: P("M" + "L".join(f"{a + (q if k % 2 == 0 else q * .45) * math.sin(k * math.pi / 5):.0f} {b - (q if k % 2 == 0 else q * .45) * math.cos(k * math.pi / 5):.0f}" for k in range(10)) + "Z", MUST, None)
save("pot30", 760, 800, steam("#ffffff") + lumps("#8a4f26", "#6b3a1a") + star5(170, 60, 60) + star5(380, 10, 80) + star5(590, 60, 60) + potb("#2f9a5c", "#3fb370") + lab("2030", 132), "0 -90 760 800")
save("ketupat", 200, 360, ketu(100, 180, 1.1)); save("lamp", 200, 420, S("M100 400V170", BRONZE, 24) + P("M50 150H150L136 200H64Z", MUST) + P("M100 40C132 90 132 130 100 148C68 130 68 90 100 40Z", RED, None) + P("M100 84C118 110 116 132 100 144C84 132 82 110 100 84Z", MUST, None) + P("M40 390H160V412H40Z", BRONZE))
def star(n, col, inner, txt, w=520, sz=120):
    q = 26; pts = [((w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.cos(k * math.pi / q)), (w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.sin(k * math.pi / q))) for k in range(2 * q)]
    save(n, w, w, P("M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in pts) + "Z", col, None) + f'<text x="{w / 2}" y="{w / 2 + sz * .37:.0f}" font-family="Anton" font-size="{sz}" text-anchor="middle" fill="{inner}">{txt}</text>')
star("st_knock", RED, CREAM, "KNOCK!", 520, 130); star("st_ding", MUST, INK, "DING!", 520, 150); star("st_beep", TEAL, CREAM, "TOO MANY!", 520, 96)
print(len(list(O.glob("*.svg"))), "drawn")
