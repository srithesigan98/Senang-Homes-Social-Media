#!/usr/bin/env python3
"""Writes index.html and compositions/words.html (all on-screen text, the pins that follow the camera and the logo)."""
import json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; FILM = 33.0
dur = lambda f: round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(R / f)])), 2)
VO = {'vo01': .15, 'vo02': 2.2, 'vo03': 4.95, 'vo04': 9.15, 'vo05': 13.65, 'vo06': 18.1, 'vo07': 23.5, 'vo08': 25.35, 'vo09': 28.7, 'vo10': 31.1}
HIT, P, T0, LOST, LAND = 17.35, 1.1, .28, 2.15, 4.76          # same numbers as assets/lib/path.js
rally = lambda t: t < LOST or 17.6 < t < 21.0 or t > 30.7
SFX = []
for k in range(30):                                            # the rally: a pop on every hit, a softer knock on every bounce
    t = T0 + k * P; near = .5 if t < 3 else .24 if t < 22 else .16 + .3 * max(0, (t - 31.2) / 1.8)
    if rally(t) and rally(t + .01): SFX.append(('pop' if k % 2 == 0 else 'pop2', round(t - .01, 2), round(near, 2)))
    if (rally(t + .77) or abs(t + .77 - LOST) < .03) and t + .77 < 32.9: SFX.append(('bounce', round(t + .76, 2), round(near * .7, 2)))
SFX += [('swish', 2.38, .2), ('fall', 2.5, .34), ('land', LAND, .55), ('land', LAND + 1.86, .2), ('air-long', 5.0, .16), ('draw', 5.0, .2), ('tick', 5.95, .2), ('tick', 7.22, .2), ('tick', 7.8, .2),
        ('air-long', 8.7, .2), ('draw', 9.1, .22), ('tick', 9.75, .24), ('draw2', 10.95, .24), ('tick', 11.95, .24), ('air-long', 13.0, .24), ('floors', 13.8, .42), ('click', HIT - .02, .62), ('bloom', HIT, .3),
        ('air-long', 17.4, .2), ('drawer', 20.8, .4), ('ice', 21.45, .34), ('ice', 22.15, .22), ('drawer', 23.0, .2), ('air-long', 23.0, .24), ('bloom', 23.55, .4), ('tick', 26.65, .2), ('tick', 28.75, .2),
        ('air-long', 30.35, .26), ('unbuild', 30.85, .34)]
SFX.sort(key=lambda s: s[1])
(R / 'tools/vo_times.json').write_text(json.dumps([[s, dur(f'assets/vo/{k}.wav')] for k, s in VO.items()]))
FONT = ''.join(f'@font-face{{font-family:"Jost";src:url("assets/fonts/{f}.woff2");font-weight:{w}}}\n    ' for f, w in [('jost-latin-400-normal', 400), ('jost-latin-500-normal', 500)])
# pins: id, big text, small text, place in path.js, from, to, offset of the plate from the point, width
PIN = [('court', 'Level 52', 'Pickleball court', 'court', .0, 1.8, 150, 84, 292), ('mall', 'The Exchange TRX', 'about 200 m', 'mall', 9.7, 11.6, -150, -250, 424), ('mrt', 'MRT Tun Razak Exchange', 'about 800 m', 'mrt', 11.95, 13.75, -330, -270, 520),
       ('court2', 'Level 52', 'Pickleball court', 'court', 18.75, 20.35, 40, 210, 292), ('pool', 'Sky pool', 'Level 52 too', 'pool', 19.6, 20.95, 20, 170, 262)]
pins = '\n    '.join(f'<div class="pin" id="p-{i}" style="width:{w}px"><b>{n}</b><span>{t}</span></div>' for i, n, t, *_, w in PIN)
lines = '\n      '.join(f'<g id="l-{i}"><path stroke="#23282D" stroke-width="3" /><circle r="9" fill="#A87A4A" stroke="#FFFFFF" stroke-width="4" /></g>' for i, *_ in PIN)
def head(i, rows, size, top=300, cls=''):
    return f'<div class="t h {cls}" id="{i}" style="top:{top}px;font-size:{size}px">' + ''.join(f'<span class="ln"><span>{r}</span></span>' for r in rows) + '</div>'
