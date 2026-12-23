#!/usr/bin/env python3
"""Builds compositions/page.html (one comic page, 3x4 panels, camera moves over it), captions.html and index.html."""
import html, json, subprocess
from pathlib import Path
from art import *
R = Path(__file__).resolve().parent.parent
FILM = 24.2
START = {"vo01": .10, "vo02": 1.72, "vo03": 8.40, "vo04": 13.82, "vo05": 15.55, "vo06": 20.50, "vo07": 23.05}
dur = lambda f: round(float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(R / f)])), 2)
P = {}  # id: (col, row, svg)

# 1 hook -------------------------------------------------------------------
arm = lambda i, d, c, h: f'<g id="{i}">{limb([(d, 96)], c)}{h}</g>'
P["p1"] = (0, 0, f'''<rect width="1080" height="1920" fill="#ff8a3c"/>{rays("p1-rays",540,900,18,"#ff5a3c")}{dots("d1","#c81f1f",.5)}
{arm("a1-al","M236 1500Q20 1330 176 1090",HIM["shirt"],hand("open",HIM["skin"],196,1050,14,1.05))}{arm("a1-ar","M844 1500Q1060 1330 904 1090",HIM["shirt"],hand("open",HIM["skin"],884,1050,-14,1.05))}
{bust("a1",HIM,["shock"],190,498,1,0,True)}
{strip("t1a",120,292,430,150,"HE SOLD",142,"#fff",rot=-2)}{strip("t1b",120,440,768,166,"1 DAY EARLY!",168,"#ffe14d",rot=-2)}
<g id="price1">{burst(495,1194,420,112,18,.86,"#d6241f",13,3)}{tx(495,1243,140,"-RM13,500","#fff","middle",INK,20)}</g>''')
# 2 same condo, same profit --------------------------------------------------
def window(x, i, who, moods):
    return f'''<rect x="{x}" y="462" width="410" height="470" {k(13,"#ffd98a")}/><clipPath id="c{i}"><rect x="{x}" y="462" width="410" height="470"/></clipPath><g clip-path="url(#c{i})">{bust(i,who,moods,x+205-350*.72,482,.72)}</g><rect x="{x}" y="462" width="410" height="470" {k(13,"none")}/><path d="M{x-26} 940h462v44h-462z" {k(11,"#fff")}/>'''
