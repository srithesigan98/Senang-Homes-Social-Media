"""Comic-book drawing kit: inked SVG characters, hands, bursts and bubbles. Shared by the comic explainers."""
import math, random
INK = "#141414"
HIM = dict(skin="#e9a978", shade="#c98352", hair="#1b1b22", shirt="#f4c531", hp="M140 316q-34-150 40-214q-10-44 40-60q6 28 30 20q40-62 120-56q-8 26 26 26q92-12 140 66q-22 2-20 22q60 86 40 196q-30-30-40-96q-44 8-96-40q-60 44-140 18q-70 8-100 40q-20 40-40 78z")
NB = dict(skin="#c98a5a", shade="#a56a3e", hair="#2a1a12", shirt="#e8505b", hp="M138 310q-30-250 214-250q240 0 210 250q-26-20-34-74q-20-54-84-58q-120 26-216-12q-52 24-58 74q-6 44-32 70z")

def k(w=11, fill=None):
    f = f' fill="{fill}"' if fill else ""
    return f'stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"{f}'

NOSE = f'<path d="M352 372q-26 44-4 58q14 8 26 0" {k(11,"none")}/>'
def eyes(i, rx=54, ry=62, r=13):
    return (f'<g id="{i}-eyes"><ellipse cx="262" cy="338" rx="{rx}" ry="{ry}" {k(11,"#fff")}/><ellipse cx="438" cy="338" rx="{rx}" ry="{ry}" {k(11,"#fff")}/>'
            f'<g id="{i}-pup"><circle cx="266" cy="344" r="{r}" fill="{INK}"/><circle cx="434" cy="344" r="{r}" fill="{INK}"/></g></g>')

def face(i, mood):
    a = f"{i}-{mood}"
    if mood == "shock":
        g = f'<path d="M205 262q35-34 78-14M417 248q43-20 78 14" {k(16,"none")}/>' + eyes(a) + NOSE + f'<g id="{a}-m"><path d="M286 502q64-56 128 0q26 96-64 98q-90-2-64-98z" {k(11,"#5b0f12")}/><path d="M306 566q44-34 88 0q-14 32-44 32t-44-32z" fill="#e8505b"/></g>'
    elif mood == "smug":
        g = (f'<g id="{a}-brow"><path d="M206 286q44-40 84-10M410 262q46-34 88 14" {k(16,"none")}/></g><path d="M212 344q48-34 98 0q-48 34-98 0zM392 344q48-34 98 0q-48 34-98 0z" {k(11,"#fff")}/>'
             f'<g id="{a}-pup"><circle cx="276" cy="342" r="15" fill="{INK}"/><circle cx="456" cy="342" r="15" fill="{INK}"/></g><path d="M208 338q50-26 104 0M388 338q50-26 104 0" {k(13,"none")}/>' + NOSE
             + f'<path d="M254 482q96 50 206-22q-14 104-102 108q-84 0-104-86z" {k(11,"#fff")}/><path d="M268 516q88 30 176-14M320 508v52M382 500v60" {k(5,"none")}/>')
    elif mood == "happy":
        g = (f'<path d="M206 262q40-40 84-20M410 242q44-20 84 20" {k(16,"none")}/><path d="M210 356q50-72 104 0M386 356q50-72 104 0" {k(17,"none")}/>' + NOSE
             + f'<path d="M250 468q100 44 200 0q-6 128-100 128t-100-128z" {k(11,"#5b0f12")}/><path d="M264 482q86 32 172 0l-6 34q-80 28-160 0z" fill="#fff"/><path d="M300 566q50-34 100 0q-22 26-50 26t-50-26z" fill="#e8505b"/>')
    elif mood == "worry":
        g = f'<path d="M206 284q30-42 84-46M410 238q54 4 84 46" {k(16,"none")}/>' + eyes(a) + NOSE + f'<path d="M286 528q16-26 32 0t32 0t32 0t32 0" {k(13,"none")}/>'
    elif mood == "cry":
        g = (f'<path d="M206 276q30-38 84-40M410 236q54 2 84 40" {k(16,"none")}/><path d="M214 306l78 34l-78 36M486 306l-78 34l78 36" {k(16,"none")}/>' + NOSE
             + f'<path d="M262 500q88-70 176 0q20 108-88 108t-88-108z" {k(11,"#5b0f12")}/><path d="M292 580q58-44 116 0q-18 26-58 26t-58-26z" fill="#e8505b"/>'
             + f'<path d="M232 382q-30 90-26 176q26 26 52 0q-2-92 18-172zM468 382q30 90 26 176q-26 26-52 0q2-92-18-172z" {k(8,"#7fd6ff")}/>')
    return f'<g id="{a}">{g}</g>'

