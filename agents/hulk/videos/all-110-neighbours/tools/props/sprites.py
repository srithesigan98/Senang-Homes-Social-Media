#!/usr/bin/env python3
"""Draws every cut-out as SVG (helpers and the lead come from "What if nobody lived next door?"). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(111)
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

# biscuits ----------------------------------------------------------------------------------------------------------
def bisc(a, b, q=30, bite=False):
    s = C(a, b, q, "#d59a4e", "o") + "".join(C(a + q * u, b + q * v, q * .17, "#5b3320") for u, v in ((-.4, -.3), (.3, -.45), (.05, .1), (-.35, .4), (.45, .35)))
    return s + (C(a + q * .8, b - q * .75, q * .5, CREAM) if bite else "")
def plate(cx, cy, n, w=170):   # a plate with n biscuits piled on it
    pile = [(-92, -26), (-34, -30), (26, -30), (86, -26), (-62, -72), (-4, -76), (54, -72), (-32, -118), (26, -118), (-2, -160)]
    return E(cx, cy + 10, w, 34, "#8fb7bf") + E(cx, cy, w, 34, "#e8f1ee") + E(cx, cy - 4, w * .74, 22, "#bcd6d6") + "".join(bisc(cx + a, cy + b, 38) for a, b in pile[:n])

# the lead, going from door to door -----------------------------------------------------------------------------------
def tired(cx, y=192): return "".join(S(f"M{cx + k * 44 - 19} {y}h38", INK, 9) + S(f"M{cx + k * 44 - 16} {y + 18}q16 10 32 0", "#9b6b52", 6) for k in (-1, 1)) + S(f"M{cx - 26} {y + 66}q13 -12 26 0t26 0", "#7a2415", 9)
def bobt(cx): return (bob(cx, "worry").replace(face(cx, "worry"), tired(cx)) + S(f"M{cx - 96} 60L{cx - 150} 6M{cx - 40} 40L{cx - 52} -20M{cx + 40} 40L{cx + 70} -16M{cx + 104} 66L{cx + 160} 30M{cx - 140} 150L{cx - 196} 132M{cx + 140} 160L{cx + 196} 150", HAIR, 13))
save("me_plate", 860, 1040, legs(x) + sleeve(236, 420, 120, 400, 96, 250) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "smile") + sleeve(464, 430, 590, 560, 560, 640) + plate(600, 632, 10))
save("me_plate2", 860, 1040, legs(x) + sleeve(236, 420, 130, 520, 200, 640) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "worry") + sleeve(464, 430, 590, 560, 560, 640) + plate(600, 632, 3))
save("me_dead", 860, 760, "".join((neck(430), tee(430, 760), bib(430, 760), bobt(430), sleeve(316, 440, 170, 560, 150, 700), sleeve(544, 440, 690, 560, 710, 700))) + E(430, 26, 176, 30, "#8fb7bf") + E(430, 16, 176, 30, "#e8f1ee") + E(430, 13, 130, 19, "#bcd6d6") + C(400, 8, 9, "#d59a4e") + C(450, 14, 7, "#d59a4e"), "0 -40 860 800")
keyp = C(676, 330, 62, MUST, "o") + C(676, 330, 26, "#3a2a18") + P("M660 384H692V640H660Z", MUST) + P("M692 560H742V592H692ZM692 606H728V636H692Z", MUST)
save("me_key", 860, 1040, legs(x) + sleeve(236, 420, 130, 520, 200, 640) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "joy") + keyp + sleeve(464, 420, 580, 560, 672, 470))
save("me_float", 860, 640, E(430, 470, 330, 110, RED) + E(430, 440, 330, 110, CREAM) + "".join(P(f"M{430 + 330 * math.cos(a):.0f} {440 + 110 * math.sin(a):.0f}A330 110 0 0 1 {430 + 330 * math.cos(a + .39):.0f} {440 + 110 * math.sin(a + .39):.0f}L{430 + 170 * math.cos(a + .39):.0f} {430 + 50 * math.sin(a + .39):.0f}L{430 + 170 * math.cos(a):.0f} {430 + 50 * math.sin(a):.0f}Z", RED) for a in [k * .785 for k in range(8)]) + f'<g transform="translate(80 -30)">' + neck(x) + tee(x, 450) + bob(x, "joy") + "</g>" + sleeve(316, 400, 190, 420, 120, 440) + sleeve(544, 400, 670, 420, 740, 440))

# the ones behind the doors ----------------------------------------------------------------------------------------
sk1, sk2, sk3, sk4, sk5, sk6 = "#f3d7b6", "#e6b78f", "#d9a273", "#c98d5e", "#a86c42", "#7d4c2e"
grey = "#c9c6c0"
bun = C(x, 22, 54, grey, "o") + P(f"M{x - 124} 190C{x - 134} 70 {x - 70} 34 {x} 34C{x + 70} 34 {x + 134} 70 {x + 124} 190C{x + 100} 120 {x + 60} 104 {x} 104C{x - 60} 104 {x - 100} 120 {x - 124} 190Z", grey, None)
specs = lambda cx, c=INK: "".join(f'<circle cx="{cx + k * 46}" cy="194" r="36" fill="#fff" fill-opacity=".35" stroke="{c}" stroke-width="9"/>' for k in (-1, 1)) + S(f"M{cx - 12} 190q12 -10 24 0", c, 9)
ladle = S("M622 300L560 560", "#9aa2a5", 22) + E(636, 262, 62, 44, "#9aa2a5", "o") + E(636, 250, 50, 26, RED)
save("n_aunt", 800, 1080, pants(x, "#8a5a80", "#6d4366", RED) + limb("M464 430C560 440 600 470 590 400", "#7fb3a4", 80) + ladle + hand(588, 420, sk1) + neck(x, sk1) + shirt(x, 760, "#7fb3a4") + P(f"M{x - 80} 420H{x + 80}L{x + 130} 800H{x - 130}Z", CREAM) + S(f"M{x - 80} 424L{x - 70} 350M{x + 80} 424L{x + 70} 350", CREAM, 20) + C(x, 560, 44, RED) + C(x, 560, 18, MUST) + skull(x, sk1) + face(x, "joy", 194, sk1) + specs(x) + bun + limb("M236 430C170 500 160 560 190 620", "#7fb3a4", 78) + hand(196, 632, sk1), "0 -40 800 1080")
heart = lambda a, b, q=1: f'<path transform="translate({a} {b}) scale({q})" d="M0 22C-34 -2 -26 -26 -10 -24C-3 -23 0 -16 0 -12C0 -16 3 -23 10 -24C26 -26 34 -2 0 22Z" fill="{RED}"/>'
sidehair = P(f"M{x - 120} 196C{x - 134} 70 {x - 60} 30 {x + 20} 34C{x + 100} 38 {x + 132} 90 {x + 120} 196C{x + 108} 160 {x + 104} 140 {x + 92} 118C{x + 30} 140 {x - 40} 120 {x - 80} 96C{x - 100} 130 {x - 108} 160 {x - 120} 196Z", HAIR, None)
bare = "".join(limb(f"M{x + k * 74} 800V960", sk3, 62) + P(f"M{x + k * 74 - 56} 1010C{x + k * 74 - 54} 960 {x + k * 74 + 54} 960 {x + k * 74 + 56} 1010Z", "#9aa2a5") for k in (-1, 1))
boxers = P(f"M{x - 156} 690H{x + 156}L{x + 164} 846H{x + 12}L{x} 780L{x - 12} 846H{x - 164}Z", CREAM) + "".join(heart(x + a, b, .9) for a, b in ((-110, 740), (-60, 800), (-120, 822), (60, 744), (110, 800), (70, 826), (0, 722)))
headset = S(f"M{x - 118} 190C{x - 126} 20 {x + 126} 20 {x + 118} 190", INK, 20) + E(x - 122, 204, 28, 42, INK) + E(x + 122, 204, 28, 42, INK) + S(f"M{x - 122} 236C{x - 120} 290 {x - 80} 300 {x - 50} 286", INK, 10) + C(x - 46, 284, 14, INK)
save("n_zoom", 800, 1040, bare + boxers + neck(x, sk3) + shirt(x, 712, "#dfe9f3") + P(f"M{x - 60} 340L{x} 400L{x + 60} 340L{x + 40} 326H{x - 40}Z", "#fff") + P(f"M{x - 22} 392H{x + 22}L{x + 16} 430L{x + 34} 640L{x} 690L{x - 34} 640L{x - 16} 430Z", BLUE) + skull(x, sk3) + face(x, "worry", 194) + sidehair + headset + limb("M464 430C560 450 600 420 590 330", "#dfe9f3", 80) + hand(590, 306, sk3) + limb("M236 430C150 520 160 580 230 620", "#dfe9f3", 78) + f'<g transform="rotate(-6 260 640)">' + P("M150 590H360V740H150Z", "#59636a") + C(255, 664, 16, CREAM) + "</g>" + hand(236, 640, sk3))
# too tall: the door frame hides the head
longleg = "".join(limb(f"M{x + k * 72} 900V1300", sk2, 66) + S(f"M{x + k * 72} 1250V1330", CREAM, 70) + P(f"M{x + k * 72 - 66} 1400C{x + k * 72 - 60} 1340 {x + k * 72 + 60} 1340 {x + k * 72 + 66} 1400Z", RED) for k in (-1, 1))
ball = C(600, 800, 92, "#d9762c", "o") + S("M508 800H692M600 708V892M538 734C580 770 580 830 538 866M662 734C620 770 620 830 662 866", INK, 8)
save("n_tall", 800, 1420, longleg + P(f"M{x - 160} 760H{x + 160}L{x + 172} 1010H{x + 14}L{x} 900L{x - 14} 1010H{x - 172}Z", MUST) + neck(x, sk2) + P(f"M{x - 106} 352C{x - 70} 400 {x + 70} 400 {x + 106} 352L{x + 140} 380C{x + 130} 480 {x + 150} 520 {x + 156} 800H{x - 156}C{x - 150} 520 {x - 130} 480 {x - 140} 380Z", MUST) + f'<text x="{x}" y="660" font-family="Anton" font-size="200" text-anchor="middle" fill="{RED}">9</text>' + skull(x, sk2) + face(x, "smile", 194) + P(f"M{x - 116} 170C{x - 120} 60 {x + 120} 60 {x + 116} 170C{x + 90} 120 {x - 90} 120 {x - 116} 170Z", HAIR, None) + limb("M236 440C150 560 150 660 190 760", sk2, 66) + hand(194, 780, sk2) + ball + limb("M464 440C570 540 600 600 600 690", sk2, 66) + hand(602, 706, sk2))
capb = P(f"M{x - 138} 170C{x - 170} 20 {x - 60} -10 {x} -6C{x + 60} -10 {x + 170} 20 {x + 138} 170C{x + 90} 140 {x - 90} 140 {x - 138} 170Z", "#8fcfe0", "o") + "".join(C(x + a, b, 13, CREAM) for a, b in ((-80, 60), (-20, 30), (50, 50), (100, 100), (-110, 120), (0, 96), (-54, 110), (54, 112))) + S(f"M{x - 136} 168C{x - 90} 138 {x + 90} 138 {x + 136} 168", CREAM, 14)
duck = P("M560 560C540 480 620 470 640 520C690 500 720 540 700 590C690 640 580 640 560 560Z", MUST, "o") + C(590, 500, 46, MUST, "o") + C(578, 490, 8, INK) + P("M548 500L506 512L550 526Z", RED, None)
bub = "".join(f'<circle cx="{a}" cy="{b}" r="{q}" fill="#ffffff" fill-opacity=".8" stroke="#8fcfe0" stroke-width="6"/>' for a, b, q in ((120, 200, 34), (90, 300, 22), (640, 180, 40), (700, 280, 24), (160, 110, 18), (610, 90, 16)))
save("n_bath", 800, 1060, "".join(limb(f"M{x + k * 74} 840V960", sk2, 60) + P(f"M{x + k * 74 - 60} 1010C{x + k * 74 - 54} 960 {x + k * 74 + 54} 960 {x + k * 74 + 60} 1010Z", TEAL) for k in (-1, 1)) + neck(x, sk2) + shirt(x, 560, sk2) + P(f"M{x - 160} 480C{x - 80} 520 {x + 80} 520 {x + 160} 480L{x + 176} 870H{x - 176}Z", "#f0a7a0") + S(f"M{x - 160} 486C{x - 80} 526 {x + 80} 526 {x + 160} 486M{x - 172} 830H{x + 172}", CREAM, 14) + skull(x, sk2) + face(x, "smile", 200) + capb + bub + limb("M236 440C140 520 170 580 260 560", sk2, 66) + hand(276, 552, sk2) + limb("M464 440C560 520 560 540 580 570", sk2, 66) + duck + hand(590, 600, sk2), "0 -20 800 1060")
cat = P("M200 560C120 620 90 520 130 440C150 400 110 360 90 400C40 500 60 680 210 660Z", FUR) + P("M210 640C180 420 240 330 340 330C440 330 500 420 470 640Z", FUR, "o") + P("M250 660C240 520 440 520 430 660Z", CREAM) + P("M222 120L206 10L306 70ZM458 120L474 10L374 70Z", FUR) + P("M232 90L226 40L272 68ZM448 90L454 40L408 68Z", "#f0a7a0", None) + E(340, 180, 142, 124, FUR, "o") + E(340, 230, 74, 50, CREAM) + "".join(E(340 + k * 58, 170, 20, 28, INK) + C(340 + k * 58 - 6, 160, 7, "#fff") for k in (-1, 1)) + P("M326 204H354L340 220Z", RED, None) + S("M340 220V236M340 236q-18 20 -34 4M340 236q18 20 34 4", INK, 7) + S("M250 214L170 200M250 232L172 240M430 214L510 200M430 232L508 240", INK, 5) + S("M290 82V112M340 72V108M390 82V112", FURD, 14) + P("M340 330L270 296V364ZM340 330L410 296V364Z", RED) + C(340, 330, 16, MUST) + E(280, 652, 46, 26, CREAM) + E(400, 652, 46, 26, CREAM)
save("n_cat", 580, 700, cat)
save("bisc_box", 760, 620, P("M60 160H700V590H60Z", RED) + P("M60 160H700L650 60H110Z", "#c23f1d") + P("M90 250H670V470H90Z", CREAM, None) + f'<text x="380" y="420" font-family="Anton" font-size="150" text-anchor="middle" fill="{INK}">BISCUITS</text>' + bisc(180, 130, 60) + bisc(300, 110, 60) + bisc(430, 120, 60) + bisc(560, 112, 60) + bisc(240, 60, 56) + bisc(370, 50, 56) + bisc(500, 54, 56) + f'<text x="380" y="558" font-family="Anton" font-size="62" text-anchor="middle" fill="{CREAM}">FAMILY SIZE</text>')
save("sun", 520, 520, "".join(P(f"M260 260L{260 + 250 * math.cos(a - .1):.0f} {260 + 250 * math.sin(a - .1):.0f}L{260 + 250 * math.cos(a + .1):.0f} {260 + 250 * math.sin(a + .1):.0f}Z", MUST, None) for a in [k * math.pi / 8 for k in range(16)]) + C(260, 260, 170, MUST, "o") + eyes(260, 240, "joy") + mouth(260, 300, "smile"))
save("moon", 420, 420, C(210, 210, 200, "#f3ead2", "o") + C(150, 140, 26, "#ddd0ae") + C(280, 280, 36, "#ddd0ae") + C(120, 270, 18, "#ddd0ae") + S("M150 196h40M236 196h40", INK, 10) + S("M190 270q20 12 40 0", "#7a5230", 9))
def star(n, col, inner, txt, w=520, sz=120):
    q = 26; pts = [((w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.cos(k * math.pi / q)), (w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.sin(k * math.pi / q))) for k in range(2 * q)]
    save(n, w, w, P("M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in pts) + "Z", col, None) + f'<text x="{w / 2}" y="{w / 2 + sz * .37:.0f}" font-family="Anton" font-size="{sz}" text-anchor="middle" fill="{inner}">{txt}</text>')
star("st_hi", RED, CREAM, "HI!", 520, 190); star("st_meow", TEAL, CREAM, "MEOW", 520, 140); star("st_z", MUST, INK, "ZZZ", 520, 170)
bagp = lambda a, b, c, q=1: f'<g transform="translate({a} {b}) scale({q})">' + S("M-34 -70C-34 -120 34 -120 34 -70", INK, 10) + P("M-60 -74H60L70 70H-70Z", c) + "</g>"
save("shopper", 760, 1040, pants(x, "#2b3a5c", "#1d2a44", MUST) + limb("M236 430C170 520 160 600 170 690", RED, 78) + limb("M464 430C530 520 540 600 530 690", RED, 78) + neck(x, sk4) + shirt(x, 760, RED) + skull(x, sk4) + face(x, "joy", 196) + sidehair + hand(170, 700, sk4) + hand(530, 700, sk4) + bagp(150, 830, MUST, 1.35) + bagp(250, 850, TEAL, 1.1) + bagp(560, 830, BLUE, 1.35))

# all 110, one by one ------------------------------------------------------------------------------------------------
SKINS = [sk1, "#efcda6", sk2, sk3, sk4, sk5, sk6]; TOPS = ["#e4512b", "#efb136", "#3f9c93", "#2f74c0", "#5c8f4a", "#b8477c", "#59708f", "#f0a7a0", "#7fb3a4", "#dfe9f3", "#6d4a80", "#c98544"]; HAIRS = [HAIR, HAIR, HAIR, "#3b2418", "#5a3524", grey, "#8e8a84"]
X = 250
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
def bust(i):
    q = r.random; sk = SKINS[i % 7] if q() < .5 else r.choice(SKINS); c = r.choice(HAIRS); top = r.choice(TOPS); m = r.choice(["joy", "smile", "smile", "joy", "smile"]); k = i % 11
    KIND = ["bob", "short", "long", "curl", "side", "bun", "spike", "bald", "tails", "short", "side"][(i * 7 + i // 11) % 11]
    if k in (3, 8): back, front = scarf(r.choice(["#b8477c", "#3f9c93", "#efb136", "#6d4a80", "#2f74c0", "#fbf6ea", "#e4512b"]))
    elif k == 5 and i % 2: KIND = "turban"; back, front = turban(r.choice(["#e4512b", "#2f74c0", "#efb136"]))
    elif k == 9: back, front = cap(r.choice(["#e4512b", "#2f74c0", "#3f9c93", "#1d2023"]))
    else: back, front = hair(KIND, c)
    s = back + neck(X, sk) + shirt(X, 580, top); pat = r.randrange(5)
    if pat == 0: s += "".join(f'<rect x="{X - 150}" y="{y}" width="300" height="16" fill="{CREAM}" opacity=".85"/>' for y in range(400, 580, 44))
    elif pat == 1: s += "".join(C(X + a, b, 13, CREAM) for a, b in ((-90, 420), (-20, 450), (60, 410), (110, 480), (-120, 510), (-50, 540), (40, 530)))
    elif pat == 2: s += P(f"M{X - 50} 344L{X} 400L{X + 50} 344L{X + 36} 330H{X - 36}Z", CREAM)
    f = face(X, m, 194, sk); s += skull(X, sk) + (f if m == "joy" or q() < .8 else f) + front
    if k in (0, 7) or q() < .12: s += specs(X, r.choice([INK, RED, "#3a2418"]))
    if k not in (3, 8, 9, 0, 7) and KIND in ("short", "side", "bald", "turban"): s += P(f"M{X} 236C{X - 22} 220 {X - 54} 226 {X - 66} 248C{X - 40} 254 {X - 18} 252 {X} 244C{X + 18} 252 {X + 40} 254 {X + 66} 248C{X + 54} 226 {X + 22} 220 {X} 236Z", c, None) if q() < .6 else ""
    a = i % 4   # who waves with which arm
    up = lambda d: limb(f"M{X + d * 118} 430C{X + d * 178} 450 {X + d * 198} 400 {X + d * 190} 330", top, 74) + limb(f"M{X + d * 190} 320V270", sk, 44) + hand(X + d * 190, 240, sk) + S(f"M{X + d * 190 - 24} 222V196M{X + d * 190 - 8} 214V184M{X + d * 190 + 9} 214V184M{X + d * 190 + 25} 222V198", sk, 15)
    if a == 0: s += up(-1)
    elif a == 1: s += up(1)
    elif a == 2: s += up(-1) + up(1)
    elif i % 8 == 3: s += plate(X, 520, 4, 130) + hand(X - 120, 530, sk) + hand(X + 120, 530, sk)
    return s
CW, CH_, K = 250, 285, .48
save("crowd", CW * 11, CH_ * 10, "".join(f'<svg x="{(i % 11) * CW}" y="{(i // 11) * CH_}" width="{CW - 14}" height="{CH_ - 14}" viewBox="0 0 {(CW - 14) / K:.0f} {(CH_ - 14) / K:.0f}"><g transform="translate(-4 14)">{bust(i)}</g></svg>' for i in range(110)))
print(len(list(O.glob("*.svg"))), "drawn")
save("me_home", 860, 1040, legs(x) + sleeve(236, 420, 110, 440, 60, 290) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "joy") + sleeve(464, 430, 590, 560, 560, 640) + plate(600, 632, 1))