P["p2"] = (1, 0, f'''<rect width="1080" height="1920" fill="#36c5e0"/>{dots("d2","#0b6e8f",.45)}<path d="M50 250H1030V1920H50z" {k(13,"#fff1cf")}/><path d="M20 210H1060V280H20z" {k(13,"#ff8a3c")}/>
{strip("t2",120,306,560,122,"SAME CONDO",118,"#142E2B","#ffe14d")}{window(96,"a2",HIM,["smug","happy"])}{window(574,"b2",NB,["smug","happy"])}
<path d="M50 1290H1030V1330H50z" {k(11,"#ff8a3c")}/><path d="M390 1890V1480q150-130 300 0V1890z" {k(13,"#0b6e8f")}/><path d="M540 1420V1890M440 1650v70M640 1650v70" {k(11,"none")}/>
{"".join(f'<rect x="{x}" y="1420" width="190" height="260" {k(11,"#ffd98a")}/><path d="M{x+95} 1420v260M{x} 1550h190" {k(8,"none")}/>' for x in (120,770))}
<path d="M40 1890q-10-150 110-150q30-90 130-50q100 20 90 200zM710 1890q-10-150 110-160q60-80 140-20q110 20 100 180z" {k(12,"#2fae66")}/>
{"".join(note(f"n{j}",x,y,q) for j,(x,y,q) in enumerate([(150,1120,-18),(300,1370,14),(470,1250,-8),(640,1390,20),(820,1190,-14),(930,1360,10),(210,1540,24),(870,1560,-20)]))}
<g id="profit">{burst(500,1050,455,104,20,.86,"#fff",12,5)}{tx(500,1086,102,"+RM100,000 EACH","#0c8f4a","middle")}</g>''')
# 3 a day later --------------------------------------------------------------
P["p3"] = (2, 0, f'''<rect width="1080" height="1920" fill="#ffd23f"/>{rays("p3-rays",700,900,16,"#ffbe1a")}{dots("d3","#e07a00",.35)}
{bust("b3",NB,["happy","smug"],356,436,1.06,2)}
{calendar("cal3",120,322,390,440,"MARCH","11",300,"cal3-11")}<g id="cal3-10"><rect x="126" y="446" width="378" height="310" fill="#fffdf6"/>{tx(315,702,300,"10",INK,"middle")}<path d="M126 740q190 30 378 0" {k(6,"none")}/></g>
<g id="t3">{burst(288,960,204,168,13,.8,"#d6241f",12,8)}{tx(288,948,92,"1 DAY","#fff","middle")}{tx(288,1034,92,"LATER","#ffe14d","middle")}</g>''')
# 4 the split -----------------------------------------------------------------
P["p4"] = (2, 1, f'''<clipPath id="c4a"><path d="M30 30H1050V880L30 1000z"/></clipPath><clipPath id="c4b"><path d="M30 1036L1050 916V1890H30z"/></clipPath><rect width="1080" height="1920" fill="#fffaf0"/>
<g clip-path="url(#c4a)"><rect width="1080" height="1100" fill="#ff8a3c"/>{rays("p4-rays",330,560,18,"#ff5a3c")}{dots("d4a","#c81f1f",.5)}{bust("a4",HIM,["happy","shock"],-20,290,.98,0,True)}<g id="tag4a">{burst(752,520,238,172,16,.82,"#fff",12,4)}{tx(752,506,84,"TAX",INK,"middle")}{tx(752,588,84,"RM13,500","#d6241f","middle")}</g></g>
<g clip-path="url(#c4b)"><rect y="880" width="1080" height="1040" fill="#36c5e0"/>{dots("d4b","#0b6e8f",.45,7,(0,880,1080,1040))}{bust("b4",NB,["smug","happy"],420,960,1.02)}<g id="tag4b">{bubble(320,1130,196,118,"M430 1200L560 1290L480 1150z")}{tx(320,1126,92,"I PAID","#0a7d3c","middle")}{tx(320,1212,92,"ZERO!","#0a7d3c","middle")}</g></g>
<path d="M30 30H1050V880L30 1000zM30 1036L1050 916V1890H30z" {k(16,"none")}/>''')
# 5 year five -------------------------------------------------------------------
def pile(pre, base=1118, cx=420):
    o = ""; n = 0
    for r, c in enumerate((4, 3, 2)):
        for j in range(c):
            o += bundle(f"{pre}{n}", cx - c * 89 + j * 178 + 3, base - 74 * (r + 1)); n += 1
    return o
def taxarm(i, front=""):
    return f'''<g id="{i}">{limb([("M190 6H520",150)],"#24335f")}<rect x="96" y="-92" width="66" height="196" rx="10" {k(11,"#fff")}/>{tx(330,46,124,"TAX","#ffe14d","middle")}{limb([("M20-34H70",92),("M20 30H70",60)],"#f2c9a4")}{front}{limb([("M30-60L-50-70",38),("M22-18L-62-26",38),("M26 24L-50 22",36)],"#f2c9a4",18)}{limb([("M40 56L-20 78",36)],"#f2c9a4",18)}</g>'''
