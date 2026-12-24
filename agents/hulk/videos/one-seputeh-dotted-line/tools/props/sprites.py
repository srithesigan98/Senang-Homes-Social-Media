#!/usr/bin/env python3
"""Draws every cut-out as SVG (all made for this video). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(7)
INK, CREAM, RED, MUST, TEAL, BLUE, BRONZE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#3f9c93", "#2f74c0", "#a9713f"
HAIR = "#2a2320"
DEF = """<defs><linearGradient id="v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
<radialGradient id="o" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
<linearGradient id="d" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>"""
def save(n, w, h, body, vb=None): (O / f"{n}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb or f"0 0 {w} {h}"}">{DEF}{body}</svg>')
def P(d, c, sh="v", ex=""): return f'<path d="{d}" fill="{c}" {ex}/>' + (f'<path d="{d}" fill="url(#{sh})"/>' if sh else "")
S = lambda d, c, w, ex="": f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {ex}/>'
limb = lambda d, c, w: S(d, c, w) + (S(d, "#000", w * .3, f'opacity=".16" transform="translate({w * .24:.0f} {w * .2:.0f})"') if w > 50 else "")

# scissors: one half, blade up, the screw at 0,0. The other half is its mirror image ----------------------------
half = (P("M-40 60L-46 -60C-44 -330 -22 -600 6 -706C22 -600 40 -330 40 -60L40 60Z", "#ced6d8") + S("M20 -20C20 -300 14 -540 8 -660", "#ffffff", 9, 'opacity=".8"') + S("M-30 -20C-30 -300 -14 -540 2 -660", "#7f8a8e", 7)
        + P("M-52 10C-60 110 -96 190 -150 250L-60 300C-10 230 34 130 42 10Z", RED)
        + f'<path fill-rule="evenodd" d="M-150 236C-268 262 -300 380 -284 492C-268 606 -186 660 -106 640C-26 620 6 540 -6 436C-18 330 -60 230 -150 236ZM-150 312C-88 304 -76 372 -70 444C-64 516 -84 562 -122 570C-166 578 -204 544 -212 480C-222 398 -204 320 -150 312Z" fill="{RED}"/>'
        + f'<path fill-rule="evenodd" d="M-150 236C-268 262 -300 380 -284 492C-268 606 -186 660 -106 640C-26 620 6 540 -6 436C-18 330 -60 230 -150 236ZM-150 312C-88 304 -76 372 -70 444C-64 516 -84 562 -122 570C-166 578 -204 544 -212 480C-222 398 -204 320 -150 312Z" fill="url(#o)"/>')
save("sc_a", 700, 1400, half, "-350 -730 700 1400"); save("sc_b", 700, 1400, f'<g transform="scale(-1 1)">{half}</g><circle r="30" fill="{MUST}"/><circle r="30" fill="url(#o)"/><path d="M-16 -10L16 10" stroke="{INK}" stroke-width="7"/>', "-350 -730 700 1400")

# keys -----------------------------------------------------------------------------------------------------------
def key(n, c):
    d = "M150 40C80 40 30 92 30 160C30 228 80 280 150 280C208 280 252 246 266 196L520 196L520 262L566 262L566 196L606 196L606 246L652 246L652 196L690 196L690 124L266 124C252 74 208 40 150 40ZM138 108C168 108 190 130 190 160C190 190 168 212 138 212C108 212 86 190 86 160C86 130 108 108 138 108Z"
    save(n, 720, 320, f'<path fill-rule="evenodd" d="{d}" fill="{c}"/><path fill-rule="evenodd" d="{d}" fill="url(#o)" opacity=".8"/>' + S("M280 142H676", "#fff", 8, 'opacity=".55"'))
key("key_red", RED); key("key_teal", TEAL); key("key_must", MUST)

# people. Each holds one arm out towards the middle; the hand ends at the edge of the drawing -------------------------
def face(cx, cy, sk, blush=True):
    e = "".join(f'<ellipse cx="{cx + k * 44}" cy="{cy}" rx="10" ry="13" fill="{INK}"/><circle cx="{cx + k * 44 - 3}" cy="{cy - 5}" r="4" fill="#fff"/>' for k in (-1, 1))
    return e + S(f"M{cx - 5} {cy + 16}q8 12 16 0", "#000", 6, 'opacity=".35"') + (f'<ellipse cx="{cx - 66}" cy="{cy + 34}" rx="20" ry="12" fill="{RED}" opacity=".35"/><ellipse cx="{cx + 66}" cy="{cy + 34}" rx="20" ry="12" fill="{RED}" opacity=".35"/>' if blush else "")
smile = lambda cx, cy, w=34: f'<path d="M{cx - w} {cy}C{cx - w * .6} {cy + 36} {cx + w * .6} {cy + 36} {cx + w} {cy}Z" fill="#7a2415"/><path d="M{cx - w * .8} {cy + 2}H{cx + w * .8}L{cx + w * .6} {cy + 11}H{cx - w * .6}Z" fill="#fff"/>'
def hand(x, y, sk): return f'<ellipse cx="{x}" cy="{y}" rx="36" ry="32" fill="{sk}"/><ellipse cx="{x}" cy="{y}" rx="36" ry="32" fill="url(#o)" opacity=".6"/>'
# Mum: curls, round glasses, a flowered tunic, a pot of soup on her hip; arm out to the left
sk = "#cf9468"; cx = 400
dress = "M296 356C330 336 470 336 504 356C546 372 560 408 562 452L590 860C520 884 280 884 210 860L238 452C240 408 254 372 296 356Z"
fl = "".join(f'<g transform="translate({x} {y}) rotate({a})">' + "".join(f'<circle cx="{14 * math.cos(k * 1.2566):.1f}" cy="{14 * math.sin(k * 1.2566):.1f}" r="11" fill="{c}"/>' for k in range(5)) + f'<circle r="8" fill="{MUST}"/></g>' for x, y, a, c in [(300, 430, 0, CREAM), (400, 480, 20, RED), (505, 440, 50, CREAM), (285, 560, 30, RED), (380, 610, 10, CREAM), (490, 570, 70, RED), (260, 700, 5, CREAM), (360, 740, 44, RED), (460, 700, 18, CREAM), (550, 740, 60, RED), (290, 820, 20, RED), (420, 830, 0, CREAM), (520, 830, 30, CREAM)])
curls = "".join(f'<circle cx="{cx + 122 * math.cos(a):.0f}" cy="{178 + 118 * math.sin(a):.0f}" r="52" fill="{HAIR}"/>' for a in [math.pi * (.92 + i * .155) for i in range(8)])
save("mum", 700, 1040, limb("M330 850V960", sk, 54) + limb("M470 850V960", sk, 54) + P("M280 950C280 930 372 930 374 960L376 1010H262C262 980 268 960 280 950Z", RED) + P("M430 950C430 930 522 930 526 960L534 1010H424Z", RED)
     + limb("M292 420C230 470 150 470 60 440", TEAL, 84) + limb("M120 458L46 436", sk, 46) + hand(40, 434, sk) + P(dress, TEAL) + f'<clipPath id="dc"><path d="{dress}"/></clipPath><g clip-path="url(#dc)">{fl}</g><path d="{dress}" fill="url(#v)" opacity=".7"/>'
     + P("M362 290H438V360C420 384 380 384 362 360Z", sk) + curls + P(f"M{cx - 112} 176C{cx - 112} 96 {cx - 60} 66 {cx} 66C{cx + 60} 66 {cx + 112} 96 {cx + 112} 176C{cx + 112} 262 {cx + 62} 312 {cx} 312C{cx - 62} 312 {cx - 112} 262 {cx - 112} 176Z", sk, "o")
     + f'<path d="M{cx - 116} 160C{cx - 100} 90 {cx - 40} 104 {cx} 84C{cx + 50} 104 {cx + 100} 92 {cx + 116} 160C{cx + 130} 60 {cx + 60} 26 {cx} 28C{cx - 60} 26 {cx - 130} 60 {cx - 116} 160Z" fill="{HAIR}"/>' + face(cx, 186, sk) + "".join(f'<circle cx="{cx + k * 44}" cy="186" r="34" fill="#fff" fill-opacity=".18" stroke="{INK}" stroke-width="8"/>' for k in (-1, 1)) + S(f"M{cx - 10} 184H{cx + 10}", INK, 8) + smile(cx, 246)
     + P("M470 560H668L650 690C640 716 500 716 488 690Z", RED) + P("M456 540H682V570H456Z", CREAM) + P("M540 510H598V540H540Z", INK, None) + limb("M510 420C590 470 620 540 600 620", TEAL, 80) + limb("M604 600L560 640", sk, 46) + hand(548, 650, sk) + "".join(S(f"M{x} 490c-20 -26 20 -40 0 -70", CREAM, 9) for x in (520, 580, 636)))
# You: messy hair, mustard tee, headphones round the neck; arm out to the right
sk2 = "#b97b4e"; cx = 300; tee = "M192 356C230 334 370 334 408 356C442 370 454 400 456 440L462 700H138L144 440C146 400 158 370 192 356Z"
save("you", 700, 1040, limb("M238 760V940", sk2, 58) + limb("M362 760V940", sk2, 58) + P("M140 690H460L452 850H322L300 770L278 850H148Z", "#2c4a70") + P("M190 930C190 912 278 912 280 940L284 1010H160C160 970 172 944 190 930Z", CREAM) + P("M322 940C324 912 412 912 414 930C430 944 440 970 440 1010H318Z", CREAM) + S("M164 992H280M322 992H436", RED, 12)
     + limb("M408 420C470 470 550 470 640 440", MUST, 88) + limb("M560 462L650 436", sk2, 48) + hand(658, 434, sk2) + limb("M190 420C120 480 110 580 150 650", MUST, 88) + limb("M116 590C120 640 140 670 170 690", sk2, 48) + P(tee, MUST) + f'<path d="M232 540H368V560H232ZM232 580H330V600H232Z" fill="{CREAM}" opacity=".0"/><circle cx="300" cy="540" r="66" fill="{CREAM}"/><path d="M300 502l34 25-13 40h-42l-13-40z" fill="{INK}"/>' + "".join(S(f"M{300 + 36 * math.sin(a):.0f} {540 - 36 * math.cos(a):.0f}L{300 + 62 * math.sin(a):.0f} {540 - 62 * math.cos(a):.0f}", INK, 8) for a in [k * 1.2566 for k in range(5)])
     + P("M262 290H338V360C320 384 280 384 262 360Z", sk2) + S("M206 344C220 410 380 410 394 344", INK, 24) + P(f"M{cx - 110} 180C{cx - 110} 100 {cx - 60} 70 {cx} 70C{cx + 60} 70 {cx + 110} 100 {cx + 110} 180C{cx + 110} 262 {cx + 60} 314 {cx} 314C{cx - 60} 314 {cx - 110} 262 {cx - 110} 180Z", sk2, "o") + f'<circle cx="{cx - 114}" cy="200" r="24" fill="{sk2}"/><circle cx="{cx + 114}" cy="200" r="24" fill="{sk2}"/>'
     + P("M176 176C160 90 210 34 262 40C280 10 330 8 346 34C404 24 446 84 424 176C410 150 404 134 398 120C370 134 340 128 320 112C296 134 250 138 214 126C200 140 188 156 176 176Z", HAIR, None) + S("M236 156l34 -8M330 148l34 8", HAIR, 11) + face(cx, 192, sk2) + smile(cx, 248))
# the tenant: beanie, backpack straps, a suitcase; same pose as Mum so the cut-out can flip
sk3 = "#e0b088"; cx = 400; hood = "M292 356C330 334 470 334 508 356C544 370 556 404 558 446L564 720H236L242 446C244 404 256 370 292 356Z"
save("tenant", 700, 1040, limb("M340 740V950", "#39424a", 78) + limb("M462 740V950", "#39424a", 78) + P("M290 944C290 926 384 926 386 950L388 1010H262C262 978 274 954 290 944Z", CREAM) + P("M424 950C424 926 516 926 518 944C534 954 546 978 546 1010H420Z", CREAM)
     + limb("M292 420C230 470 150 470 60 440", "#7a5aa8", 88) + hand(40, 434, sk3) + P(hood, "#7a5aa8") + S("M322 350V560M478 350V560", INK, 30) + S("M322 470H478", INK, 14) + P("M330 600H470L484 690H316Z", "#6a4c96")
     + P("M362 290H438V356C420 380 380 380 362 356Z", sk3) + P(f"M{cx - 110} 180C{cx - 110} 100 {cx - 60} 70 {cx} 70C{cx + 60} 70 {cx + 110} 100 {cx + 110} 180C{cx + 110} 262 {cx + 60} 314 {cx} 314C{cx - 60} 314 {cx - 110} 262 {cx - 110} 180Z", sk3, "o") + S("M288 200C282 260 286 290 300 320M512 200C518 260 514 290 500 320", HAIR, 34)
     + P("M276 160C262 60 330 22 400 22C470 22 538 60 524 160Z", RED) + P("M266 132H534V178H266Z", CREAM) + f'<circle cx="400" cy="20" r="24" fill="{CREAM}"/>' + face(cx, 204, sk3) + smile(cx, 254)
     + limb("M510 420C590 470 620 540 610 640", "#7a5aa8", 84) + hand(612, 660, sk3) + S("M576 690V780M650 690V780", INK, 12) + S("M576 690H650", INK, 18) + P("M520 770H700V1000H520Z", MUST) + S("M556 790V980M610 790V980M664 790V980", INK, 7, 'opacity=".45"') + f'<circle cx="552" cy="1012" r="16" fill="{INK}"/><circle cx="668" cy="1012" r="16" fill="{INK}"/>')
# midnight noodles
save("noodles", 520, 520, "".join(S(f"M{x} 150c-34 -40 34 -62 0 -110", CREAM, 14) for x in (170, 250, 330)) + P("M60 250H460C460 380 380 470 260 470C140 470 60 380 60 250Z", RED) + P("M170 458H350V500H170Z", RED) + f'<ellipse cx="260" cy="250" rx="200" ry="52" fill="{CREAM}"/><ellipse cx="260" cy="250" rx="176" ry="40" fill="#f2c25c"/>' + "".join(S(f"M{100 + i * 34} {250 + (i % 3) * 7}q18 -22 36 0t36 0", "#d8952b", 8) for i in range(8)) + f'<ellipse cx="320" cy="238" rx="44" ry="22" fill="#fff"/><circle cx="322" cy="238" r="15" fill="{MUST}"/>' + S("M150 236L430 96M176 244L462 130", BRONZE, 13) + S("M96 330q24 22 48 0t48 0t48 0t48 0t48 0t48 0t36 0", CREAM, 10))

# One Seputeh: bronze fins on the short side, pale fins and blue glass on the long side, a bronze crown. Simplified from the developer's picture
def tower(n, w, bays, front):
    h, FL = 2600, 50; f = h / FL; c = w / bays; s = f'<rect width="{w}" height="{h}" fill="{"#2d5872" if front else "#8a5a30"}"/>'
    for i in range(5, FL):
        for k in range(bays):
            q = r.random(); s += f'<rect x="{k * c + 5:.1f}" y="{i * f + 9:.1f}" width="{c - 9:.1f}" height="{f - 15:.1f}" fill="{"#f6c85a" if q < .15 else "#6aa3bd" if q < .5 else "#3d7391"}"/>' if front else (f'<rect x="{k * c + 9:.1f}" y="{i * f + 10:.1f}" width="{c - 18:.1f}" height="{f - 18:.1f}" fill="{"#f6c85a" if q < .2 else "#4a2f18"}"/>' if k % 2 else "")
        s += f'<rect y="{i * f:.1f}" width="{w}" height="{9 if front else 5}" fill="{CREAM if front else "#c98e52"}"/>'
    for k in range(bays + 1): b = front and k in (0, 3, 6, bays); s += f'<rect x="{k * c - (11 if b else 4):.1f}" y="{5 * f}" width="{22 if b else 8}" height="{h}" fill="{CREAM if front else "#d7a066"}"/>'
    for y0 in (14, 31): s += "".join(f'<rect x="{x}" y="{y0 * f:.0f}" width="10" height="{f * 4:.0f}" fill="{CREAM if front else "#e6b87e"}"/>' for x in range(int(3 * c) if front else 0, int(6 * c) if front else w, 20))   # the two bands of close-set fins
    s += f'<rect width="{w}" height="{f * 5:.0f}" fill="#7b4f2a"/>' + "".join(f'<rect x="{x}" y="{f * .8:.0f}" width="13" height="{f * 2.4:.0f}" fill="#d09a5e"/>' for x in range(6, w, 24)) + f'<rect y="{f * 3.4:.0f}" width="{w}" height="{f * 1.6:.0f}" fill="#f0cf85"/>' + "".join(f'<rect x="{x}" y="{f * 3.4:.0f}" width="9" height="{f * 1.6:.0f}" fill="#7b4f2a"/>' for x in range(0, w, 62)) + f'<rect width="{w}" height="{f * .8:.0f}" fill="{CREAM}"/>'
    save(n, w, h, s + f'<rect width="{w}" height="{h}" fill="url(#v)" opacity=".5"/>')
tower("tw_front", 700, 9, True); tower("tw_side", 420, 9, False)
