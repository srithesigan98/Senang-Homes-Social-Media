#!/usr/bin/env python3
"""Draws every cut-out as SVG (the drawing helpers come from "55 Weekends"). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(7)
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

# faces and people ---------------------------------------------------------------------------------------------------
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
def pants(cx, c, d, shoe=INK): return P(f"M{cx - 150} 700H{cx + 150}L{cx + 134} 940H{cx + 20}L{cx} 800L{cx - 20} 940H{cx - 134}Z", c) + "".join(P(f"M{a - 58} 946C{a - 56} 922 {a + 50} 922 {a + 52} 946L{a + 60} 1010H{a - 72}C{a - 72} 980 {a - 66} 960 {a - 58} 946Z", shoe) for a in (cx - 82, cx + 86)) + S(f"M{cx} 806V730", d, 8)
def shirt(cx, bot, c): return P(f"M{cx - 106} 358C{cx - 70} 334 {cx + 70} 334 {cx + 106} 358C{cx + 146} 372 {cx + 158} 402 {cx + 160} 440L{cx + 164} {bot}H{cx - 164}L{cx - 160} 440C{cx - 158} 402 {cx - 146} 372 {cx - 106} 358Z", c)
def arms2(cx, c, l, r, sk=SK, w=80):   # two arms out of a plain shirt: (elbow x, y, hand x, y)
    out = ""
    for s, (a, b, u, v) in ((-1, l), (1, r)): out += limb(f"M{(a + u) / 2:.0f} {(b + v) / 2:.0f}L{u} {v}", sk, 48) + limb(f"M{cx + s * 116} 420Q{a} {b} {(a + u) / 2:.0f} {(b + v) / 2:.0f}", c, w) + hand(u, v, sk)
    return out


# the hero: a banana skin --------------------------------------------------------------------------------------------
YEL, YELD, PITH, BROWN = "#f2c230", "#c98f17", "#fdf3cf", "#6b4722"
x = 350
def curve(q, k): return [(1 - k) ** 3 * q[0][i] + 3 * k * (1 - k) ** 2 * q[1][i] + 3 * k * k * (1 - k) * q[2][i] + k ** 3 * q[3][i] for i in (0, 1)]
def flap(q, w0=96, w1=26, side=1):   # one strip of peel along a curve: yellow outside, pale inside, brown at the tip
    L, R_, M, I = [], [], [], []
    for n in range(15):
        k = n / 14; (a, b), (c, d) = curve(q, k), curve(q, k + .01); l = math.hypot(c - a, d - b) or 1; u, v = -(d - b) / l, (c - a) / l; w = (w0 + (w1 - w0) * k ** 1.3) / 2; j = side * (.1 - .5 * min(1, k * 2.2))
        L.append((a - u * w, b - v * w)); R_.append((a + u * w, b + v * w)); M.append((a + u * w * .1 * side, b + v * w * .1 * side)); I.append((a + u * w * 2 * j, b + v * w * 2 * j))
    pt = lambda A: "L".join(f"{a:.0f} {b:.0f}" for a, b in A); far = L if side > 0 else R_; tip = q[3]
    return P(f"M{pt(L)}L{pt(R_[::-1])}Z", YEL, "o") + P(f"M{pt(far)}L{pt(I[::-1])}Z", PITH, None) + S("M" + pt(I), YELD, 5, 'opacity=".8"') + C(tip[0], tip[1], w1 * .62, BROWN) + "".join(C(M[n][0] + 9 * side, M[n][1], r.uniform(4, 8), YELD) for n in (3, 6, 9))
def bface(m, cy=262):
    lx, ly = {"ready": (0, 2), "bored": (13, 4), "scream": (0, -6), "joy": (4, 0), "sleep": (0, 0), "wink": (0, 0), "cling": (9, 6)}[m]; e = ""
    for k in (-1, 1):
        a = x + k * 44
        if m == "sleep" or (m == "wink" and k == 1): e += S(f"M{a - 26} {cy + 4}q26 20 52 0", INK, 10); continue
        q = 38 if m in ("scream", "cling") else 32; e += C(a, cy, q, "#fff") + C(a + lx, cy + ly, 11 if m in ("scream", "cling") else 15, INK) + C(a + lx - 5, cy + ly - 6, 5, "#fff")
        if m in ("ready", "bored"): e += P(f"M{a - 38} {cy - 38}H{a + 38}V{cy - (8 if m == 'ready' else 2)}H{a - 38}Z", YEL, None) + S(f"M{a - 34} {cy - (8 if m == 'ready' else 2) - (k * 5 if m == 'ready' else 0)}L{a + 34} {cy - (8 if m == 'ready' else 2) + (k * 5 if m == 'ready' else 0)}", INK, 8)
    y = cy + 66; mth = {"ready": S(f"M{x - 34} {y}q40 24 70 -10", "#7a2415", 11), "bored": S(f"M{x - 26} {y + 4}h52", "#7a2415", 11), "sleep": E(x, y + 4, 13, 10, "#7a2415"),
        "scream": P(f"M{x - 42} {y - 14}C{x - 46} {y + 60} {x + 46} {y + 60} {x + 42} {y - 14}Z", "#7a2415", None) + E(x, y + 30, 22, 12, RED), "cling": S(f"M{x - 40} {y + 6}l16 -12l16 12l16 -12l16 12l16 -12", "#7a2415", 10),
        "joy": P(f"M{x - 52} {y - 16}C{x - 36} {y + 46} {x + 36} {y + 46} {x + 52} {y - 16}Z", "#7a2415", None) + P(f"M{x - 44} {y - 12}H{x + 44}L{x + 34} {y + 4}H{x - 34}Z", "#fff", None)}; mth["wink"] = mth["joy"]
    return e + mth[m] + E(x - 82, cy + 44, 18, 12, RED, None, 'opacity=".4"') + E(x + 82, cy + 44, 18, 12, RED, None, 'opacity=".4"')
trunk = P(f"M{x - 112} 230C{x - 116} 340 {x - 98} 420 {x - 104} 560C{x - 60} 600 {x + 60} 600 {x + 104} 560C{x + 98} 420 {x + 116} 340 {x + 112} 230C{x + 90} 150 {x - 90} 150 {x - 112} 230Z", YEL, "o") + S(f"M{x - 60} 420C{x - 66} 470 {x - 62} 520 {x - 66} 566M{x + 60} 420C{x + 66} 470 {x + 62} 520 {x + 66} 566M{x} 440V580", YELD, 7, 'opacity=".75"') + "".join(C(a, b, q, YELD) for a, b, q in ((x - 34, 470, 8), (x + 28, 500, 6), (x - 24, 530, 5), (x + 84, 450, 7)))
crown = P(f"M{x - 112} 236C{x - 104} 160 {x - 44} 130 {x - 24} 70L{x + 26} 62C{x + 40} 128 {x + 104} 160 {x + 112} 236Z", YEL, "o") + P(f"M{x - 26} 78L{x - 18} 18L{x + 22} 12L{x + 28} 70Z", BROWN) + S(f"M{x - 40} 150C{x - 30} 130 {x - 16} 110 {x - 14} 90M{x + 40} 150C{x + 32} 130 {x + 18} 110 {x + 16} 90", YELD, 7)
def lid(dx=0, dy=0, ry=1):   # an open crash helmet, number 70
    s = f"M{x - 158} 330C{x - 176} 130 {x - 96} 36 {x} 36C{x + 96} 36 {x + 176} 130 {x + 158} 330C{x + 150} 356 {x + 120} 356 {x + 112} 336C{x + 124} 250 {x + 116} 196 {x + 92} 188H{x - 92}C{x - 116} 196 {x - 124} 250 {x - 112} 336C{x - 120} 356 {x - 150} 356 {x - 158} 330Z"
    return P(s, RED, "o") + P(f"M{x - 34} 40C{x - 14} 34 {x + 14} 34 {x + 34} 40L{x + 40} 186H{x - 40}Z", CREAM, None) + S(f"M{x - 104} 190H{x + 104}", INK, 16) + C(x, 112, 52, INK) + f'<text x="{x}" y="138" font-family="Anton" font-size="66" text-anchor="middle" fill="{MUST}">70</text>' + S(f"M{x - 120} 120C{x - 110} 90 {x - 92} 74 {x - 74} 66", "#ffb59d", 12, 'opacity=".8"')
strap = S(f"M{x - 112} 330C{x - 90} 400 {x + 90} 400 {x + 112} 330", INK, 13)
back_lid = P(f"M{x - 150} 330C{x - 160} 140 {x - 90} 60 {x} 60C{x + 90} 60 {x + 160} 140 {x + 150} 330Z", "#7c2a18", None)
wool = P(f"M{x - 128} 196C{x - 132} 60 {x + 132} 60 {x + 128} 196Z", BLUE, "o") + "".join(P(f"M{x - 116 + i * 58} 150l29 -40l29 40l-29 40Z", MUST, None) for i in range(4)) + P(f"M{x - 142} 182H{x + 142}V236H{x - 142}Z", MUST) + "".join(S(f"M{x - 120 + i * 30} 190V228", "#c9861d", 7) for i in range(9)) + C(x, 72, 44, CREAM, "o")
f2 = lambda s, a, b, c, w0=96, w1=26, sd=None: flap(((x + s * 70, 500 if w0 < 100 else 540), (x + s * a[0], a[1]), (x + s * b[0], b[1]), (x + s * c[0], c[1])), w0, w1, sd or s)
def banana(n, mood, L, R_, la, ra, gear="lid", w=700, h=960, ex=""):
    legs_ = f2(-1, *la, w0=118, w1=34) + f2(1, *ra, w0=118, w1=34); A = f2(-1, *L) + f2(1, *R_)
    top = {"lid": back_lid + trunk + bface(mood) + strap + lid(), "bare": trunk + crown + bface(mood), "wool": trunk + crown + bface(mood) + wool}[gear]; save(n, w, h, legs_ + A + top + ex)
stand_ = ((96, 660), (70, 800), (170, 900)); hip = ((250, 440), (280, 640), (120, 600)); up = ((190, 470), (240, 330), (300, 130)); limp = ((190, 520), (230, 700), (250, 860)); fwd = ((190, 420), (230, 200), (190, 20)); trail = ((60, 680), (110, 800), (60, 940)); splay = ((160, 640), (250, 760), (310, 700))
banana("ban_ready", "ready", hip, hip, stand_, stand_); banana("ban_bored", "bored", ((210, 560), (230, 680), (170, 760)), hip, stand_, stand_); banana("ban_scream", "scream", up, up, splay, splay)
banana("ban_cling", "cling", fwd, fwd, trail, trail); banana("ban_fly", "joy", fwd, fwd, trail, trail); banana("ban_bare", "sleep", limp, limp, stand_, stand_, "bare"); banana("ban_wool", "joy", up, hip, stand_, stand_, "wool")
banana("ban_wink", "wink", hip, up, stand_, stand_); banana("ban_look", "joy", up, up, stand_, stand_)
save("helmet", 420, 420, f'<g transform="translate({210 - x} 20)">{back_lid}{lid()}</g>')

# the other passengers ------------------------------------------------------------------------------------------------
def dot(cx, cy, k=1., m="flat"): return "".join(C(cx + s * 34 * k, cy, 20 * k, "#fff") + C(cx + s * 34 * k + 5, cy + 3, 9 * k, INK) for s in (-1, 1)) + (S(f"M{cx - 18 * k} {cy + 40 * k}h{36 * k}", "#7a2415", 9 * k) if m == "flat" else E(cx, cy + 42 * k, 15 * k, 19 * k, "#7a2415"))
save("p_milk", 340, 460, P("M50 150H290V430H50Z", CREAM) + P("M50 150L90 70H250L290 150Z", "#d9e6e4") + P("M86 34H254V74H86Z", BLUE) + P("M50 330H290V430H50Z", BLUE) + '<text x="170" y="408" font-family="Anton" font-size="70" text-anchor="middle" fill="#fbf6ea">MILK</text>' + dot(170, 210, 1.1))
save("p_tea", 340, 460, S("M170 120C210 60 260 90 262 30", INK, 6) + P("M224 6H318V72H224Z", RED) + P("M100 120H240L286 190V430H54V190Z", "#e9dcc2") + P("M80 280H260V404H80Z", "#7a4a26") + dot(170, 210, 1.))
save("p_egg", 340, 400, P("M40 190L84 150L120 196L160 140L200 196L240 150L300 190C306 330 240 380 170 380C100 380 34 330 40 190Z", CREAM, "o") + dot(170, 262, 1.1, "o"))
save("p_fish", 380, 460, P("M190 20C290 40 300 160 262 190H118C80 160 90 40 190 20Z", "#9fc3cc", "o") + dot(190, 100, 1.1, "o") + S("M190 190V390", CREAM, 16) + S("M112 226H268M126 274H254M142 322H238", CREAM, 14) + P("M190 370L110 446H270Z", "#9fc3cc", "o"))

# people ----------------------------------------------------------------------------------------------------------------
grey = lambda c: c
cap = P(f"M{x - 92} 92C{x - 100} 40 {x + 100} 40 {x + 92} 92L{x + 74} 118H{x - 74}Z", "#fff") + S(f"M{x - 78} 100H{x + 78}", BLUE, 12)
sack = P("M560 560C500 600 490 720 540 760H660C710 720 700 600 640 560Z", INK, "o") + S("M556 556C580 540 620 540 644 556M576 548L560 506M624 548L640 506", INK, 18)
save("nurse", 760, 1040, P(f"M{x - 60} 860H{x - 20}V980H{x - 60}ZM{x + 20} 860H{x + 60}V980H{x + 20}Z", SK) + P(f"M{x - 84} 972H{x - 14}V1010H{x - 84}ZM{x + 14} 972H{x + 84}V1010H{x + 14}Z", "#fff") + P(f"M{x - 106} 358C{x - 70} 336 {x + 70} 336 {x + 106} 358C{x + 146} 380 {x + 150} 420 {x + 140} 520L{x + 190} 880H{x - 190}L{x - 140} 520C{x - 150} 420 {x - 146} 380 {x - 106} 358Z", "#9fc6d6") + P(f"M{x - 84} 420H{x + 84}L{x + 120} 860H{x - 120}Z", "#fff") + P(f"M{x - 96} 560H{x + 96}V590H{x - 96}Z", "#d9e6e4") + neck(x) + bob(x, "smile") + cap + arms2(x, "#9fc6d6", (120, 520, 180, 620), (590, 420, 600, 540)) + sack)
suit = "#28566e"; hair2 = P(f"M{x - 118} 190C{x - 132} 70 {x - 60} 36 {x + 10} 40C{x + 90} 40 {x + 130} 90 {x + 118} 190L{x + 96} 130C{x + 30} 140 {x - 40} 120 {x - 80} 104Z", HAIR, None)
grin = P(f"M{x - 60} 236C{x - 40} 300 {x + 40} 300 {x + 60} 236Z", "#fff", None) + S(f"M{x - 60} 236C{x - 40} 300 {x + 40} 300 {x + 60} 236ZM{x - 48} 256H{x + 48}M{x - 24} 240V282M{x} 240V288M{x + 24} 240V282", "#7a2415", 6)
save("agent", 860, 1040, pants(x, suit, "#1b3c4e") + neck(x, "#d9a273") + shirt(x, 760, suit) + P(f"M{x - 46} 344L{x} 560L{x + 46} 344Z", "#fff", None) + P(f"M{x - 16} 368H{x + 16}L{x + 26} 520L{x} 556L{x - 26} 520Z", RED) + S(f"M{x - 50} 346L{x - 8} 600M{x + 50} 346L{x + 8} 600", "#1b3c4e", 12) + skull(x, "#d9a273") + eyes(x, 186, "joy") + grin + hair2 + arms2(x, suit, (120, 520, 210, 640), (620, 500, 740, 380), "#d9a273") + P("M96 700l14 34l34 14l-34 14l-14 34l-14 -34l-34 -14l34 -14Z", MUST, None, 'opacity="0"'))
save("glint", 200, 200, P("M100 6L118 82L194 100L118 118L100 194L82 118L6 100L82 82Z", "#fff", None))
cld = "".join(E(a, b, q, q * .72, "#ffffff") for a, b, q in ((180, 210, 110), (330, 160, 140), (500, 190, 130), (650, 220, 100), (420, 240, 170)))
def burst(n, t, c, ink, sz, w=560): m = 26; pts = "L".join(f"{w / 2 + math.cos(i * math.pi / m) * (w * .48 if i % 2 else w * .38):.0f} {w / 2 + math.sin(i * math.pi / m) * (w * .4 if i % 2 else w * .3):.0f}" for i in range(2 * m)); save(n, w, w, P(f"M{pts}Z", c, None) + f'<text x="{w / 2}" y="{w / 2 + sz * .38:.0f}" font-family="Anton" font-size="{sz}" text-anchor="middle" fill="{ink}" transform="rotate(-6 {w / 2} {w / 2})">{t}</text>')
burst("st_honk", "HONK", MUST, INK, 130); burst("st_fwoop", "FWOOP!", RED, CREAM, 130); burst("st_plop", "PLOP", CREAM, INK, 130)

# the agent, once somebody asks ------------------------------------------------------------------------------------------
drops = "".join(P(f"M{a} {b}c-14 22 -20 30 0 34c20 -4 14 -12 0 -34Z", "#7fc6dd", None) for a, b in ((x - 138, 84), (x + 146, 120), (x + 118, 40)))
save("agent_oops", 860, 1040, pants(x, suit, "#1b3c4e") + neck(x, "#d9a273") + shirt(x, 760, suit) + P(f"M{x - 46} 344L{x} 560L{x + 46} 344Z", "#fff", None) + P(f"M{x - 16} 368H{x + 16}L{x + 26} 520L{x} 556L{x - 26} 520Z", RED) + S(f"M{x - 50} 346L{x - 8} 600M{x + 50} 346L{x + 8} 600", "#1b3c4e", 12) + skull(x, "#d9a273") + eyes(x, 192, "worry") + mouth(x, 246, "worry") + hair2 + drops + arms2(x, suit, (130, 540, 250, 660), (570, 540, 450, 660), "#d9a273"))

# the road -----------------------------------------------------------------------------------------------------------------
def head(cx, cy, m, hr, sk=SK): # a small driver
    b = S(f"M{cx - 26} {cy - 16}L{cx - 6} {cy - 8}M{cx + 34} {cy - 16}L{cx + 14} {cy - 8}", INK, 6) if m != "calm" else ""
    return C(cx, cy, 44, sk, "o") + P(f"M{cx - 46} {cy - 4}C{cx - 52} {cy - 62} {cx + 50} {cy - 64} {cx + 44} {cy - 8}C{cx + 20} {cy - 26} {cx - 20} {cy - 26} {cx - 46} {cy - 4}Z", hr, None) + C(cx - 8, cy + 2, 6, INK) + C(cx + 22, cy + 2, 6, INK) + b + (E(cx + 8, cy + 24, 13, 11, "#7a2415") if m == "yell" else S(f"M{cx - 6} {cy + 24}h28", "#7a2415", 6))
wheel = lambda cx, cy, q=50: C(cx, cy, q, INK, "o") + C(cx, cy, q * .5, "#c9cfd0", "o") + C(cx, cy, q * .16, INK)
glass = "#cfe8ee"
def car(n, c, m, hr, sk=SK, taxi=""):
    save(n, 640, 330, P("M40 250C30 190 60 160 130 150C170 80 220 50 330 50C430 50 470 100 505 150C570 156 606 186 604 250Z", c, "o") + P("M170 150C200 100 240 78 310 78V150Z", glass, None) + P("M332 78C420 78 446 112 470 150H332Z", glass, None) + '<g clip-path="url(#w)">' + head(400, 128, m, hr, sk) + '</g><clipPath id="w"><path d="M332 78C420 78 446 112 470 150H332Z"/></clipPath>'
         + S("M321 160V244M206 178h34M352 178h34", "#000", 7, 'opacity=".35"') + P("M572 176H604V206H580Z", "#fff3c4", None) + P("M38 180H66V210H36Z", RED if c != RED else "#ffd0c0", None) + P("M24 236H616V262H24Z", INK, None) + wheel(160, 262) + wheel(486, 262) + (P("M270 22H380V52H270Z", MUST) + f'<text x="325" y="47" font-family="Anton" font-size="26" text-anchor="middle" fill="{INK}">TAXI</text>' if taxi else ""))
car("car0", RED, "yell", HAIR); car("car1", BLUE, "mad", "#4a2a22", "#d9a273"); car("car2", MUST, "yell", "#c9a063", "#efcda6"); car("car3", CREAM, "mad", HAIR, SK, "y")
win = "".join(P(f"M{60 + i * 140} 70H{180 + i * 140}V170H{60 + i * 140}Z", glass, None) for i in range(5)); wh = "".join(head(118 + i * 140, 132, ("mad", "yell", "calm", "mad", "yell")[i], (HAIR, "#8b8f91", "#4a2a22", HAIR, "#c9a063")[i], (SK, "#efcda6", "#c98d5e", "#d9a273", SK)[i]) for i in range(5))
save("bus", 820, 400, P("M30 60C30 36 44 24 70 24H750C784 24 792 60 796 120L804 250V330H30Z", TEAL, "o") + win + f'<clipPath id="bw">{win.replace(chr(34) + glass, chr(34) + "#000")}</clipPath><g clip-path="url(#bw)">{wh}</g>' + P("M30 200H802V232H30Z", CREAM, None) + P("M768 262H804V296H772Z", "#fff3c4", None) + P("M20 316H810V342H20Z", INK, None) + wheel(180, 340, 54) + wheel(640, 340, 54))
save("truck", 1180, 520, P("M30 356H820V400H30Z", INK) + P("M60 330H800V360H60Z", "#59636a") + P("M820 130C820 96 836 84 866 84H1010C1050 84 1070 110 1086 160L1112 250C1136 262 1146 280 1146 310V400H820Z", RED, "o") + P("M880 126H1000C1026 126 1036 142 1046 170L1066 244H880Z", glass, None) + f'<clipPath id="tw"><path d="M880 126H1000C1026 126 1036 142 1046 170L1066 244H880Z"/></clipPath><g clip-path="url(#tw)">{head(968, 214, "calm", "#59708f", "#c98d5e")}</g>' + P("M1106 300H1146V336H1106Z", "#fff3c4", None) + S("M860 290h40", "#000", 9, 'opacity=".4"') + S("M790 340L700 190L560 150", MUST, 26) + S("M560 150v44", INK, 12) + wheel(190, 420, 70) + wheel(370, 420, 70) + wheel(970, 420, 70))
# the fan at the far end -----------------------------------------------------------------------------------------------
save("fan", 700, 700, C(350, 350, 320, "#59636a", "o") + C(350, 350, 272, INK) + "".join(C(350 + 296 * math.cos(a), 350 + 296 * math.sin(a), 11, "#c9cfd0") for a in [i * math.pi / 5 for i in range(10)]))
save("blade", 560, 560, "".join(f'<g transform="rotate({i * 72} 280 280)">' + P("M280 280C220 220 200 90 262 30C330 40 372 130 280 280Z", MUST if i % 2 else RED, "o") + "</g>" for i in range(5)) + C(280, 280, 52, CREAM, "o") + C(280, 280, 16, INK))
# Sweden, 1961 -----------------------------------------------------------------------------------------------------------
sw = "".join(P(f"M{a} {b}H{a + 96}V{b + 120}H{a}Z", CREAM, None) + P(f"M{a + 9} {b + 9}H{a + 87}V{b + 111}H{a + 9}Z", "#ffdf8a" if (a // 100 + b) % 3 else "#7fb0c4", None) + S(f"M{a + 48} {b + 9}V{b + 111}M{a + 9} {b + 58}H{a + 87}", CREAM, 7) + P(f"M{a - 8} {b + 118}H{a + 104}V{b + 134}H{a - 8}Z", "#fff", None) for b in (240, 430, 620) for a in (90, 240, 650, 800, 950) ) + "".join(P(f"M{a} {b}H{a + 96}V{b + 120}H{a}Z", CREAM, None) + P(f"M{a + 9} {b + 9}H{a + 87}V{b + 111}H{a + 9}Z", "#ffdf8a", None) + S(f"M{a + 48} {b + 9}V{b + 111}", CREAM, 7) for b in (240, 430) for a in (396, 510))
save("sjuk", 1140, 900, P("M40 200H1100V900H40Z", "#c9573a") + "".join(S(f"M40 {y}H1100", "#a8432b", 3, 'opacity=".5"') for y in range(216, 900, 18)) + P("M10 206L120 90H1020L1130 206Z", "#4b5560") + P("M0 214C60 150 90 92 130 84H1010C1050 92 1080 150 1140 214C1100 226 1060 200 1010 214C960 226 900 204 840 216C760 228 700 200 620 214C540 228 470 200 390 216C310 228 250 202 170 216C110 226 50 204 0 214Z", "#fff", "o") + sw + P("M420 640H720V900H420Z", CREAM) + P("M450 690H560V900H450ZM580 690H690V900H580Z", "#5d7f8c") + P("M400 620H740V652H400Z", "#fff") + P("M330 566H810V626H330Z", BLUE, None) + f'<text x="570" y="613" font-family="Anton" font-size="46" letter-spacing="6" text-anchor="middle" fill="{CREAM}">SJUKHUS</text>')
save("pine", 420, 640, P("M190 520H230V630H190Z", "#7d5232") + "".join(P(f"M210 {a}L{210 + w} {b}C{210 + w * .5:.0f} {b + 20} {210 - w * .5:.0f} {b + 20} {210 - w} {b}Z", "#3f6d58", "v") + P(f"M210 {a}L{210 + w * .62:.0f} {a + (b - a) * .62:.0f}C{210 + w * .3:.0f} {a + (b - a) * .5:.0f} {210 + w * .1:.0f} {a + (b - a) * .72:.0f} 210 {a + (b - a) * .56:.0f}C{210 - w * .2:.0f} {a + (b - a) * .74:.0f} {210 - w * .4:.0f} {a + (b - a) * .5:.0f} {210 - w * .62:.0f} {a + (b - a) * .62:.0f}Z", "#fff", None) for a, b, w in ((330, 540, 190), (190, 400, 150), (40, 250, 105))))
save("flag", 520, 340, P("M10 20C120 -6 220 60 330 30C400 10 460 20 510 30V320C460 306 400 300 330 320C220 350 120 286 10 312Z", BLUE) + P("M10 140C120 116 220 180 330 150C400 132 460 140 510 150V210C460 200 400 192 330 210C220 240 120 176 10 200Z", MUST, None) + P("M150 6C180 14 204 24 226 32V336C204 332 180 322 150 314Z", MUST, None) + P("M10 20C120 -6 220 60 330 30C400 10 460 20 510 30V320C460 306 400 300 330 320C220 350 120 286 10 312Z", "url(#v)", None, 'opacity=".5"'))
# the show gallery -------------------------------------------------------------------------------------------------------
pil = lambda a: P(f"M{a} 150H{a + 90}V940H{a}Z", "#fff6e2") + S(f"M{a + 24} 160V930M{a + 46} 160V930M{a + 68} 160V930", "#d9c79f", 6) + P(f"M{a - 20} 116H{a + 110}V156H{a - 20}Z", MUST) + P(f"M{a - 20} 930H{a + 110}V980H{a - 20}Z", MUST)
arch = P("M400 940V430C400 250 800 250 800 430V940Z", "#28566e") + S("M400 940V430C400 250 800 250 800 430V940", MUST, 22) + "".join(S(f"M600 640L{600 + 190 * math.cos(a):.0f} {640 - 260 * math.sin(a):.0f}", "#3f7893", 10) for a in [i * math.pi / 8 for i in range(9)]) + C(600, 640, 46, MUST, "o")
drape = lambda a, s: P(f"M{a} 90C{a + s * 30} 400 {a + s * 10} 620 {a + s * 70} 700C{a + s * 40} 760 {a + s * 40} 860 {a + s * 50} 950H{a - s * 90}V90Z", RED, "o") + S(f"M{a - s * 40} 100C{a - s * 20} 400 {a - s * 40} 620 {a - s * 30} 940M{a - s * 10} 100C{a + s * 6} 400 {a - s * 10} 620 {a + s * 20} 940", "#a5341a", 9) + P(f"M{a - s * 90} 680H{a + s * 72}V716H{a - s * 90}Z", MUST)
save("lobby", 1200, 980, P("M0 60H1200V980H0Z", "#f3dcae") + "".join(S(f"M{a} 100V940", "#e6c98d", 5) for a in range(60, 1200, 60)) + arch + pil(280) + pil(830) + drape(110, 1) + drape(1090, -1) + P("M0 60H1200V112H0Z", MUST) + P("M0 112H1200V126H0Z", "#c9861d", None))
save("sofa", 900, 420, P("M90 60C90 20 130 10 170 10H730C770 10 810 20 810 60V300H90Z", RED, "o") + "".join(C(a, b, 9, "#a5341a") for a in range(170, 800, 80) for b in (70, 130)) + P("M20 170C20 120 130 120 130 170V230H770V170C770 120 880 120 880 170V340H20Z", "#cf4524", "o") + P("M140 200H446V270H140ZM454 200H760V270H454Z", "#ef6a45") + S("M80 344V400M820 344V400", MUST, 24))
save("lamp", 560, 420, S("M280 0V90", INK, 10) + "".join(P(f"M{280 + a - 26} {b}L{280 + a} {b + 70}L{280 + a + 26} {b}Z", "#dff2f7") for a, b in ((-210, 190), (-140, 220), (-70, 236), (0, 242), (70, 236), (140, 220), (210, 190), (-110, 300), (0, 326), (110, 300), (-55, 312), (55, 312))) + P("M40 150C40 90 520 90 520 150L500 196H60Z", MUST, "o") + P("M130 246H430L410 306H150Z", MUST, "o") + "".join(P(f"M{a - 9} 96H{a + 9}V140H{a - 9}Z", CREAM) + E(a, 78, 9, 18, "#ffdf8a") for a in range(80, 520, 80)))
print(len(list(O.glob("*.svg"))), "drawn")