P["p5"] = (1, 1, f'''<rect width="1080" height="1920" fill="#ffd23f"/>{rays("p5-rays",420,1000,18,"#ffb52e")}{dots("d5","#e07a00",.35)}
{strip("t5",120,300,430,142,"YEAR 5",140,"#d6241f","#fff",-2)}<g id="pct5">{burst(690,560,196,170,14,.8,"#fff",12,9)}{tx(690,622,176,"15%","#d6241f","middle")}</g>
<g id="bill5"><rect x="133" y="523" width="336" height="222" fill="{INK}"/><rect x="120" y="510" width="336" height="222" {k(11,"#fffdf6")}/>{tx(288,606,88,"RM13,500","#d6241f","middle")}{tx(288,662,33,"after the RM10,000",INK,"middle",font="ComicNeue")}{tx(288,702,33,"exemption",INK,"middle",font="ComicNeue")}</g>
{bust("a5",HIM,["worry","cry"],80,1232,.92)}{arm("a5-al","M160 1960Q40 1760 84 1560",HIM["shirt"],hand("open",HIM["skin"],84,1520,-8,1))}{arm("a5-ar","M650 1960Q820 1800 790 1580",HIM["shirt"],hand("open",HIM["skin"],790,1540,10,1))}
{pile("m5-")}<g id="grab5"><g transform="translate(655 933)">{taxarm("ta5",bundle("g5a",-150,-60)+bundle("g5b",-110,14))}</g></g>''')
# 6 year six ----------------------------------------------------------------------
P["p6"] = (0, 1, f'''<rect width="1080" height="1920" fill="#43d18f"/>{rays("p6-rays",420,1000,18,"#2fbd7a")}{dots("d6","#0c7a45",.35)}
{strip("t6",120,300,430,142,"YEAR 6",140,"#0c7a45","#fff",-2)}<g id="pct6">{burst(690,560,196,170,14,.8,"#fff",12,11)}{tx(690,622,176,"0%","#0a7d3c","middle")}</g>
<g id="bill6"><rect x="133" y="523" width="336" height="222" fill="{INK}"/><rect x="120" y="510" width="336" height="222" {k(11,"#fffdf6")}/>{tx(288,606,92,"RM0 TAX","#0a7d3c","middle")}{tx(288,662,33,"for Malaysians",INK,"middle",font="ComicNeue")}{tx(288,702,33,"and PRs",INK,"middle",font="ComicNeue")}</g>
{bust("b6",NB,["smug","happy"],80,1232,.92)}{pile("m6-")}<g id="grab6"><g transform="translate(700 933)">{taxarm("ta6")}</g></g><g id="bonk">{burst(620,905,190,140,13,.72,"#ffe14d",12,13)}{tx(620,945,116,"NOPE!","#d6241f","middle",INK,14)}</g>''')
# 7 which day ------------------------------------------------------------------------
key = lambda s=1: f'<g transform="scale({s})"><circle cx="0" cy="-70" r="58" {k(11,"#ffc21a")}/><circle cx="0" cy="-84" r="20" {k(9,"#fff")}/><path d="M-18-16h36v150l-18 20l-18-20z" {k(11,"#ffc21a")}/><path d="M18 60h30v26H18M18 100h22v24H18" {k(10,"#ffc21a")}/></g>'
pen = f'<g><path d="M-18-210h36v220l-18 46l-18-46z" {k(11,"#1f4fd8")}/><path d="M-18 6h36l-18 50z" {k(9,"#ffe9b0")}/><path d="M-18-160h36" {k(9,"none")}/></g>'
doc = lambda: f'<path d="M-88-116h130l46 46v190h-176z" {k(11,"#fff")}/><path d="M42-116v46h46" {k(9,"#dfe6f2")}/><path d="M-58-62h70M-58-28h112M-58 6h112" {k(9,"none")}/><path d="M-56 82q20-50 34-6t30-12t34 14" fill="none" stroke="#1f4fd8" stroke-width="9" stroke-linecap="round"/>'
P["p7"] = (0, 2, f'''<rect width="1080" height="1920" fill="#36c5e0"/>{rays("p7-rays",500,1100,16,"#5ad4ea")}{dots("d7","#0b6e8f",.4)}
<g id="q7">{"".join(tx(x,y,s,"?",c,"middle",INK,14,extra=f'transform="rotate({q} {x} {y})"') for x,y,s,c,q in [(150,1010,220,"#ffe14d",-16),(910,1060,260,"#ff8a3c",14),(130,1560,200,"#ff8a3c",10),(940,1620,220,"#ffe14d",-12)])}</g>
{bust("a7",HIM,["worry"],234,706,.76)}<g id="th7a">{cloud([(230,430,96),(350,420,106),(200,560,92),(330,590,104),(270,500,120),(338,704,24),(384,748,15)])}<g transform="translate(212 500) rotate(-14)">{key(.82)}</g>{tx(338,528,70,"KEYS?",INK,"middle")}</g>
<g id="th7b">{cloud([(640,410,100),(780,420,100),(620,560,96),(790,570,94),(700,490,126),(676,704,24),(634,748,15)])}<g transform="translate(622 482) scale(.86)">{doc()}</g>{tx(786,518,68,"SIGN?",INK,"middle")}</g>''')
# 8 not the keys ---------------------------------------------------------------------
P["p8"] = (1, 2, f'''<rect width="1080" height="1920" fill="#ff8a3c"/>{rays("p8-rays",500,760,16,"#ff9f5c")}{dots("d8","#c81f1f",.35)}
<g id="hand8"><g id="swing8"><path d="M500 372V560" {k(26,"none")}/><path d="M500 372V560" stroke="#dfe6f2" stroke-width="8"/><circle cx="500" cy="610" r="62" {k(30,"none")}/><circle cx="500" cy="610" r="62" fill="none" stroke="#dfe6f2" stroke-width="12"/><g transform="translate(440 800) rotate(16)">{key(1.5)}</g><g transform="translate(590 790) rotate(-18)"><rect x="-76" y="-96" width="152" height="216" rx="22" {k(11,"#142E2B")}/><circle cy="-62" r="15" {k(8,"#fff")}/>{tx(0,30,78,"12-3","#ffe14d","middle")}{tx(0,92,50,"KEYS","#fff","middle")}</g></g>
{limb([("M500 -60V210",180)],"#e8505b")}{limb([("M500 250V330",92)],NB["skin"])}<rect x="390" y="196" width="220" height="68" rx="14" {k(11,"#fff")}/>{hand("fist",NB["skin"],500,352,180,1.35)}</g>
{bust("a8",HIM,["worry"],430,1236,.9)}
<g id="x8">{limb([("M250 520L760 1050",84),("M760 520L250 1050",84)],"#d6241f",24)}</g>
<g id="no8">{burst(290,1470,232,196,14,.8,"#fff",12,17)}{tx(290,1452,128,"NOT","#d6241f","middle")}{tx(290,1572,128,"THIS!","#d6241f","middle")}</g>''')
# 9 the signing day -------------------------------------------------------------------
P["p9"] = (2, 2, f'''<rect width="1080" height="1920" fill="#ffe14d"/>{rays("p9-rays",460,700,16,"#ffd21f")}{dots("d9","#e07a00",.35)}
<g id="spa"><g transform="rotate(-3 480 740)"><path d="M134 334h720v1160h-720z" fill="{INK}"/><path d="M118 316h720v1160h-720z" {k(12,"#fffdf6")}/>{tx(478,424,84,"SALE & PURCHASE".replace("&","&amp;"),INK,"middle")}{tx(478,508,84,"AGREEMENT",INK,"middle")}<path d="M176 560h604M176 604h604M176 648h420" {k(9,"none")} opacity=".45"/>
{tx(176,790,60,"DATE SIGNED:",INK)}{tx(496,800,118,"10 MAR","#1f4fd8")}
<path d="M176 1086h560" {k(8,"none")}/>{tx(176,1136,40,"BUYER SIGNS HERE",INK)}</g></g>
<path id="sig9" d="M216 1050C250 900 300 880 290 960S250 1090 300 1030S350 960 372 1000S400 1060 430 1000S470 900 480 940S450 1080 500 1040S560 960 580 1000S610 1050 640 1010S690 980 724 1000" fill="none" stroke="#1f4fd8" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
<path id="ring9" d="M470 716q190-70 340-6q84 60-10 118q-180 60-330 10q-90-56 20-124" fill="none" stroke="#d6241f" stroke-width="17" stroke-linecap="round"/>
<g id="pen9"><g transform="translate(216 1060)"><g transform="rotate(32)">{pen}</g>{limb([("M210 60L760 940",150)],HIM["shirt"])}{limb([("M96-60L170 20",104)],HIM["skin"])}{limb([("M70-108L40-60",38),("M110-66L58-34",38),("M126-22L74 0",36)],HIM["skin"],18)}</g></g>
<g id="ok9">{burst(330,1420,270,150,15,.8,"#0c8f4a",12,21)}{tx(330,1470,140,"DAY 1!","#fff","middle",INK,14)}</g>''')
# 10 the building years count ------------------------------------------------------------
fl = lambda n: f'<g id="fl{n}"><rect x="170" y="{1130-138*n}" width="470" height="138" {k(12,["#fff1cf","#ffd98a"][n%2])}/>{"".join(f"<rect x={chr(34)}{x}{chr(34)} y={chr(34)}{1158-138*n}{chr(34)} width={chr(34)}56{chr(34)} height={chr(34)}80{chr(34)} {k(9,chr(35)+"36c5e0")}/>" for x in (194,560))}{tx(405,1130-138*n+100,88,f"YEAR {n}",INK,"middle")}</g>'
P["p10"] = (2, 3, f'''<rect width="1080" height="1920" fill="#7fd6ff"/>{dots("d10","#2a8fc4",.35)}<path d="M700 700q-10-70 60-70q30-60 100-30q70 10 60 100zM60 560q0-60 60-56q30-50 90-20q50 20 40 76z" {k(10,"#fff")}/>
<g id="crane"><path d="M770 1290V420M830 1290V420M770 1290L830 1180L770 1070L830 960L770 850L830 740L770 630L830 520L770 420" {k(11,"none")}/><path d="M770 1290V420M830 1290V420" stroke="#ffb02e" stroke-width="9"/><g id="jib"><path d="M1040 470H300L800 360z" {k(12,"#ffb02e")}/><path d="M460 474V600" {k(8,"none")}/><path d="M430 600h60v36h-60z" {k(10,"#d6241f")}/></g></g>
{fl(1)}{fl(2)}{fl(3)}{fl(4)}{strip("t10",120,300,660,132,"THESE YEARS COUNT",90,"#ffe14d",rot=-2)}
<path d="M30 1130H1050V1300H30z" {k(12,"#c98352")}/><path d="M30 1290H1050V1890H30z" {k(13,"#142E2B")}/><path d="M285 1290V1890M540 1290V1890M795 1290V1890" {k(9,"none")}/>{tx(540,1510,150,"YOUR CONDO","#ffe14d","middle")}{tx(540,1630,92,"COMING SOON","#fff","middle")}<path d="M30 1760H1050V1830H30z" {k(10,"#ffe14d")}/><path d="{"".join(f"M{30+j*120} 1830l70-70h50l-70 70z" for j in range(9))}" fill="{INK}"/>''')
# 11 comment TAX ----------------------------------------------------------------------------
P["p11"] = (1, 3, f'''<rect width="1080" height="1920" fill="#36c5e0"/>{rays("p11-rays",500,1000,18,"#5ad4ea")}{dots("d11","#0b6e8f",.35)}
{bust("a11",HIM,["worry","happy"],296,712,.75,2)}<g id="cal11w">{limb([("M250 1980V1780",104)],HIM["shirt"])}{calendar("cal11",112,1290,350,380,"MARCH","10",236)}<path id="ring11" d="M176 1490q110-66 226 10q44 90-60 134q-130 20-186-52q-10-62 42-104" fill="none" stroke="#d6241f" stroke-width="16" stroke-linecap="round"/>{hand("fist",HIM["skin"],262,1716,4,1.2)}</g>
<g id="cta">{bubble(490,486,392,190,"M560 630L590 772L690 610z","#fff",12)}{tx(490,462,96,"COMMENT",INK,"middle")}{tx(490,586,144,'"TAX"',"#d6241f","middle")}{tx(490,638,42,"for the free calculator",INK,"middle",font="ComicNeue")}</g>''')
# 12 masthead, seen only when the camera pulls back ---------------------------------------------
P["p12"] = (0, 3, f'''<rect width="1080" height="1920" fill="#142E2B"/>{dots("d12","#8FD9B6",.14)}{rays("p12-rays",540,960,16,"#1c3d39")}{tx(540,820,330,"SENANG","#ffe14d","middle",INK,30)}{tx(540,1120,330,"HOMES","#ffe14d","middle",INK,30)}{strip("t12",190,1200,700,220,"COMICS",220,"#F87947","#fff",-2)}''')

