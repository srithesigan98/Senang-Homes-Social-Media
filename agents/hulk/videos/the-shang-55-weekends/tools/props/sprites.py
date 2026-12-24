#!/usr/bin/env python3
"""Draws every cut-out as SVG (all made for this video). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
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
hat = lambda cx, y=52, c=TEAL: P(f"M{cx} {y - 140}L{cx + 66} {y + 20}C{cx + 30} {y + 36} {cx - 30} {y + 36} {cx - 66} {y + 20}Z", c) + "".join(C(cx + a, y + b, 10, k) for a, b, k in ((-22, -20, MUST), (20, -34, CREAM), (4, -78, RED), (-40, 14, CREAM), (36, 8, MUST))) + C(cx, y - 142, 22, CREAM)
cans = lambda cx: S(f"M{cx - 124} 196C{cx - 136} 40 {cx + 136} 40 {cx + 124} 196", INK, 24) + P(f"M{cx - 160} 150C{cx - 160} 130 {cx - 104} 130 {cx - 104} 150V244C{cx - 104} 264 {cx - 160} 264 {cx - 160} 244Z", TEAL, "o") + P(f"M{cx + 104} 150C{cx + 104} 130 {cx + 160} 130 {cx + 160} 150V244C{cx + 160} 264 {cx + 104} 264 {cx + 104} 244Z", TEAL, "o")
x = 350
save("me_pod", 700, 720, sleeve(236, 420, 150, 540, 96, 400) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "smile") + cans(x) + sleeve(464, 420, 560, 560, 470, 610))
box = P("M190 560H520V800H190Z", "#c79a63") + P("M330 560H378V800H330Z", "#e9cf9d", None) + f'<rect x="402" y="690" width="96" height="76" fill="{CREAM}"/>' + S("M414 710H486M414 730H470", INK, 7) + S("M414 750H414M424 750H424M436 750H436M446 750H446M462 750H462M474 750H474", INK, 12)
save("me_box", 700, 1200, legs(x) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "blow") + hat(x) + S("M350 250L470 268", MUST, 20) + S("M470 268q46 -16 56 18t-32 26t-18 -26", RED, 16) + box + sleeve(220, 420, 110, 560, 206, 690) + sleeve(480, 420, 590, 560, 500, 650), "0 -160 700 1200")
save("me_leash", 760, 1040, legs(x) + sleeve(236, 420, 150, 560, 186, 690) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "worry") + S("M640 420C720 520 560 640 690 760", TEAL, 14) + f'<circle cx="694" cy="786" r="26" fill="none" stroke="{TEAL}" stroke-width="13"/>' + sleeve(464, 420, 560, 480, 640, 420))
save("me_pick", 700, 1040, legs(x) + sleeve(236, 420, 150, 560, 186, 690) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "worry") + S("M240 134C300 158 400 158 460 134", MUST, 26))
paddle = lambda c: P("M-70 -330C-70 -400 70 -400 70 -330V-190C70 -150 30 -130 18 -110H-18C-30 -130 -70 -150 -70 -190Z", c) + S("M0 -112V-20", INK, 28) + "".join(C(a, b, 6, "#000") for a in (-36, 0, 36) for b in (-320, -284, -248, -212))
save("arm_pad", 520, 640, f'<g transform="translate(410 180) rotate(-28)">{paddle(MUST)}</g>' + sleeve(110, 480, 250, 560, 404, 190), "0 -100 520 640")
save("me_sulk", 700, 640, neck(x) + tee(x, 640) + bib(x, 640) + bob(x, "sulk") + P("M262 120C262 84 340 84 350 104C360 84 438 84 438 120C438 160 366 160 350 136C334 160 262 160 262 120Z", BLUE, "o") + S("M262 116L226 126M438 116L474 126", INK, 14) + band([(214, 420), (150, 560), (330, 600), (400, 530)]) + band([(486, 420), (560, 560), (380, 590), (306, 500)]) + hand(420, 540) + hand(290, 520))
save("me_hot", 760, 720, sleeve(236, 420, 130, 540, 210, 640) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "joy") + sleeve(464, 420, 600, 520, 610, 390) + S("M610 400L470 262M622 384L486 250", BRONZE, 13) + C(466, 246, 25, CREAM, "o"))
save("me_lift", 760, 1200, legs(x) + sleeve(236, 420, 120, 440, 70, 270) + sleeve(464, 420, 590, 440, 640, 270) + neck(x) + tee(x, 720) + bib(x, 720) + bob(x, "smile") + hat(x) + P("M640 250L700 130L730 150L668 270Z", MUST) + "".join(S(f"M{a} {b}l{c} {d}", k, 9) for a, b, c, d, k in ((716, 120, 14, -40, RED), (738, 134, 34, -26, TEAL), (700, 112, -14, -38, CREAM))), "0 -160 760 1200")
save("me_back", 760, 720, sleeve(236, 430, 130, 560, 240, 690) + sleeve(464, 430, 620, 500, 690, 610) + P("M314 290H386V356H314Z", SK) + tee(x, 720) + S("M262 720L300 356M438 720L400 356", "#c23f1d", 28) + P("M170 640H530V720H170Z", RED) + P("M350 28C250 24 198 96 204 190C206 250 198 296 186 326C250 352 450 352 514 326C502 296 494 250 496 190C502 96 450 24 350 28Z", HAIR, None) + S("M270 90C250 160 256 240 240 306M350 76V320M430 90C450 160 444 240 460 306", "#4a4045", 9, 'opacity=".8"'))
# a friend with glasses and a beard, for the hotpot
sk2 = "#a86f47"; hood = lambda bot: P(f"M244 358C280 334 420 334 456 358C492 372 502 402 504 440L508 {bot}H192L196 440C198 402 208 372 244 358Z", "#4d7f3c") + S("M322 352V470M378 352V470", CREAM, 9)
save("pal_hot", 700, 720, limb("M200 430C120 520 90 560 150 640", "#4d7f3c", 80) + hand(164, 650, sk2) + neck(x, sk2) + hood(720) + skull(x, sk2) + C(238, 200, 24, sk2) + C(462, 200, 24, sk2) + P("M242 214C246 330 300 346 350 346C400 346 454 330 458 214C440 250 420 238 400 232C370 222 330 222 300 232C280 238 260 250 242 214Z", HAIR, None) + eyes(x, 186, "joy") + "".join(f'<rect x="{x + k * 46 - 36}" y="152" width="72" height="62" rx="20" fill="#fff" fill-opacity=".16" stroke="{INK}" stroke-width="9"/>' for k in (-1, 1)) + mouth(x, 262, "smile") + P("M232 176C214 80 280 30 350 34C430 30 486 84 468 176C450 140 430 120 410 112C370 128 320 128 290 112C262 126 244 146 232 176Z", HAIR, None) + limb("M500 430C580 520 600 560 540 640", "#4d7f3c", 80) + hand(528, 650, sk2))

# the dog, who wins everything -------------------------------------------------------------------------------------
def dog(ex="", eye="open", body=True, lower="", bot=760):
    cx = 300; b = P("M206 320H394L416 440H184Z", FUR) + P(f"M190 420C160 500 140 620 150 {bot}H450C460 620 440 500 410 420Z", FUR) + P(f"M232 440C214 520 214 640 236 {bot}H364C386 640 386 520 368 440Z", "#f3dcb6", None) if body else ""
    e = {"open": "".join(E(cx + k * 46, 206, 16, 19, INK) + C(cx + k * 46 - 5, 199, 6, "#fff") for k in (-1, 1)), "smug": "".join(E(cx + k * 46, 212, 16, 15, INK) + C(cx + k * 46 - 5, 210, 5, "#fff") + P(f"M{cx + k * 46 - 24} 188H{cx + k * 46 + 24}V208H{cx + k * 46 - 24}Z", FURD, None) for k in (-1, 1)), "joy": "".join(S(f"M{cx + k * 48 - 18} 214q18 -26 36 0", INK, 10) for k in (-1, 1)), "cool": f'<path d="M180 176H420V200C420 254 324 254 312 206H288C276 254 180 254 180 200Z" fill="{INK}"/>' + S("M206 190l40 26M332 190l40 26", "#fff", 8, 'opacity=".6"')}[eye]
    return (lower + b + P("M182 120C110 96 70 170 84 270C92 330 142 340 166 290C184 250 190 180 206 150Z", FURD) + P("M418 120C490 96 530 170 516 270C508 330 458 340 434 290C416 250 410 180 394 150Z", FURD) + P("M300 78C204 78 168 142 170 224C172 320 226 372 300 372C374 372 428 320 430 224C432 142 396 78 300 78Z", FUR, "o") + P("M300 80C276 80 272 130 280 190C286 216 314 216 320 190C328 130 324 80 300 80Z", "#f3dcb6", None)
            + E(300, 294, 84, 62, "#f7e6c6") + e + P("M264 254C264 236 336 236 336 254C336 278 310 288 300 288C290 288 264 278 264 254Z", INK, None) + S("M300 288V310M300 310q-22 22 -44 4M300 310q22 22 44 4", INK, 9) + P("M284 322H316V348C316 366 284 366 284 348Z", "#e8736a", None) + S("M206 394C260 428 340 428 394 394", TEAL, 26) + ex)
medal = S("M300 414L268 474M300 414L332 474", RED, 16) + C(300, 508, 42, MUST, "o") + f'<text x="300" y="528" font-family="Anton" font-size="54" text-anchor="middle" fill="{INK}">1</text>'
paws = lambda y=700: E(210, y, 46, 38, FUR, "o") + E(390, y, 46, 38, FUR, "o")
dcans = S("M168 210C150 20 450 20 432 210", INK, 24) + P("M130 160C130 138 190 138 190 160V262C190 284 130 284 130 262Z", RED, "o") + P("M410 160C410 138 470 138 470 160V262C470 284 410 284 410 262Z", RED, "o")
feet = P("M150 720H450V850H150Z", FUR) + P("M150 760C100 800 96 880 130 930H262C282 880 262 800 250 770Z", FUR) + P("M450 760C500 800 504 880 470 930H338C318 880 338 800 350 770Z", FUR) + E(180, 930, 76, 32, "#f3dcb6") + E(420, 930, 76, 32, "#f3dcb6")
save("dog_pod", 600, 760, dog(dcans + paws(690), "smug"))
save("dog_box", 600, 560, dog("", "open", bot=560))
save("dog_pad", 800, 980, limb("M440 700C560 700 580 600 560 500", FUR, 44) + dog(S("M176 128C240 104 360 104 424 128", RED, 26) + limb("M196 480C120 520 110 600 170 640", FUR, 56) + limb("M410 480C500 520 560 470 570 420", FUR, 56) + f'<g transform="translate(580 420) rotate(18)">{paddle(TEAL)}</g>' + E(576, 420, 38, 34, FUR, "o"), "smug", lower=feet), "0 0 800 980")
save("dog_float", 600, 620, dog(medal + E(196, 560, 46, 38, FUR, "o") + E(404, 560, 46, 38, FUR, "o"), "cool", bot=620))
save("dog_bib", 600, 760, dog(P("M206 402C260 440 340 440 394 402L424 610C380 650 220 650 176 610Z", CREAM) + E(300, 546, 34, 28, RED) + "".join(C(a, b, 14, RED) for a, b in ((258, 512), (284, 490), (316, 490), (342, 512))) + paws(690), "joy"))
save("dog_lift", 600, 1140, dog(hat(300, 70, RED) + medal + limb("M196 480C120 500 80 440 96 380", FUR, 54) + limb("M404 480C480 500 520 440 504 380", FUR, 54), "joy", lower=feet), "0 -160 600 1140")
save("dog_back", 600, 720, S("M420 660C520 640 560 560 530 480", FUR, 46) + P("M206 320H394L416 440H184Z", FUR) + P("M190 420C150 500 130 620 146 720H454C470 620 450 500 410 420Z", FUR) + P("M182 120C110 96 70 170 84 270C92 330 142 340 166 290Z", FURD) + P("M418 120C490 96 530 170 516 270C508 330 458 340 434 290Z", FURD) + P("M300 78C204 78 168 142 170 224C172 330 226 380 300 380C374 380 428 330 430 224C432 142 396 78 300 78Z", FUR, "o") + S("M200 388C260 420 340 420 400 388", TEAL, 28))
save("dog_run", 860, 560, S("M190 300C120 270 80 210 104 130", FUR, 40) + limb("M250 380C190 430 130 440 60 470", FURD, 56) + limb("M540 370C610 420 670 430 760 420", FURD, 56) + P("M170 290C210 210 330 214 430 220C520 214 590 230 610 300C620 370 560 404 470 396C380 390 330 420 250 416C180 410 150 350 170 290Z", FUR) + P("M260 408C340 430 420 386 500 396C440 420 330 440 260 408Z", "#f3dcb6", None) + limb("M280 390C230 450 180 470 110 510", FUR, 58) + limb("M560 370C640 400 700 390 780 370", FUR, 58)
     + P("M560 250C540 150 600 80 680 84C750 88 776 140 770 190C810 196 836 220 830 246C820 282 740 290 700 280C650 300 590 300 560 250Z", FUR, "o") + P("M690 220C740 190 830 200 832 240C824 280 740 290 700 278Z", "#f7e6c6", None) + E(824, 214, 22, 17, INK) + S("M700 268C740 276 780 270 806 258", INK, 8) + P("M728 270C730 310 770 316 776 268Z", "#e8736a", None) + E(712, 164, 14, 17, INK) + C(707, 158, 5, "#fff") + P("M640 120C560 90 500 110 470 170C500 190 560 190 610 170Z", FURD) + S("M572 262C600 296 650 306 690 294", TEAL, 26))

# props --------------------------------------------------------------------------------------------------------------
save("mic", 300, 620, S("M150 330V560M70 580H230", INK, 24) + P("M90 110C90 20 210 20 210 110V230C210 320 90 320 90 230Z", "#b9c2c6", "o") + S("M96 100H204M94 140H206M94 180H206M96 220H204", "#59636a", 9) + S("M60 190C60 380 240 380 240 190", INK, 20) + P("M86 236H214V262H86Z", RED, None))
tw = lambda c: P("M40 210C40 150 70 140 130 132L200 60C214 44 240 36 270 36H470C510 36 530 46 552 66L616 130C690 138 726 156 728 210V262H40Z", c) + P("M190 128L232 78C240 70 250 66 264 66H360V128Z", "#bfe0ea", None) + P("M382 66H464C490 66 502 72 516 84L560 128H382Z", "#bfe0ea", None) + "".join(C(a, 262, 58, INK) + C(a, 262, 28, "#b9c2c6", "o") for a in (182, 588)) + C(66, 196, 14, "#fff2c0") + S("M340 160H376M530 160H566", INK, 9)
for n, c in (("car0", RED), ("car1", TEAL), ("car2", CREAM)): save(n, 770, 330, tw(c))
def lattice(x0, y0, x1, y1, w, n, c, ver):
    s = ""
    for i in range(n):
        a, b = i / n, (i + 1) / n
        if ver: s += S(f"M{x0} {y0 + (y1 - y0) * a:.0f}L{x0 + w} {y0 + (y1 - y0) * b:.0f}M{x0 + w} {y0 + (y1 - y0) * a:.0f}L{x0} {y0 + (y1 - y0) * b:.0f}", c, 7)
        else: s += S(f"M{x0 + (x1 - x0) * a:.0f} {y0}L{x0 + (x1 - x0) * b:.0f} {y0 + w}M{x0 + (x1 - x0) * a:.0f} {y0 + w}L{x0 + (x1 - x0) * b:.0f} {y0}", c, 7)
    return s + (S(f"M{x0} {y0}V{y1}M{x0 + w} {y0}V{y1}", c, 13) if ver else S(f"M{x0} {y0}H{x1}M{x0} {y0 + w}H{x1}", c, 13))
save("cr_mast", 120, 1500, lattice(20, 10, 0, 1490, 80, 18, MUST, True))
save("cr_jib", 1500, 330, S("M1060 20L60 200M1060 20L1440 200", INK, 7) + lattice(1030, 20, 0, 260, 60, 3, MUST, True) + lattice(20, 200, 1480, 0, 60, 24, MUST, False) + P("M1330 250H1470V320H1330Z", INK) + P("M1010 250H1110V326H1010Z", CREAM) + P("M1022 262H1076V300H1022Z", "#bfe0ea", None))
save("beam", 420, 560, S("M210 0V250M210 250L60 400M210 250L360 400", INK, 9) + C(210, 250, 20, RED) + P("M20 400H400V430H20ZM20 480H400V510H20ZM20 430H400V480H20Z", TERRA))
for n, a, b in (("fw0", MUST, CREAM), ("fw1", RED, MUST), ("fw2", TEAL, CREAM)):
    s = "".join(P(f"M{400 + 70 * math.cos(t - .09):.0f} {400 + 70 * math.sin(t - .09):.0f}L{400 + q * math.cos(t):.0f} {400 + q * math.sin(t):.0f}L{400 + 70 * math.cos(t + .09):.0f} {400 + 70 * math.sin(t + .09):.0f}Z", a if i % 2 else b, None) + C(round(400 + (q + 26) * math.cos(t)), round(400 + (q + 26) * math.sin(t)), 15 if i % 2 else 10, b if i % 2 else a) for i in range(18) for t in [i * math.pi / 9] for q in [330 if i % 2 else 230]); save(n, 800, 800, s + C(400, 400, 34, b))
save("steam", 420, 620, "".join(S(f"M{x} 600c-60 -90 60 -150 0 -240s60 -150 0 -260", CREAM, 40) for x in (90, 210, 330)))
save("cloud", 900, 360, "".join(C(a, b, q, CREAM) for a, b, q in ((180, 230, 110), (330, 160, 140), (510, 150, 140), (680, 220, 118))) + f'<rect x="170" y="230" width="520" height="110" rx="55" fill="{CREAM}"/>')
# the tower's skin: terracotta fins, dark brown glass, warm windows. Simplified from the developer's picture
def skin(n, w, h, rows, bays, lit):
    f, c = h / rows, w / bays; s = f'<rect width="{w}" height="{h}" fill="#5b2a1b"/>'
    for i in range(rows):
        for k in range(bays):
            q = r.random(); s += f'<rect x="{k * c + 20:.1f}" y="{i * f + 34:.1f}" width="{c - 40:.1f}" height="{f - 62:.1f}" fill="{"#f8cf6c" if q < lit else "#8fb7bf" if q < .62 else "#3a5059"}"/>' + f'<rect x="{k * c + c / 2 - 4:.1f}" y="{i * f + 34:.1f}" width="8" height="{f - 62:.1f}" fill="#4a2114"/>'
        s += f'<rect y="{i * f:.1f}" width="{w}" height="20" fill="#d98a5a"/><rect y="{i * f + 20:.1f}" width="{w}" height="6" fill="#000" opacity=".25"/>'
    for k in range(bays + 1): s += f'<rect x="{k * c - 13:.1f}" width="26" height="{h}" fill="#c25f38"/><rect x="{k * c + 6:.1f}" width="7" height="{h}" fill="#000" opacity=".22"/>'
    save(n, w, h, s)
skin("tw_front", 1080, 3600, 15, 5, .3); skin("tw_side", 720, 3600, 15, 3, .22)