def bust(i, who, moods, x, y, s, rot=0, sweat=False, extra=""):
    c = who
    sw = f'<g id="{i}-sweat"><path d="M112 236q-38 52-8 76q34 4 34-28q0-22-26-48zM592 190q-38 52-8 76q34 4 34-28q0-22-26-48z" {k(8,"#7fd6ff")}/></g>' if sweat else ""
    return f'''<g transform="translate({x} {y}) scale({s}) rotate({rot} 350 640)"><g id="{i}"><g id="{i}-body"><path d="M20 2400V900q10-190 190-214l140 40l140-40q180 24 190 214V2400z" {k(11,c["shirt"])}/><path d="M262 610v98q88 78 176 0v-98z" {k(11,c["shade"])}/><path d="M210 690l140 116l140-116l36 24l-120 150l-56-48l-56 48l-120-150z" {k(11,"#fff")}/></g>
<g id="{i}-head"><ellipse cx="146" cy="372" rx="40" ry="56" {k(11,c["skin"])}/><ellipse cx="554" cy="372" rx="40" ry="56" {k(11,c["skin"])}/><path d="M150 300q0-200 200-200t200 200q14 190-56 280q-66 78-144 78t-144-78q-70-90-56-280z" {k(11,c["skin"])}/><path d="M500 250q50 200-20 330q-60 78-130 78q120-60 150-200z" fill="{c["shade"]}"/><path d="{c["hp"]}" {k(11,c["hair"])}/>{"".join(face(i,m) for m in moods)}{sw}</g>{extra}</g></g>'''

