#!/usr/bin/env python3
"""Draws every cut-out as SVG (the lead's drawing helpers come from "55 Weekends"). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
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

# her, in bed and out of it ---------------------------------------------------------------------------------------
for n, m in (("me_grump", "sulk"), ("me_worry", "worry"), ("me_calm", "joy")):
    save(n, 700, 640, neck(x) + tee(x, 640) + bob(x, m) + (plug(x) if m != "joy" else "") + sleeve(236, 430, 140, 560, 250, 610) + sleeve(464, 430, 560, 560, 450, 610))
save("me_slide", 760, 1040, legs(x) + sleeve(236, 420, 110, 440, 40, 290) + sleeve(464, 420, 600, 440, 664, 290) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "smile"))
save("me_tada", 760, 1040, legs(x) + sleeve(236, 420, 130, 520, 200, 640) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "joy") + sleeve(464, 420, 590, 500, 700, 420))
book = P("M196 560L350 590L504 560V700L350 730L196 700Z", TEAL) + P("M210 566L350 594V716L210 690Z", CREAM) + P("M490 566L350 594V716L490 690Z", CREAM) + S("M232 596L328 616M232 622L328 642M232 648L328 668M468 596L372 616M468 622L372 642M468 648L372 668", "#a99f8b", 7)
save("me_read", 700, 760, neck(x) + tee(x, 760) + bib(x, 760) + bob(x, "joy") + book + sleeve(236, 430, 120, 600, 200, 660) + sleeve(464, 430, 580, 600, 500, 660))
save("me_plug", 700, 720, sleeve(236, 430, 130, 560, 190, 700) + sleeve(464, 430, 570, 560, 510, 700) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "sulk"))
save("me_free", 900, 720, neck(450) + tee(450, 720) + bib(450, 720) + bob(450, "smile") + sleeve(336, 430, 180, 470, 120, 270) + sleeve(564, 430, 720, 470, 780, 270), "0 0 900 720")
save("puff", 200, 190, puffs(100, 98, 1.55))
save("me_ear", 760, 720, sleeve(236, 430, 130, 560, 210, 690) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "joy") + sleeve(464, 430, 640, 420, 516, 236) + S("M560 130q46 30 46 78M600 92q70 46 70 118", MUST, 14))

# the ones next door ----------------------------------------------------------------------------------------------
sk3, sk4, sk5, skb = "#efcda6", "#d9a273", "#e6b78f", "#c98d5e"
helmet = P(f"M{x - 128} 128C{x - 124} 20 {x + 124} 20 {x + 128} 128Z", MUST, "o") + P(f"M{x - 158} 120H{x + 158}V146H{x - 158}Z", MUST) + P(f"M{x - 20} 30H{x + 20}V122H{x - 20}Z", "#d9961f", None)
goggles = "".join(C(x + k * 48, 196, 42, INK) + C(x + k * 48, 196, 30, "#bfe0ea", "o") + C(x + k * 48 + 8, 200, 10, INK) for k in (-1, 1)) + S(f"M{x - 104} 192H{x - 92}M{x + 92} 192H{x + 104}", INK, 18)
tache = P(f"M{x} 244C{x - 26} 226 {x - 66} 236 {x - 80} 262C{x - 50} 268 {x - 24} 268 {x} 256C{x + 24} 268 {x + 50} 268 {x + 80} 262C{x + 66} 236 {x + 26} 226 {x} 244Z", HAIR, None)
teeth = P(f"M{x - 34} 270H{x + 34}V292H{x - 34}Z", "#fff", None) + S(f"M{x - 34} 270H{x + 34}V292H{x - 34}ZM{x - 12} 270V292M{x + 12} 270V292", "#7a2415", 6)
drill = P("M520 430H700C720 430 730 446 730 470S720 510 700 510H520Z", RED) + P("M556 506H626L608 640H540Z", RED) + P("M534 632H620V676H534Z", INK) + P("M728 446H770V494H728Z", INK) + P("M770 458H800V482H770Z", "#9aa2a5") + S("M560 452H680", "#ff9a72", 8) + S("M600 520V560", INK, 14)
save("nb_drill", 860, 1040, pants(x, "#3d4f7a", "#2b3a5c") + neck(x, sk3) + shirt(x, 720, "#59708f") + S(f"M{x - 60} 360V720M{x + 60} 360V720", MUST, 26) + skull(x, sk3) + helmet + goggles + tache + teeth + drill + limb("M234 430C190 560 300 640 420 610", "#59708f", 78) + limb("M420 610L540 580", sk3, 46) + hand(566, 574, sk3) + limb("M464 430C520 470 520 440 560 420", "#59708f", 78) + hand(600, 424, sk3))
perm = "".join(C(x + 128 * math.cos(a) * 1.05, 150 + 118 * math.sin(a), 52, "#4a2a22", "o") for a in [math.pi * (.94 + k * .1413) for k in range(9)]) + "".join(C(x + a, b, 42, "#4a2a22", "o") for a, b in ((-60, 74), (0, 62), (60, 74)))
sing = P(f"M{x - 40} 238C{x - 40} 206 {x + 40} 206 {x + 40} 238C{x + 40} 300 {x - 40} 300 {x - 40} 238Z", "#7a2415", None) + P(f"M{x - 28} 222H{x + 28}L{x + 24} 234H{x - 24}Z", "#fff", None) + E(x, 280, 22, 12, RED)
floral = "".join(C(x + a, b, 15, c) + C(x + a, b, 6, MUST) for a, b, c in ((-96, 440, CREAM), (-30, 520, CREAM), (70, 460, CREAM), (110, 580, CREAM), (-110, 600, CREAM), (0, 640, CREAM), (-60, 700, CREAM), (80, 690, CREAM), (30, 410, CREAM)))
micro = S("M210 330L158 420", INK, 30) + C(222, 300, 34, "#59636a", "o") + S("M200 286L244 316M196 306L232 330", "#9aa2a5", 5)
save("nb_sing", 760, 1040, pants(x, "#6d4a80", "#533762", RED) + limb("M464 430C560 400 610 330 640 230", "#b8477c", 80) + hand(650, 204, sk4) + neck(x, sk4) + shirt(x, 760, "#b8477c") + floral + perm + skull(x, sk4) + S(f"M{x - 66} 190q20 -22 42 0M{x + 24} 190q20 -22 42 0", INK, 9) + S(f"M{x - 72} 158L{x - 24} 146M{x + 72} 158L{x + 24} 146", "#4a2a22", 10) + E(x - 74, 232, 20, 13, RED, None, 'opacity=".5"') + E(x + 74, 232, 20, 13, RED, None, 'opacity=".5"') + sing + C(x - 112, 262, 12, MUST) + C(x + 112, 262, 12, MUST) + micro + limb("M236 430C130 520 110 520 160 440", "#b8477c", 78) + hand(166, 412, sk4))
singlet = P(f"M{x - 92} 344C{x - 70} 420 {x + 70} 420 {x + 92} 344C{x + 112} 420 {x + 140} 470 {x + 146} 520L{x + 150} 720H{x - 150}L{x - 146} 520C{x - 140} 470 {x - 112} 420 {x - 92} 344Z", CREAM)
bald = S(f"M{x - 106} 200C{x - 116} 170 {x - 112} 140 {x - 100} 120M{x + 106} 200C{x + 116} 170 {x + 112} 140 {x + 100} 120", HAIR, 30) + S(f"M{x - 60} 86C{x - 20} 66 {x + 20} 66 {x + 56} 84", HAIR, 9)
save("nb_move", 760, 720, shirt(x, 720, sk5) + singlet + neck(x, sk5) + skull(x, sk5) + bald + S(f"M{x - 62} 190h36M{x + 26} 190h36", INK, 11) + S(f"M{x - 74} 164L{x - 26} 176M{x + 74} 164L{x + 26} 176", HAIR, 12) + S(f"M{x - 36} 262h72", "#7a2415", 11) + S(f"M{x - 32} 250V274M{x} 250V274M{x + 32} 250V274", "#7a2415", 6) + "".join(P(f"M{a} {b}c-14 22 -20 30 0 34c20 -4 14 -12 0 -34Z", "#7fc6dd", None) for a, b in ((x - 140, 90), (x + 146, 110), (x + 120, 50))) + limb("M206 440C110 540 90 600 130 660", sk5, 70) + limb("M494 440C590 540 610 600 570 660", sk5, 70) + hand(136, 672, sk5) + hand(564, 672, sk5))
# the boy upstairs, flat on his tummy at the edge, with a bag of marbles
mop = P(f"M{x - 122} 190C{x - 140} 60 {x - 60} 30 {x} 36C{x + 60} 30 {x + 140} 60 {x + 122} 190L{x + 90} 120L{x + 50} 156L{x + 10} 112L{x - 34} 156L{x - 78} 116Z", HAIR, None)
bagm = P("M560 330C500 380 490 470 540 500H680C730 470 720 380 660 330Z", TEAL, "o") + S("M556 336H664", CREAM, 16) + C(582, 318, 20, RED, "o") + C(616, 304, 22, MUST, "o") + C(648, 320, 19, BLUE, "o")
save("nb_boy", 780, 520, shirt(x, 520, MUST) + S("M196 470H504", RED, 26) + neck(x, skb) + skull(x, skb) + C(x - 112, 200, 22, skb) + C(x + 112, 200, 22, skb) + mop + "".join(E(x + k * 44, 200, 12, 16, INK) + C(x + k * 44 - 4, 194, 5, "#fff") for k in (-1, 1)) + mouth(x, 248, "smile") + P(f"M{x - 9} 246H{x + 9}V260H{x - 9}Z", INK, None) + limb("M206 420C120 440 110 470 130 490", MUST, 74) + hand(140, 496, skb) + limb("M494 420C560 420 560 420 580 400", MUST, 70) + bagm + hand(584, 420, skb))

# props -----------------------------------------------------------------------------------------------------------
def star(n, col, inner, txt, w=520, sz=120):
    q = 26; pts = [((w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.cos(k * math.pi / q)), (w / 2 + (.49 if k % 2 == 0 else .36) * w * (1 + .1 * r.uniform(-1, 1)) * math.sin(k * math.pi / q))) for k in range(2 * q)]
    save(n, w, w, P("M" + "L".join(f"{a:.0f} {b:.0f}" for a, b in pts) + "Z", col, None) + f'<text x="{w / 2}" y="{w / 2 + sz * .37:.0f}" font-family="Anton" font-size="{sz}" text-anchor="middle" fill="{inner}">{txt}</text>')
star("st_drr", MUST, INK, "DRRRR", 520, 124); star("st_tok", RED, CREAM, "TOK!", 520, 150); star("st_scr", TEAL, CREAM, "SKRRRT", 560, 124)
save("note1", 200, 260, S("M120 200V40L176 70", INK, 20) + E(88, 208, 40, 30, INK)); save("note2", 280, 260, S("M90 210V50L230 26V186", INK, 20) + S("M90 66L230 42", INK, 34) + E(62, 214, 36, 28, INK) + E(202, 190, 36, 28, INK))
save("cloud", 900, 360, "".join(C(a, b, q, CREAM) for a, b, q in ((180, 230, 110), (330, 160, 140), (510, 150, 140), (680, 220, 118))) + f'<rect x="170" y="230" width="520" height="110" rx="55" fill="{CREAM}"/>')
# a branch of cotton: Malay "kapas"
leaf = lambda a, b, k, c=LEAF: f'<g transform="translate({a} {b}) rotate({k})">' + P("M0 0C-90 -40 -110 -130 -60 -190C-40 -160 -20 -150 0 -230C20 -150 40 -160 60 -190C110 -130 90 -40 0 0Z", c) + S("M0 -6V-180M0 -60L-52 -140M0 -60L52 -140", "#3c6b30", 7) + "</g>"
boll = lambda a, b, q: puffs(a, b, q * 2.6) + "".join(f'<g transform="translate({a} {b + 62 * q:.0f}) rotate({k})">' + P(f"M0 0C{-30 * q:.0f} {-34 * q:.0f} {-26 * q:.0f} {-90 * q:.0f} 0 {-124 * q:.0f}C{26 * q:.0f} {-90 * q:.0f} {30 * q:.0f} {-34 * q:.0f} 0 0Z", BRONZE) + "</g>" for k in (-64, -22, 22, 64))
save("cotton", 900, 1240, S("M470 1230C480 980 440 800 450 560M456 900C380 800 300 760 250 690M452 740C540 660 620 620 660 520", "#7a5230", 26) + leaf(470, 1030, 64) + leaf(440, 1010, -74, "#4d7f3c") + leaf(520, 660, 82) + boll(450, 330, 1.7) + boll(226, 600, 1.25) + boll(684, 420, 1.3))
# one storey of the towers, simplified from the developer's picture: pale walls, dark bands, a stack of balconies up the middle
def storey(n, w, h, bays):
    s = f'<rect width="{w}" height="{h}" fill="#efe7d6"/>'
    for a, b, k in bays:
        u, v = a * w, (b - a) * w
        if k == "b": s += f'<rect x="{u:.0f}" y="24" width="{v:.0f}" height="{h - 24}" fill="#3a3330"/><rect x="{u + 14:.0f}" y="44" width="{v - 28:.0f}" height="{h - 110}" fill="#f8cf6c"/><rect x="{u + v * .46:.0f}" y="44" width="12" height="{h - 110}" fill="#3a3330"/><rect x="{u - 6:.0f}" y="{h - 86}" width="{v + 12:.0f}" height="70" fill="#d9e6e4" opacity=".92"/>' + S(f"M{u - 6:.0f} {h - 88}H{u + v + 6:.0f}", INK, 9)
        elif k == "l": s += f'<rect x="{u:.0f}" y="34" width="{v:.0f}" height="{h - 60}" fill="#8a5a3c"/>' + "".join(f'<rect x="{u + q * 22 + 6:.0f}" y="34" width="8" height="{h - 60}" fill="#5f3a25"/>' for q in range(int(v / 22)))
        else:
            c = {"w": "#8fb7bf", "y": "#f8cf6c", "d": "#4b6670"}[k]; s += f'<rect x="{u:.0f}" y="46" width="{v:.0f}" height="{h - 96}" fill="{c}"/>' + f'<rect x="{u + v / 2 - 5:.0f}" y="46" width="10" height="{h - 96}" fill="#efe7d6"/><rect x="{u:.0f}" y="{h - 50}" width="{v:.0f}" height="22" fill="#5c5650"/>'
    save(n, w, h, s + f'<rect width="{w}" height="22" fill="#fffaf0"/><rect y="22" width="{w}" height="7" fill="#000" opacity=".22"/>')
storey("k_f0", 1440, 290, ((.03, .07, "d"), (.10, .14, "y"), (.19, .30, "w"), (.33, .44, "y"), (.50, .70, "b"), (.76, .88, "l"), (.91, .97, "w")))
storey("k_f1", 1440, 290, ((.03, .07, "y"), (.10, .14, "d"), (.19, .30, "y"), (.33, .44, "w"), (.50, .70, "b"), (.76, .88, "l"), (.91, .97, "y")))
storey("k_side", 1260, 290, ((.05, .2, "w"), (.27, .42, "y"), (.52, .6, "d"), (.68, .9, "w")))