(R / 'compositions/words.html').write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; color: #23282D; font-variant-numeric: lining-nums; }}
    .t {{ position: absolute; left: 120px; white-space: nowrap; visibility: hidden; opacity: 0; }}
    .h {{ font: 500 96px/1.06 Jost; letter-spacing: -.022em; }}
    .h .ln {{ display: block; overflow: hidden; padding-bottom: 16px; margin-bottom: -16px; }} .h .ln > span {{ display: inline-block; }}
    .b {{ font: 400 38px/1.35 Jost; letter-spacing: 0; }}
    .q {{ color: #8A5F33; }}
    #hook {{ visibility: visible; opacity: 1; }}
    #haze {{ position: absolute; left: 0; right: 0; top: 0; height: 820px; opacity: .72; background: linear-gradient(rgba(236,240,243,.94) 0%, rgba(236,240,243,.84) 54%, rgba(236,240,243,0) 100%); }}
    #note {{ letter-spacing: 0; position: absolute; left: 120px; top: 1452px; font: 400 28px/1.25 Jost; padding: 9px 15px 11px; border-radius: 4px; white-space: nowrap; background: rgba(255,255,255,.88); }}
    #n2 {{ letter-spacing: .008em; position: absolute; left: 120px; top: 1396px; font: 500 30px/1.25 Jost; padding: 7px 15px 9px; border-radius: 4px; white-space: nowrap; background: #23282D; color: #fff; opacity: 0; }}
    .pin {{ position: absolute; left: 0; top: 0; height: 116px; background: #fff; border-radius: 6px; padding: 12px 24px 14px; white-space: nowrap; box-shadow: 0 12px 30px rgba(35,45,55,.22); visibility: hidden; opacity: 0; }}
    .pin b {{ display: block; font: 500 42px/1.1 Jost; letter-spacing: -.01em; }} .pin span {{ display: block; font: 400 32px/1.2 Jost; letter-spacing: .004em; color: #8A5F33; }}
    #lines {{ position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: visible; fill: none; }} #lines g {{ opacity: 0; }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; border-radius: 6px; background: #FBF7EE; box-shadow: 0 3px 14px rgba(20,36,31,.18); overflow: hidden; }}   /* owner rule: logo top right on every video */
    #brand img {{ position: absolute; left: 0; top: 1px; width: 320px; height: 64px; }}
    #num {{ font-style: normal; font-variant-numeric: tabular-nums lining-nums; }}
  </style>
  <div id="root" data-composition-id="words" data-width="1080" data-height="1920">
    <div id="haze"></div>
    <svg id="lines" viewBox="0 0 1080 1920">{lines}</svg>
    {pins}
    {head('hook', ['There’s a pickleball', 'court up here.'], 98)}
    {head('small', ['Small problem.'], 98)}
    {head('nothing', ['Nothing under it.'], 98, 410, 'q')}
    {head('acre', ['1.08 acres'], 98)}
    {head('free', ['Freehold'], 98, 408)}
    {head('trx', ['In TRX'], 98, 516, 'q')}
    {head('count', ['<i id="num">0</i> storeys'], 108, 284)}
    {head('homes', ['315 homes'], 88, 388, 'q')}
    {head('yours', ['There’s your court.'], 98)}
    {head('ice', ['And an ice bath'], 98)}
    {head('loses', ['for whoever loses.'], 98, 410)}
    {head('name', ['Beverly Residence'], 104)}
    <div class="t b" id="where" style="top:432px;font-size:42px">TRX, Kuala Lumpur. Freehold.</div>
    {head('early', ['15 months early'], 112, 418, 'q')}
    <div class="t b" id="oneq" style="top:296px;font-size:40px">One Equine, Seri Kembangan.<br>Beverly Group with Surbana Jurong.</div>
    {head('cta', ['Comment BEVERLY', 'for the floor plans'], 94)}
    {head('serve', ['So. Whose serve is it?'], 82)}
    <div id="n2">Not built yet. Expected completion: Q2 2032</div>
    <div id="note">Indicative model. Map © OpenStreetMap, Overture</div>
    <div id="brand"><img src="assets/horizontal-primary.svg" alt="Senang Homes" /></div>
  </div>
  <script src="assets/lib/path.js"></script>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }}), $ = s => document.querySelector('[data-composition-id="words"] ' + s) || document.querySelector(s);
      const inn = (id, a, d = .55) => {{ tl.set(id + " .ln > span", {{ yPercent: 108 }}, a - .1); tl.set(id, {{ autoAlpha: 1, y: 0 }}, a); tl.fromTo(id + " .ln > span", {{ yPercent: 108 }}, {{ yPercent: 0, duration: d, ease: "power3.out", stagger: .08, immediateRender: false }}, a); }};
      const fade = (id, a) => {{ tl.set(id, {{ autoAlpha: 1, y: 0 }}, a); tl.fromTo(id, {{ opacity: 0 }}, {{ opacity: 1, duration: .35, immediateRender: false }}, a); }};
      const out = (id, b) => {{ tl.to(id, {{ opacity: 0, y: -24, duration: .26, ease: "power2.in" }}, b); tl.set(id, {{ autoAlpha: 0 }}, b + .27); }};
      const haze = (a, v, d = .4) => tl.to("#haze", {{ opacity: v, duration: d, ease: "none" }}, a);
      out("#hook", 1.9);
      inn("#small", 2.2); inn("#nothing", 3.25); out("#small", 4.62); out("#nothing", 4.62);
      inn("#acre", 5.9); inn("#free", 7.2); inn("#trx", 7.75); for (const i of ["#acre", "#free", "#trx"]) out(i, 8.95); haze(9.0, 0);
      haze(8.0 - 3.2, .85); haze(13.4, .72); inn("#count", 14.05); inn("#homes", 16.15); out("#homes", 17.4); out("#count", 17.95);
      const n = {{ v: 0 }}; tl.to(n, {{ v: 1, duration: {HIT + .1 - 13.75:.2f}, ease: "none", onUpdate: () => {{ const p = n.v * n.v * (3 - 2 * n.v); $("#num").textContent = Math.min(53, Math.round(p * 55.5)); }} }}, 13.75);
      haze(18.0, .8); haze(20.8, 1); haze(23.1, .35); haze(31.2, .72); inn("#yours", 18.25); out("#yours", 20.75); inn("#ice", 21.05); inn("#loses", 21.75); out("#ice", 23.0); out("#loses", 23.0);
      inn("#name", 23.95, .5); fade("#where", 24.2); out("#name", 25.5); out("#where", 25.5);
      inn("#early", 26.6); fade("#oneq", 25.8); out("#early", 28.35); out("#oneq", 28.35);
      inn("#cta", 28.75); out("#cta", 30.75); inn("#serve", 31.12); out("#serve", 32.42);
      tl.set("#hook .ln > span", {{ yPercent: 108 }}, 32.60); tl.set("#hook", {{ autoAlpha: 1, y: 0 }}, 32.7); tl.fromTo("#hook .ln > span", {{ yPercent: 108 }}, {{ yPercent: 0, duration: .24, ease: "power3.out", stagger: .03, immediateRender: false }}, 32.7);
      tl.fromTo("#n2", {{ opacity: 0 }}, {{ opacity: 1, duration: .3, immediateRender: false }}, 24.2); tl.to("#n2", {{ opacity: 0, duration: .25 }}, 30.4);
      // plates follow the camera
      const PIN = {json.dumps([[i, k, a, b, x, y, w] for i, n, t, k, a, b, x, y, w in PIN])}, W = {{}};
      PIN.forEach(([i]) => {{ W[i] = {{ el: $("#p-" + i), g: $("#l-" + i) }}; W[i].path = W[i].g.querySelector("path"); W[i].dot = W[i].g.querySelector("circle"); }});
      const cl = (t, a, b) => {{ const s = Math.max(0, Math.min(1, (t - a) / (b - a))); return s * s * (3 - 2 * s); }};
      const place = t => PIN.forEach(([i, k, a, b, ox, oy, pw]) => {{
        const e = W[i], u = i === "court" && t > 30 ? cl(t, 32.72, 32.95) : (a ? cl(t, a, a + .3) : 1) * (1 - cl(t, b - .25, b)); e.el.style.visibility = u > .003 ? "visible" : "hidden"; e.el.style.opacity = u; e.g.style.opacity = u; if (u <= .003) return;
        const q = FILM.project(t, FILM.PLACE[k]); if (!q) return; const ph = 116, x = Math.max(60, Math.min(980 - pw, q.x + ox)), y = Math.max(292, q.y + oy), sx = Math.max(x + 26, Math.min(x + pw - 26, q.x)), sy = oy > 0 ? y : y + ph;
        e.el.style.transform = `translate(${{x.toFixed(2)}}px,${{y.toFixed(2)}}px)`; e.path.setAttribute("d", `M${{sx.toFixed(2)}} ${{sy.toFixed(2)}} L${{q.x.toFixed(2)}} ${{q.y.toFixed(2)}}`); e.dot.setAttribute("cx", q.x.toFixed(2)); e.dot.setAttribute("cy", q.y.toFixed(2));
      }});
      const clock = {{ t: 0 }}; place(0); tl.fromTo(clock, {{ t: 0 }}, {{ t: {FILM}, duration: {FILM}, ease: "none", onUpdate: () => place(clock.t) }}, 0);
      window.__timelines = window.__timelines || {{}}; window.__timelines["words"] = tl;
    }})();
  </script>