panels = "\n".join(f'''    <svg id="{i}" class="pn" style="left:{c*1080}px;top:{r*1920}px" width="1080" height="1920" viewBox="0 0 1080 1920" data-layout-allow-overflow data-layout-allow-overlap><clipPath id="{i}-clip"><rect x="30" y="30" width="1020" height="1860"/></clipPath><g clip-path="url(#{i}-clip)">{s}</g><rect x="30" y="30" width="1020" height="1860" {k(16,"none")}/></svg>''' for i, (c, r, s) in P.items())
FONT = '''@font-face { font-family: "Bangers"; src: url("assets/fonts/Bangers.woff2"); }
    @font-face { font-family: "ComicNeue"; src: url("assets/fonts/ComicNeue-Bold.woff2"); }'''
flood = burst(0, 0, 500, 500, 16, .74, "#ffe14d", 6, 2)
(R / "compositions/page.html").write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #fffaf0; }}
    #cam {{ position: absolute; left: 0; top: 0; width: 3240px; height: 7680px; transform-origin: 0 0; background: #fffaf0; }}
    .pn {{ position: absolute; display: block; overflow: hidden; }}
    #over {{ position: absolute; left: 0; top: 0; }}
  </style>
  <div id="root" data-composition-id="page" data-width="1080" data-height="1920">
    <div id="shake" data-layout-allow-overflow><div id="cam" data-layout-allow-overflow>
{panels}
    </div></div>
    <svg id="over" width="1080" height="1920" viewBox="0 0 1080 1920" data-layout-allow-overlap><g transform="translate(470 960)"><g id="flood">{flood}<g id="why">{tx(0,104,300,"WHY?!","#d6241f","middle",INK,26)}</g></g></g></svg>
  </div>
  <script>
    (() => {{
{(R / "tools/motion.js").read_text()}
    window.__timelines = window.__timelines || {{}}; window.__timelines["page"] = tl;
    }})();
  </script>
