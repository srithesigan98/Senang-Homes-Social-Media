#!/usr/bin/env python3
"""Draws every cut-out as SVG (all made for this video). Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import math, random, sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True); r = random.Random(7)
INK, CREAM, RED, MUST, TEAL, BLUE, BRONZE = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#5fa8a0", "#2f74c0", "#a9713f"
SKIN = "#b5764a"
DEF = """<defs><linearGradient id="v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<radialGradient id="o" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
<linearGradient id="d" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>"""
def save(n, w, h, body): (O / f"{n}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEF}{body}</svg>')
def P(d, c, sh="v", ex=""): return f'<path d="{d}" fill="{c}" {ex}/>' + (f'<path d="{d}" fill="url(#{sh})"/>' if sh else "")
def ball(cx, cy, R):
    pent = lambda x, y, s, a: "M" + "L".join(f"{x + s * math.sin(a + k * 2 * math.pi / 5):.1f} {y - s * math.cos(a + k * 2 * math.pi / 5):.1f}" for k in range(5)) + "Z"
    b = f'<clipPath id="bc"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath><circle cx="{cx}" cy="{cy}" r="{R}" fill="{CREAM}"/><g clip-path="url(#bc)">'
    b += f'<path d="{pent(cx, cy, R * .36, .15)}" fill="{INK}"/>'
    for k in range(5):
        a = .15 + k * 2 * math.pi / 5; x0, y0 = cx + R * .36 * math.sin(a), cy - R * .36 * math.cos(a); x1, y1 = cx + R * .68 * math.sin(a), cy - R * .68 * math.cos(a)
        b += f'<path d="M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}" stroke="{INK}" stroke-width="{R * .035:.1f}"/><path d="{pent(cx + R * 1.0 * math.sin(a + math.pi / 5), cy - R * 1.0 * math.cos(a + math.pi / 5), R * .34, a + math.pi / 5 + math.pi)}" fill="{INK}"/>'
        for s in (-1, 1): b += f'<path d="M{x1:.1f} {y1:.1f}L{cx + R * .82 * math.sin(a + s * .42):.1f} {cy - R * .82 * math.cos(a + s * .42):.1f}" stroke="{INK}" stroke-width="{R * .035:.1f}"/>'
    return b + f'</g><circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#o)"/>'
stripes = lambda i, x, y, w, h, a, b, s: f'<pattern id="{i}" width="10" height="{s}" patternUnits="userSpaceOnUse" y="{y}"><rect width="10" height="{s}" fill="{a}"/><rect width="10" height="{s / 2}" fill="{b}"/></pattern>'

# the swimmer, seen from above (head up): body, one arm, one leg -----------------------------------
torso = "M182 236C232 214 262 214 270 186L330 186C338 214 368 214 418 236C440 252 436 290 424 330C408 390 396 430 398 480C402 540 420 590 414 632L186 632C180 590 198 540 202 480C204 430 192 390 176 330C164 290 160 252 182 236Z"
suit = "M206 222L246 214C256 300 282 330 300 334C318 330 344 300 354 214L394 222C400 290 404 330 412 372C398 420 396 450 398 480C402 540 420 590 414 632L186 632C180 590 198 540 202 480C204 450 202 420 188 372C196 330 200 290 206 222Z"
save("sw_body", 600, 680, stripes("st", 0, 0, 0, 0, RED, CREAM, 52) + P(torso, SKIN) + P(suit, "url(#st)") + f'<circle cx="300" cy="112" r="88" fill="{MUST}"/><path d="M214 96C260 122 340 122 386 96L388 128C340 154 260 154 212 128Z" fill="{INK}"/><path d="M300 24V84M262 30C254 60 254 76 256 92M338 30C346 60 346 76 344 92" stroke="#a9760f" stroke-width="7" fill="none"/><circle cx="300" cy="112" r="88" fill="url(#o)"/>')
arm = "M46 430C28 340 34 260 48 180C54 130 50 110 44 84C40 60 44 26 58 12C66 6 72 14 72 26C76 8 90 4 94 18C96 24 95 34 94 42C100 30 112 32 112 46C110 80 104 104 106 140C112 230 122 330 112 430C96 452 62 452 46 430Z"
save("sw_arm", 160, 460, P(arm, SKIN))
leg = "M22 14C60 0 104 0 142 14C148 130 122 210 116 280C114 330 108 372 104 402C102 440 96 474 84 486C74 474 62 440 60 402C52 330 40 250 32 190C24 130 18 70 22 14Z"
save("sw_leg", 164, 500, P(leg, SKIN))

# the goalkeeper: a football for a head -------------------------------------------------------------
jersey = "M270 300C320 280 440 280 490 300C540 260 590 190 622 118L700 152C676 250 620 350 540 420L536 640L224 640L220 420C140 350 84 250 60 152L138 118C170 190 220 260 270 300Z"
save("keeper", 760, 1010, P("M250 760L244 950L330 950L352 760Z", SKIN) + P("M408 760L430 950L516 950L510 760Z", SKIN) + P("M240 830L236 962L334 962L340 830Z", RED) + P("M420 830L426 962L524 962L520 830Z", RED)
     + P("M226 950C190 958 170 976 172 996L338 996L338 950Z", INK) + P("M422 950L422 996L588 996C590 976 570 958 534 950Z", INK) + P("M222 628L538 628L548 800L396 800L380 712L364 800L212 800Z", INK)
     + P(jersey, MUST) + f'<path d="M334 292C350 330 410 330 426 292" fill="none" stroke="{INK}" stroke-width="12"/><text x="380" y="560" font-family="Anton" font-size="210" fill="{INK}" text-anchor="middle">1</text>'
     + "".join(P(f"M{x - 52} 140C{x - 74} 90 {x - 62} 50 {x - 48} 44C{x - 40} 40 {x - 34} 48 {x - 32} 64C{x - 32} 20 {x - 10} 10 {x - 4} 26C{x} 34 {x} 48 {x} 60C{x + 4} 20 {x + 26} 18 {x + 30} 36C{x + 32} 46 {x + 30} 60 {x + 30} 72C{x + 40} 50 {x + 58} 56 {x + 56} 76C{x + 54} 110 {x + 50} 130 {x + 44} 150Z", CREAM) for x in (98, 662)) + ball(380, 168, 128))
save("ball", 400, 400, ball(200, 200, 190))

# the swimmer again, dry, on the way to the shops ---------------------------------------------------
bag = lambda x, y, c, k=1: f'<path d="M{x + 40} {y + 6}C{x + 42} {y - 54} {x + 108} {y - 54} {x + 110} {y + 6}" fill="none" stroke="{INK}" stroke-width="8"/>' + P(f"M{x} {y}L{x + 150} {y}L{x + 158} {y + 190}L{x - 8} {y + 190}Z", c)
save("walker", 640, 800, P("M150 292L104 520L150 530L214 340Z", CREAM) + P("M490 292L536 520L490 530L426 340Z", CREAM) + P("M100 512C92 540 100 566 124 570C146 570 154 548 150 524Z", SKIN) + P("M540 512C548 540 540 566 516 570C494 570 486 548 490 524Z", SKIN)
     + P("M200 262C260 236 380 236 440 262C486 290 492 320 492 360L520 790L120 790L148 360C148 320 154 290 200 262Z", CREAM) + f'<path d="M250 248L318 470L392 248" fill="{SKIN}"/><path d="M236 250L318 486L318 790M404 250L318 486" fill="none" stroke="{BLUE}" stroke-width="22"/><path d="M146 520L500 520L502 556L144 556Z" fill="{BLUE}"/>'
     + P("M284 190H356V262C340 276 300 276 284 262Z", SKIN) + P("M218 128C218 60 262 26 320 26C378 26 422 60 422 128C422 186 380 226 320 226C260 226 218 186 218 128Z", SKIN, "o") + P("M212 112C210 48 256 6 320 6C384 6 430 48 428 112C400 92 360 84 320 84C280 84 240 92 212 112Z", MUST, "o")
     + f'<path d="M210 104L430 104L430 128L210 128Z" fill="{INK}"/><ellipse cx="272" cy="122" rx="42" ry="30" fill="{BLUE}" stroke="{INK}" stroke-width="10"/><ellipse cx="368" cy="122" rx="42" ry="30" fill="{BLUE}" stroke="{INK}" stroke-width="10"/><path d="M254 112L272 104M350 112L368 104" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M284 178C304 196 336 196 356 178" fill="none" stroke="#5d2f16" stroke-width="9" stroke-linecap="round"/>'
     + bag(24, 560, RED) + bag(476, 560, TEAL))
save("walk_leg", 130, 260, P("M36 0H96L88 190H44Z", SKIN) + P("M30 186C30 170 100 170 100 186L112 236C112 250 18 250 18 236Z", RED))

# the street: glass podium, the mall, the bridge between them ----------------------------------------
def fins(x, y, w, h, s, c, k=.45): return "".join(f'<rect x="{x + i * s:.1f}" y="{y}" width="{s * k:.1f}" height="{h}" fill="{c}"/>' for i in range(int(w / s)))
dress = lambda x, y, c: P(f"M{x - 16} {y}L{x + 16} {y}L{x + 12} {y + 44}L{x + 46} {y + 150}L{x - 46} {y + 150}L{x - 12} {y + 44}Z", c)
hbag = lambda x, y, c: f'<path d="M{x - 28} {y + 40}C{x - 24} {y - 20} {x + 24} {y - 20} {x + 28} {y + 40}" fill="none" stroke="{INK}" stroke-width="9"/>' + P(f"M{x - 50} {y + 40}H{x + 50}L{x + 60} {y + 120}H{x - 60}Z", c)
win = lambda x, y, w, h, b: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f8d98a"/>{b}<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#d)" opacity=".5"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{INK}" stroke-width="10"/>'
save("mall", 1000, 1500, f'<rect width="1000" height="1500" fill="#6b4526"/>' + fins(0, 0, 1010, 700, 40, "#c18a50") + f'<rect y="0" width="1000" height="26" fill="{CREAM}"/>'
     + f'<rect y="700" width="1000" height="34" fill="{CREAM}"/>' + win(40, 764, 270, 250, dress(120, 830, RED) + dress(228, 830, TEAL)) + win(350, 764, 270, 250, hbag(485, 850, RED)) + win(660, 764, 300, 250, dress(740, 830, BLUE) + hbag(870, 860, MUST))
     + f'<rect y="1040" width="1000" height="34" fill="{CREAM}"/>' + win(40, 1106, 270, 394, dress(175, 1240, RED)) + win(350, 1106, 300, 394, f'<path d="M500 1106V1500" stroke="{INK}" stroke-width="10"/>') + win(690, 1106, 270, 394, hbag(825, 1290, TEAL)) + '<rect width="1000" height="1500" fill="url(#v)" opacity=".5"/>')
g = f'<rect width="900" height="1500" fill="#27566b"/>'
for y in range(0, 1500, 125): g += f'<rect y="{y}" width="900" height="26" fill="{CREAM}"/>'
for x in range(0, 900, 100): g += f'<rect x="{x}" width="12" height="1500" fill="#cfe0e0"/>'
for _ in range(34): x, y = r.randrange(9) * 100 + 12, r.randrange(12) * 125 + 26; g += f'<rect x="{x}" y="{y}" width="88" height="99" fill="#f8d98a"/>'
save("podium", 900, 1500, g + '<rect width="900" height="1500" fill="url(#v)"/>')
b = "".join(f'<path d="M{x} 40L{x + 100} 330M{x + 100} 40L{x} 330" stroke="{CREAM}" stroke-width="9"/><rect x="{x - 7}" y="30" width="14" height="310" fill="{CREAM}"/>' for x in range(100, 1500, 200))
save("bridge", 1500, 420, f'<rect y="0" width="1500" height="56" fill="{CREAM}"/><rect y="330" width="1500" height="70" fill="{CREAM}"/><rect y="352" width="1500" height="16" fill="{BRONZE}"/>{b}<rect y="0" width="1500" height="56" fill="url(#d)" opacity=".4"/>')
car = lambda c: P("M20 120C24 92 60 88 96 84C130 44 160 34 230 34C300 34 326 52 352 86C400 90 424 100 426 130V164H20Z", c) + f'<path d="M124 84C146 56 170 50 216 50V84Z M228 50C286 50 306 62 326 84H228Z" fill="#dfeceb"/><circle cx="108" cy="164" r="34" fill="{INK}"/><circle cx="108" cy="164" r="14" fill="{CREAM}"/><circle cx="346" cy="164" r="34" fill="{INK}"/><circle cx="346" cy="164" r="14" fill="{CREAM}"/>'
save("car_a", 446, 204, car(MUST)); save("car_b", 446, 204, car(CREAM)); save("car_c", 446, 204, car(TEAL))

# facades: the hero tower in colour, the rest of the city in newsprint -----------------------------------
FL, BAY = 67, 28
def tower(n, w, bays, lit=.13):
    h = 2880; f = h / FL; c = w / bays; s = f'<rect width="{w}" height="{h}" fill="#1f4152"/>'
    for i in range(FL):
        for k in range(bays):
            if r.random() < lit and 3 < i < 54: s += f'<rect x="{k * c + 4:.1f}" y="{i * f + 9:.1f}" width="{c - 7:.1f}" height="{f - 13:.1f}" fill="#f6c85a"/>'
        s += f'<rect y="{i * f:.1f}" width="{w}" height="9" fill="{CREAM}"/>'
    for k in range(bays + 1): s += f'<rect x="{k * c - (4 if k % 7 == 0 else 2):.1f}" width="{8 if k % 7 == 0 else 4}" height="{h}" fill="{BRONZE if k % 7 == 0 else "#c9d6d3"}"/>'
    s += f'<rect width="{w}" height="{f * 1.5:.0f}" fill="{BRONZE}"/>' + fins(0, 55 * f, w + 40, 12 * f, 18, "#c18a50", .55).replace("<rect", '<rect data-p="1"')
    save(n, w, h, s + f'<rect width="{w}" height="{h}" fill="url(#v)" opacity=".55"/>')
tower("tw_long", 1000, BAY); tower("tw_short", 300, 8)
for q, (bays, fl, dark, wide) in enumerate([(9, 26, "#3a3a3a", .62), (6, 20, "#6e6c68", .7), (12, 34, "#232323", .55), (5, 30, "#8b8882", .5), (14, 18, "#4a4a48", .8), (4, 24, "#2c2c2c", .74)]):
    w, h = 512, 1024; c, f = w / bays, h / fl; s = f'<rect width="{w}" height="{h}" fill="{"#d9d4c8" if q % 2 == 0 else "#b9b4a8"}"/>'
    for i in range(fl):
        for k in range(bays): s += f'<rect x="{k * c + c * (1 - wide) / 2:.1f}" y="{i * f + f * .24:.1f}" width="{c * wide:.1f}" height="{f * .56:.1f}" fill="{dark if r.random() > .16 else "#f3ecdc"}"/>'
    save(f"bld{q}", w, h, s + f'<rect width="{w}" height="{h}" fill="url(#v)" opacity=".9"/>')

# flat sheets seen from above, 100 px to 10 m ----------------------------------------------------------------
M = 14  # px per metre
def olympic():
    w, h = 25 * M, 50 * M; s = f'<rect width="{w + 60}" height="{h + 60}" fill="{CREAM}"/><rect x="30" y="30" width="{w}" height="{h}" fill="#6fb6d6"/>'
    for k in range(1, 10): s += f'<path d="M{30 + w * k / 10} 30V{30 + h}" stroke="{RED if k % 3 else CREAM}" stroke-width="6" stroke-dasharray="16 7"/>'
    return w + 60, h + 60, s + "".join(f'<text x="{30 + w * (k + .5) / 10:.0f}" y="{h + 14}" font-family="Anton" font-size="24" fill="{INK}" text-anchor="middle">{k}</text>' for k in range(10))
save("olympic", *olympic())
W, H, mx, my = 68 * M, 105 * M, 190, 190   # the pitch plus its surround
line = f'fill="none" stroke="{CREAM}" stroke-width="9"'
s = f'<rect width="{W + 2 * mx}" height="{H + 2 * my}" fill="#2e6b3f"/>' + "".join(f'<rect x="{mx}" y="{my + k * H / 14:.1f}" width="{W}" height="{H / 14 + 1:.1f}" fill="{"#5c9e4a" if k % 2 else "#74b456"}"/>' for k in range(14))
s += f'<rect x="{mx}" y="{my}" width="{W}" height="{H}" {line}/><path d="M{mx} {my + H / 2}H{mx + W}" {line}/><circle cx="{mx + W / 2}" cy="{my + H / 2}" r="{9.15 * M}" {line}/>'
for y, d in ((my, 1), (my + H, -1)):
    for bw, bh in ((40.32, 16.5), (18.32, 5.5)): s += f'<path d="M{mx + W / 2 - bw * M / 2} {y}V{y + d * bh * M}H{mx + W / 2 + bw * M / 2}V{y}" {line}/>'
    s += f'<circle cx="{mx + W / 2}" cy="{y + d * 11 * M}" r="9" fill="{CREAM}"/>'
save("pitch", W + 2 * mx, H + 2 * my, s)
# the pool strip: 118 m with a number every 10 m, and a plain back. 6 m wide, 40 px to the metre across
def strip(n, num):
    w, h, k = 240, 118 * 40, 40; s = f'<rect width="{w}" height="{h}" fill="#2f86cf"/>'
    for i in range(900):
        x, y, L = r.uniform(8, w - 8), r.uniform(0, h), r.uniform(16, 60); s += f'<path d="M{x:.0f} {y:.0f}q{L / 4:.0f} {-r.uniform(5, 11):.0f} {L / 2:.0f} 0t{L / 2:.0f} 0" fill="none" stroke="{r.choice(["#8fd0f2", "#58a9e2", "#1f67ad", "#d6f1fb"])}" stroke-width="{r.uniform(3, 6):.1f}" stroke-linecap="round"/>'
    s += f'<rect width="14" height="{h}" fill="{CREAM}"/><rect x="{w - 14}" width="14" height="{h}" fill="{CREAM}"/><rect width="{w}" height="14" fill="{CREAM}"/><rect y="{h - 14}" width="{w}" height="14" fill="{CREAM}"/>'
    if num:
        for m in range(1, 118): L = 52 if m % 10 == 0 else 30 if m % 5 == 0 else 0; s += f'<path d="M14 {h - m * k}h{L}" stroke="{CREAM}" stroke-width="8"/>' if L else ""
        for m in range(10, 118, 10): s += f'<text x="{w / 2 + 16}" y="{h - m * k + 36}" font-family="Anton" font-size="100" fill="{CREAM}" stroke="#1b4f86" stroke-width="10" paint-order="stroke" text-anchor="middle">{m}</text>'
    save(n, w, h, s)
strip("water", True); strip("water_back", False)