</template>
''', encoding='utf-8')
lanes = []                                                     # one lane per overlapping effect
def lane(a, b):
    for i, e in enumerate(lanes):
        if a >= e: lanes[i] = b; return i
    lanes.append(b); return len(lanes) - 1
aud = [f'<audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="40" data-volume="0.55"></audio>']
aud += [f'<audio id="{k}" class="clip" src="assets/vo/{k}.wav" data-start="{s}" data-duration="{dur(f"assets/vo/{k}.wav")}" data-track-index="10" data-volume="1"></audio>' for k, s in VO.items()]
for i, (f, t, v) in enumerate(SFX):
    d = min(dur(f'assets/sfx/{f}.wav'), round(FILM - t, 2)); aud.append(f'<audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.wav" data-start="{t}" data-duration="{d}" data-track-index="{11 + lane(t, t + d)}" data-volume="{v}"></audio>')
(R / 'index.html').write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>There’s a pickleball court up here. Beverly Residence, TRX</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #E8EDF1; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #E8EDF1; }}
      #model {{ position: absolute; inset: 0; width: 1080px; height: 1920px; z-index: 1; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
      <video id="model" class="clip" src="assets/video/model.mp4" data-start="0" data-duration="{FILM}" data-track-index="1" muted playsinline></video>
      <div id="words" data-composition-id="words" data-composition-src="compositions/words.html" data-start="0" data-duration="{FILM}" data-track-index="3" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:3"></div>
      {(chr(10) + "      ").join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''', encoding='utf-8')
print('ok', len(SFX), 'effects on', len(lanes), 'lanes')