</template>
''')

# captions -----------------------------------------------------------------------------------
BREAKS = {"vo02": [2, 3, 2, 4, 2, -2, -1], "vo03": [4, 6, 3, 3], "vo04": [3, 4], "vo05": [3, 4, 6, 4, 2], "vo06": [4, 3]}
groups = []  # hook, "zero tax" and "Why?" are lettered in the panels, so they get no caption (negative counts)
for vid, cuts in BREAKS.items():
    words, n = json.loads((R / f"assets/vo/{vid}.words.json").read_text()), 0
    assert sum(map(abs, cuts)) == len(words), vid
    for c in cuts:
        if c > 0: groups.append([(w["text"], round(START[vid] + w["start"], 2), round(START[vid] + w["end"], 2)) for w in words[n:n + c]])
        n += abs(c)
B, J = [], []
for i, g in enumerate(groups):
    a = max(g[0][1] - .04, 0); b = g[-1][2] + .12
    if i + 1 < len(groups): b = min(b, groups[i + 1][0][1] - .04)
    if a < 6.6 < b: b = 6.6  # the "I PAID ZERO!" bubble takes over here
    B.append(f'    <div class="g clip" id="cg{i}" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0"><span class="b" id="cb{i}">' + " ".join(f'<span id="cw{i}-{n}">{html.escape(w[0])}</span>' for n, w in enumerate(g)) + "</span></div>")
    J.append(f'    tl.set("#cb{i}", {{ rotation: {(-1, .8, -.5, 1)[i % 4]} }}, 0);')
    J += [f'    tl.set("#cw{i}-{n}", {{ color: "#d6241f" }}, {w[1]:.2f}); tl.set("#cw{i}-{n}", {{ color: "{INK}" }}, {w[2]:.2f});' for n, w in enumerate(g)]
(R / "compositions/captions.html").write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .g {{ position: absolute; left: 60px; width: 800px; top: 1156px; height: 96px; text-align: center; }}
    .b {{ display: inline-block; background: #fffdf6; color: {INK}; border: 8px solid {INK}; box-shadow: 9px 9px 0 {INK}; font: 52px/1.05 ComicNeue; padding: 13px 26px 15px; white-space: nowrap; }}
    #ill {{ position: absolute; left: 120px; top: 1276px; background: {INK}; color: #fff; font: 30px/1 ComicNeue; padding: 9px 16px 10px; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(B)}
    <div id="ill" class="clip" data-start="1.8" data-duration="11.8" data-track-index="1">Illustration only</div>
  </div>
  <script>
    (() => {{
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(J)}
    window.__timelines = window.__timelines || {{}}; window.__timelines["captions"] = tl;
    }})();
  </script>
</template>
''')
SFX = json.loads((R / "tools/sfx.json").read_text())
host = lambda i, z, kd: f'      <div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="0" data-duration="{FILM}" data-track-index="{z}" data-track-kind="{kd}" data-width="1080" data-height="1920" style="z-index:{z}"></div>'
aud = [f'      <audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.2" data-fade-in="0.1" data-fade-out="0.4"></audio>']
aud += [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-duration="{dur(f"assets/vo/{v}.wav")}" data-track-index="10" data-volume="0.71"></audio>' for v, t in START.items()]
lanes, LEN = [], {f: dur(f"assets/sfx/{f}.mp3") for f, _, _ in SFX}
for i, (f, t, v) in enumerate(SFX):  # first free lane, so no two effects share one
    d = min(LEN[f], round(FILM - t, 2)); n = next((j for j, e in enumerate(lanes) if e <= t), len(lanes))
    lanes[n:n + 1] = [t + d + .01]
    aud.append(f'      <audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.mp3" data-start="{t}" data-duration="{d}" data-track-index="{21 + n}" data-volume="{v}"></audio>')
(R / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>He Sold One Day Early</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #ff8a3c; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #ff8a3c; }}
      /* owner's rule (2026-12-23): the logo sits top right on every video */
      #logo {{ position: absolute; right: 64px; top: 150px; width: 368px; height: 88px; z-index: 8; background: #fffdf5; border: 7px solid #141414; overflow: hidden; }}
      #logo img {{ position: absolute; left: -3px; top: 0; width: 374px; height: 74.8px; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
{host("page", 1, "graphics")}
{host("captions", 5, "captions")}
      <div id="logo" class="clip" data-start="0" data-duration="{FILM}" data-track-index="8" data-track-kind="graphics"><img src="assets/img/logo.svg" alt="Senang Homes" /></div>
{chr(10).join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
print(len(groups), "captions:", [" ".join(w[0] for w in g) for g in groups])
