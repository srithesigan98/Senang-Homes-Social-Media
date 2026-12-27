#!/usr/bin/env python3
"""Draws every cut-out as SVG: the capybara (front and side), his letter, his plans, his dipper, soup things, the salt shaker. Usage: sprites.py <out folder>; then shoot.cjs, then print.py."""
import sys
from pathlib import Path
O = Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True)
INK, CREAM, RED, MUST, TEAL, BLUE, LEAF = "#1d2023", "#fbf6ea", "#e4512b", "#efb136", "#3f9c93", "#2f74c0", "#5c8f4a"
FUR, FURD, FURL, MUZ, NOSE, YUZU = "#b97f45", "#7f5127", "#d6a469", "#96602f", "#3d271b", "#f6b92c"
DEF = """<defs><linearGradient id="v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
<linearGradient id="d" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
<radialGradient id="o" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient></defs>"""
def save(n, w, h, body): (O / f"{n}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEF}{body}</svg>')
def P(d, c, sh="v", ex=""): return f'<path d="{d}" fill="{c}" {ex}/>' + (f'<path d="{d}" fill="url(#{sh})"/>' if sh else "")
S = lambda d, c, w, ex="": f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {ex}/>'
C = lambda x, y, q, c, sh=None: f'<circle cx="{x}" cy="{y}" r="{q}" fill="{c}"/>' + (f'<circle cx="{x}" cy="{y}" r="{q}" fill="url(#{sh})"/>' if sh else "")
E = lambda x, y, a, b, c, sh=None, ex="": f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{c}" {ex}/>' + (f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="url(#{sh})" {ex}/>' if sh else "")
def g(body, dx=0, dy=0, rot=0, sx=1., sy=None): return f'<g transform="translate({dx} {dy}) rotate({rot}) scale({sx} {sx if sy is None else sy})">{body}</g>'
def T(x, y, s, size, c=INK, ex='text-anchor="middle"'): return f'<text x="{x}" y="{y}" font-family="Anton" font-size="{size}" fill="{c}" {ex}>{s}</text>'

# a yuzu, the citrus that floats in Japanese winter baths; it lives on his head
yuzu = lambda q=54: C(0, 0, q, YUZU, "o") + "".join(C(x * q / 54, y * q / 54, 3.4, "#c98a12") for x, y in ((-24, -6), (-8, 18), (16, 6), (28, -14), (-30, 14), (4, -20), (10, 32))) + S(f"M0 {-q + 6}V{-q - 14}", "#5b4a22", 9) + P(f"M2 {-q - 8}C26 {-q - 40} 62 {-q - 34} 74 {-q - 14}C48 {-q + 4} 20 {-q + 4} 2 {-q - 8}Z", LEAF)
fur = lambda pts, c=FURD, w=7, ex='opacity=".6"': S("".join(f"M{x} {y}l{a} {b}" for x, y, a, b in pts), c, w, ex)

# the head from the front: a loaf with a nose -----------------------------------------------------------------------------
def fhead(mood="calm", hat="yuzu", specs=False):
    s = "".join(E(k * 128, -150, 44, 48, FURD, "o") + E(k * 128, -142, 25, 30, "#5a3820") for k in (-1, 1))
    s += P("M-158 -40C-162 -150 -100 -206 0 -206C100 -206 162 -150 158 -40L166 84C170 176 106 220 0 220C-106 220 -170 176 -166 84Z", FUR, "o")
    s += fur([(-40, -186, -6, 26), (0, -192, 0, 30), (40, -186, 6, 26), (-140, 20, 12, 22), (140, 20, -12, 22), (-150, 60, 14, 20), (150, 60, -14, 20)])
    s += P("M-126 34C-128 -34 -78 -62 0 -62C78 -62 128 -34 126 34L134 104C136 176 86 208 0 208C-86 208 -136 176 -134 104Z", MUZ, "o")
    s += P("M-84 -26C-60 -50 60 -50 84 -26C92 8 50 34 0 34C-50 34 -92 8 -84 -26Z", NOSE, None) + "".join(E(k * 40, -4, 19, 12, "#150c08", None, f'transform="rotate({k * -18} {k * 40} -4)"') for k in (-1, 1)) + S("M-50 -32Q0 -44 50 -32", "#8a6a55", 7, 'opacity=".7"')
    s += S("M0 34V98", NOSE, 9) + "".join(C(k * x, y, 5, NOSE) for k in (-1, 1) for x, y in ((66, 78), (92, 92), (74, 112)))
    if mood == "shock": s += E(0, 146, 40, 46, "#2a100b") + E(0, 172, 26, 16, "#c9584a") + P("M-20 104H20V128C10 134 -10 134 -20 128Z", "#fff8e6", None)
    elif mood == "bliss": s += S("M-62 104Q-30 142 0 108Q30 142 62 104", NOSE, 11)
    elif mood == "hot": s += S("M-60 116Q0 98 60 116", NOSE, 11) + P("M-6 110H46C50 168 40 196 20 196C0 196 -10 168 -6 110Z", "#d9695a") + S("M20 122V170", "#a5443a", 5)
    elif mood == "smug": s += S("M-56 116Q10 142 70 92", NOSE, 11)
    else: s += S("M-58 118Q0 104 58 118", NOSE, 11)
    for k in (-1, 1):
        x, y = k * 102, -92
        if mood == "bliss": s += S(f"M{x - 26} {y - 2}Q{x} {y + 26} {x + 26} {y - 2}", NOSE, 12)
        elif mood == "shock": s += E(x, y, 35, 40, "#fff8ea") + C(x, y + 2, 11, INK) + S(f"M{x - 30} {y - 62}L{x + 30} {y - 66 + k * 4}", FURD, 12)
        else:
            q = {"left": -11, "right": 11}.get(mood, 0); wide = mood in ("left", "right")
            s += E(x, y, 27, 28, "#fff3dc" if wide else NOSE) + (C(x + q, y + 4, 16, NOSE) + C(x + q - 5, y - 2, 5, "#fff") if wide else C(x - 8, y + 6, 6, "#fff"))
            s += P(f"M{x - 32} {y + (-6 if not wide else -16)}C{x - 34} {y - 42} {x + 34} {y - 42} {x + 32} {y + (-6 if not wide else -16)}Z", FURL, None) + S(f"M{x - 32} {y + (-6 if not wide else -16)}H{x + 32}", FURD, 7)
    if mood == "hot": s += "".join(E(k * 128, -34, 32, 20, RED, None, 'opacity=".5"') for k in (-1, 1)) + "".join(P(f"M{x} {y}C{x + 20} {y + 30} {x + 18} {y + 52} {x} {y + 52}C{x - 18} {y + 52} {x - 20} {y + 30} {x} {y}Z", "#9fd8e4", "o") for x, y in ((-172, -120), (176, -80), (-60, -176)))
    if specs: s += "".join(C(k * 98, -90, 50, "#dff1f0") .replace("/>", ' opacity=".35"/>') + f'<circle cx="{k * 98}" cy="-90" r="50" fill="none" stroke="{INK}" stroke-width="13"/>' for k in (-1, 1)) + S("M-48 -96Q0 -116 48 -96", INK, 13)
    if hat == "yuzu": s += g(yuzu(), 0, -248, 6)
    if hat == "towel": s += P("M-96 -196C-60 -232 60 -232 96 -196L104 -224C70 -274 -70 -274 -104 -224Z", CREAM) + S("M-98 -214C-60 -246 60 -246 98 -214", BLUE, 10)
    if hat == "herb": s += g("".join(P(f"M0 0C-14 -30 -10 -64 0 -78C10 -64 14 -30 0 0Z", LEAF, "o", "") if a == 0 else g(P("M0 0C-14 -30 -10 -64 0 -78C10 -64 14 -30 0 0Z", LEAF, "o"), 0, 0, a) for a in (-46, 0, 46)), 0, -196)
    return s
# the body from the front, upright, 560 px wide; the head sits at (350, 330) --------------------------------------------------------
tie = P("M-26 0H26L16 34H-16Z", RED) + P("M-16 34H16L38 170L0 214L-38 170Z", RED) + S("M-26 88L30 66M-32 138L36 112", "#ffd9a0", 9)
paw = lambda x, y, k=1: E(x, y, 42, 36, FURD, "o") + S(f"M{x - 18} {y + 24}v12M{x} {y + 28}v12M{x + 18} {y + 24}v12", NOSE, 8)
def front(mood="calm", arms="down", hat="yuzu", specs=False, necktie=True):
    s = P("M350 430C190 430 128 560 118 760C112 900 150 1000 230 1016H470C550 1000 588 900 582 760C572 560 510 430 350 430Z", FUR, "o") + P("M350 560C250 560 214 680 216 820C218 930 262 990 350 990C438 990 482 930 484 820C486 680 450 560 350 560Z", FURL, "o")
    s += "".join(E(350 + k * 116, 1008, 74, 32, FURD, "o") for k in (-1, 1)) + fur([(150, 700, 10, 34), (142, 790, 8, 34), (550, 700, -10, 34), (558, 790, -8, 34), (166, 880, 14, 30), (534, 880, -14, 30)])
    if necktie: s += g(tie, 350, 540)
    arm = lambda d: S(d, FURD, 84) + S(d, FUR, 74)
    if arms == "down": s += arm("M196 590C160 660 150 720 168 790") + arm("M504 590C540 660 550 720 532 790") + paw(170, 806) + paw(530, 806)
    if arms == "hold": s += arm("M196 600C176 690 200 748 262 766") + arm("M504 600C524 690 500 748 438 766") + paw(268, 772) + paw(432, 772)
    if arms == "up": s += arm("M196 590C160 660 150 720 168 790") + paw(170, 806) + arm("M508 596C584 560 612 500 616 420") + paw(616, 404)
    if arms == "present": s += arm("M196 600C176 690 200 748 262 766") + paw(268, 772) + arm("M504 600C560 640 602 640 636 600") + paw(644, 584)
    return s + g(fhead(mood, hat, specs), 350, 330)
save("c_calm", 700, 1050, front()); save("c_hold", 700, 1050, front("calm", "hold")); save("c_smug", 700, 1050, front("smug", "hold")); save("c_bliss", 700, 1050, front("bliss", "down", necktie=False)); save("c_host", 700, 1050, front("smug", "present"))
save("c_soak", 700, 1050, front("calm", "down", necktie=False)); save("c_specs", 700, 1050, front("calm", "hold", specs=True)); save("c_dip", 760, 1050, front("bliss", "up", necktie=False)); save("c_hot", 700, 1050, front("hot", "down", "towel", necktie=False)); save("c_soup", 700, 1050, front("calm", "down", "herb", necktie=False)); save("c_check", 700, 1050, front("calm", "up", specs=True, necktie=False)); save("c_salt", 700, 1050, front("left", "down", necktie=False))
# the eleven colleagues: no tie, one of three looks
for n, m in (("k_calm", "calm"), ("k_left", "left"), ("k_right", "right"), ("k_shock", "shock")): save(n, 700, 1050, front(m, "down", necktie=False))

# from the side, on all fours, facing right; feet on y = 640 -----------------------------------------------------------------------------
def shead(mood="calm", case=False):   # around the cheek
    s = E(-66, -112, 34, 40, FURD, "o") + P("M-110 -30C-112 -104 -40 -122 24 -112C92 -108 176 -92 190 -40C204 20 190 78 140 92C60 110 -40 116 -96 84Z", FUR, "o") + P("M92 -98C160 -92 188 -70 192 -30C202 30 188 76 140 90C108 96 88 60 86 0Z", MUZ, "o") + P("M150 -84C186 -78 198 -52 192 -28C172 -22 146 -36 138 -62Z", NOSE, None)
    s += E(-66, -108, 19, 24, "#5a3820")
    if mood == "shock": s += C(34, -56, 32, "#fff8ea") + C(38, -54, 10, INK) + P("M186 44C150 40 112 48 104 72C112 104 158 100 176 86Z", "#2a100b", None) + P("M150 40H170V62H152Z", "#fff8e6", None)
    else: s += E(34, -54, 23, 24, NOSE) + C(28, -50, 6, "#fff") + P("M6 -60C6 -94 62 -94 62 -60Z", FURL, None) + S("M6 -60H62", FURD, 7) + S("M188 46C150 40 120 52 100 74", NOSE, 11)
    s += "".join(C(x, y, 5, NOSE) for x, y in ((112, 6), (132, 20), (110, 32)))
    if case: s += S("M112 90C112 60 196 60 196 90", "#5d3a20", 15) + P("M62 92H250V214H62Z", "#7b4a26") + S("M62 132H250", "#54301a", 9) + P("M138 120H176V148H138Z", MUST) + S("M70 100H242V206H70Z", "#54301a", 6)
    return s + g(yuzu(), -10, -166, -4)
def side(mood="calm", legs="a", case=False, tied=True, ice=False):
    lx = {"a": ((196, -34), (322, 26), (540, 38), (652, -26)), "b": ((206, 30), (310, -34), (556, -36), (640, 34)), "s": ((170, -14), (330, -8), (516, 6), (676, 12))}[legs]; s = ""
    leg = lambda x, d, c: S(f"M{x} 470L{x + d} 604", c, 78) + E(x + d + 12, 622, 50, 24, FURD, "o")
    s += leg(*lx[1], "#8f5c2e") + leg(*lx[2], "#8f5c2e")
    s += P("M96 380C96 240 210 176 380 176C540 176 700 216 716 340C726 450 660 540 520 548C400 560 250 562 180 540C120 520 96 460 96 380Z", FUR, "o") + E(400, 500, 210, 46, FURL, None, 'opacity=".6"') + leg(*lx[0], FUR) + leg(*lx[3], FUR)
    s += fur([(180, 260, -18, 24), (240, 226, -20, 24), (300, 206, -22, 24), (370, 200, -24, 22), (150, 330, -14, 28), (440, 206, -24, 22), (220, 320, -18, 24), (290, 290, -20, 24), (360, 280, -20, 24)])
    if tied: s += g(tie, 690, 392, -8, .86)
    if ice: s += "".join(P(f"M{x + d - 58} 530L{x + d + 62} 522L{x + d + 72} 664L{x + d - 66} 668Z", "#a9dcec", "o", 'opacity=".9"') + S(f"M{x + d - 40} 560L{x + d - 8} 548M{x + d + 20} 600L{x + d + 46} 640", "#fff", 9) for x, d in lx)
    return s + g(shead(mood, case), 730, 268)
save("s_walka", 1000, 700, side(case=True)); save("s_walkb", 1000, 700, side(legs="b", case=True)); save("s_stand", 1000, 700, side(legs="s", tied=False)); save("s_ice", 1000, 700, side("shock", "s", tied=False, ice=True)); save("s_shock", 1000, 700, side("shock", "a", tied=False))

# paper things ----------------------------------------------------------------------------------------------------------
save("letter", 520, 400, P("M10 14L510 6L514 390L6 396Z", CREAM, None) + S("M46 62H214", "#b9b2a2", 10) + S("M46 88H150", "#b9b2a2", 10) + T(260, 276, "I QUIT", 176, RED) + S("M300 340C330 306 352 360 380 330C396 314 410 350 470 326", INK, 8) + C(92, 336, 34, "none") + E(92, 338, 30, 26, "#8a5a33", None, 'opacity=".55"') + "".join(E(92 + x, 300 + y, 10, 13, "#8a5a33", None, 'opacity=".55"') for x, y in ((-28, 4), (0, -6), (28, 4))))
tw = "".join(S(f"M{196 - (i % 2) * 6} {y}H{356 + (i % 3) * 5}", "#dff0f4", 5) for i, y in enumerate(range(96, 560, 19)))
save("plan", 760, 640, P("M8 20C250 4 520 30 752 12L744 620C500 636 240 610 14 628Z", "#2b6b8f", None) + S("M30 44H728M30 596H728M30 44V596M728 44V596", "#9fcbd8", 4) + "".join(S(f"M{x} 46V594", "#5a93ad", 1.6) for x in range(70, 728, 40)) + "".join(S(f"M32 {y}H726", "#5a93ad", 1.6) for y in range(84, 596, 40)) + S("M190 566V84H366V566M150 566H410", "#fff", 8) + tw + P("M190 420H366V486H190Z", MUST, None) + S("M190 420H366V486H190Z", "#fff", 7) + "".join(S(f"M{x} 404q-14 -16 0 -32t0 -32", "#fff", 7) for x in (236, 278, 320)) + S("M372 452H454", "#fff", 7) + T(578, 480, "ONSEN", 84, "#fff") + T(570, 150, "TRX, KL", 58, "#dff0f4") + S("M470 178H670", "#dff0f4", 5))
save("dipper", 520, 300, S("M150 150L486 44", "#1f5a96", 34) + S("M156 140L480 40", "#6aa6dd", 8) + P("M12 104C40 86 150 86 178 104L164 240C130 264 60 264 26 240Z", BLUE) + E(95, 106, 83, 22, "#1f5a96"))
save("bucket", 760, 640, P("M30 60H730L664 590C560 632 200 632 96 590Z", RED) + S("M44 176H716", "#b43a18", 12) + P("M12 40C200 10 560 10 748 40L742 104C560 76 200 76 18 104Z", "#f0673f") + S("M80 90C140 330 620 330 680 90", "#e9e2d2", 14, 'opacity=".95"') + S("M330 268H430", BLUE, 30))
carrot = lambda q: C(0, 0, q, "#ee8a34", "o") + f'<circle r="{q * .62}" fill="none" stroke="#f9bd7c" stroke-width="7"/>' + C(0, 0, q * .2, "#f9bd7c")
save("carrot", 160, 160, g(carrot(70), 80, 80)); save("leek", 150, 150, g(C(0, 0, 62, "#8cbf5a", "o") + C(0, 0, 44, "#e8f3c8") + f'<circle r="28" fill="none" stroke="#8cbf5a" stroke-width="8"/>', 75, 75)); save("mush", 260, 220, P("M20 120C20 40 80 14 130 14C180 14 240 40 240 120C200 142 60 142 20 120Z", "#b98a5c") + P("M100 126H160L170 200C150 212 110 212 90 200Z", CREAM) + S("M80 60L110 80M150 50L140 80M190 76L170 96", CREAM, 9))
save("shaker", 420, 640, P("M70 210H350L386 560C388 612 350 628 210 628C70 628 32 612 34 560Z", "#e7f1f3") + P("M56 380H364L384 560C386 606 350 620 210 620C70 620 34 606 36 560Z", "#ffffff", None) + P("M66 214C60 90 130 20 210 20C290 20 360 90 354 214Z", "#9aa4a8") + "".join(C(x, y, 11, INK) for x, y in ((210, 62), (160, 88), (260, 88), (210, 112), (130, 130), (290, 130))) + T(210, 520, "SALT", 130, INK))
save("spoon", 300, 1100, S("M150 420V1070", "#c9cfd1", 52) + S("M138 430V1060", "#fff", 12, 'opacity=".7"') + E(150, 220, 132, 200, "#c9cfd1", "o") + E(150, 226, 100, 164, "#aab3b6", "o"))
save("fuji", 1500, 620, P("M10 610C300 520 470 260 610 96C660 70 840 70 890 96C1030 260 1200 520 1490 610Z", "#5b86b0") + P("M610 96C660 70 840 70 890 96C940 156 992 226 1040 290L972 250L920 330L850 246L772 340L700 250L636 326L560 226L486 300C530 226 572 146 610 96Z", CREAM))
save("eq", 560, 700, P("M8 10H552V690H8Z", CREAM, None) + P("M8 10H552V150H8Z", TEAL, None) + T(280, 118, "ONE EQUINE", 92, CREAM) + "".join(P(f"M{70 + i * 150} {250 + (i % 2) * 40}H{180 + i * 150}V560H{70 + i * 150}Z", c) + "".join(S(f"M{88 + i * 150} {y}H{162 + i * 150}", CREAM, 9, 'opacity=".75"') for y in range(290 + (i % 2) * 40, 550, 34)) for i, c in enumerate(("#8a6a4a", "#a5835f", "#8a6a4a"))) + S("M40 562H520", INK, 8) + T(280, 654, "FINISHED", 72, INK))
save("lv", 300, 300, P("M10 14L290 8L292 288L8 292Z", CREAM, None) + P("M10 14L290 8V84H10Z", RED, None) + "".join(P(f"M{34 + (i % 5) * 48} {112 + (i // 5) * 42}h32v26h-32Z", "#cfc6b2", None) for i in range(20)))
save("mag", 330, 470, S("M165 300L165 446", "#7b4a26", 40) + S("M156 310V440", "#b9824f", 9) + C(165, 160, 140, FUR, "o") + E(165, 170, 84, 84, NOSE) + C(136, 146, 20, "#fff") + P("M66 156C60 40 270 40 264 156Z", FURL, None) + S("M66 156H264", FURD, 16) + f'<circle cx="165" cy="160" r="136" fill="none" stroke="{INK}" stroke-width="30"/>' + S("M84 120C100 84 130 66 160 62", "#fff", 14))
save("bag", 260, 330, S("M80 110C80 20 180 20 180 110", "#5d3a20", 13) + P("M20 100H240L252 322H8Z", MUST) + T(130, 250, "MALL", 88, INK))
save("roll", 300, 640, P("M40 40C40 10 260 10 260 40V600C260 630 40 630 40 600Z", "#2b6b8f") + E(150, 42, 110, 28, "#dff0f4") + E(150, 42, 60, 15, "#2b6b8f") + P("M40 250H260V360H40Z", RED) + T(150, 298, "FLOOR", 46, CREAM) + T(150, 348, "PLANS", 46, CREAM))