def limb(parts, fill, ink=20):
    """Union-outlined strokes: every ink pass first, then every fill pass. parts = [(path, width)]"""
    a = "".join(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w+ink}" stroke-linecap="round" stroke-linejoin="round"/>' for d, w in parts)
    return a + "".join(f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>' for d, w in parts)

def hand(pose, skin, x=0, y=0, rot=0, s=1):
    if pose == "open":
        g = limb([("M0 20V-46", 82), ("M-32-70L-58-146", 30), ("M-9-80L-16-174", 31), ("M18-80L28-170", 31), ("M40-62L70-134", 28), ("M-30-14L-86-58", 31)], skin)
    elif pose == "point":
        g = limb([("M-14-14H20", 92), ("M-28-50L-30-196", 34)], skin) + f'<path d="M4-58v40M30-52v36" {k(9,"none")}/>' + limb([("M-46 6L6 14", 28)], skin, 16)
    else:
        g = limb([("M-18-14H22", 96)], skin) + f'<path d="M-22-60v42M4-62v44M30-56v40" {k(9,"none")}/>' + limb([("M-50 8L8 18", 30)], skin, 16)
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{g}</g>'

def burst(cx, cy, rx, ry, n=14, inner=.74, fill="#fff", w=11, seed=1):
    r = random.Random(seed); p = []
    for i in range(n * 2):
        t = math.pi * i / n - math.pi / 2; q = (1 + r.uniform(-.07, .09)) if i % 2 == 0 else inner
        p.append(f"{cx+rx*q*math.cos(t):.0f} {cy+ry*q*math.sin(t):.0f}")
    return f'<path d="M{"L".join(p)}z" {k(w, fill)}/>'

def bubble(cx, cy, rx, ry, tail, fill="#fff", w=11):
    e = f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"'; t = f'<path d="{tail}"'
    return f'{e} {k(w*2, fill)}/>{t} {k(w*2, fill)}/>{e} fill="{fill}"/>{t} fill="{fill}"/>'

def cloud(cs, fill="#fff"):
    return "".join(f'<circle cx="{x}" cy="{y}" r="{r+11}" fill="{INK}"/>' for x, y, r in cs) + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>' for x, y, r in cs)

def tx(x, y, size, s, fill=INK, a="start", stroke=None, w=0, i=None, font="Bangers", extra=""):
    st = f' stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" paint-order="stroke"' if stroke else ""
    return f'<text{f" id={chr(34)}{i}{chr(34)}" if i else ""} x="{x}" y="{y}" font-size="{size}" font-family="{font}" fill="{fill}" text-anchor="{a}"{st} {extra}>{s}</text>'

def strip(i, x, y, w, h, s, size, bg, fg=INK, rot=0):
    return f'<g id="{i}"><g transform="rotate({rot} {x+w/2} {y+h/2})"><rect x="{x+13}" y="{y+13}" width="{w}" height="{h}" fill="{INK}"/><rect x="{x}" y="{y}" width="{w}" height="{h}" {k(11,bg)}/>{tx(x+w/2, y+h/2+size*.355, size, s, fg, "middle")}</g></g>'

def rays(i, cx, cy, n, col, R=2400):
    return f'<g id="{i}">' + "".join(f'<path d="M{cx} {cy}L{cx+R*math.cos(2*math.pi*a/n):.0f} {cy+R*math.sin(2*math.pi*a/n):.0f}L{cx+R*math.cos(2*math.pi*(a+.5)/n):.0f} {cy+R*math.sin(2*math.pi*(a+.5)/n):.0f}z" fill="{col}"/>' for a in range(n)) + "</g>"

def dots(i, col, op=.5, r=7, box=(0, 0, 1080, 1920)):
    return f'<pattern id="{i}" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="13" cy="13" r="{r}" fill="{col}" opacity="{op}"/></pattern><rect x="{box[0]}" y="{box[1]}" width="{box[2]}" height="{box[3]}" fill="url(#{i})"/>'

def calendar(i, x, y, w, h, month, num, size, numid=None):
    return f'''<g id="{i}"><rect x="{x+14}" y="{y+14}" width="{w}" height="{h}" fill="{INK}"/><rect x="{x}" y="{y}" width="{w}" height="{h}" {k(11,"#fffdf6")}/><g{f' id="{numid}"' if numid else ""}>{tx(x+w/2, y+h*.27+(h*.73)/2+size*.36, size, num, INK, "middle")}</g>
<rect x="{x}" y="{y}" width="{w}" height="{h*.27:.0f}" {k(11,"#d6241f")}/>{tx(x+w/2, y+h*.135+h*.07, h*.2, month, "#fff", "middle")}<path d="M{x+w*.25:.0f} {y-20}v44M{x+w*.75:.0f} {y-20}v44" {k(16,"none")}/></g>'''

def bundle(i, x, y):
    return f'<g id="{i}"><rect x="{x}" y="{y}" width="172" height="74" rx="8" {k(9,"#5fcf86")}/><path d="M{x+14} {y+20}h34M{x+14} {y+38}h34M{x+14} {y+56}h34M{x+124} {y+20}h34M{x+124} {y+38}h34M{x+124} {y+56}h34" stroke="#2b8a50" stroke-width="6"/><rect x="{x+56}" y="{y}" width="60" height="74" {k(8,"#fff")}/>{tx(x+86, y+53, 42, "RM", "#1c6b3b", "middle")}</g>'

def note(i, x, y, rot=0):
    return f'<g transform="translate({x} {y}) rotate({rot})"><g id="{i}"><rect x="-62" y="-34" width="124" height="68" rx="6" {k(8,"#5fcf86")}/><circle r="20" {k(6,"#c9f2d6")}/><path d="M-46-18v36M46-18v36" stroke="#2b8a50" stroke-width="6"/></g></g>'
