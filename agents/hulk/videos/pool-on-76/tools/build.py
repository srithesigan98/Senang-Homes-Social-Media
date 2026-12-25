#!/usr/bin/env python3
"""Writes index.html and compositions/words.html (all on-screen text, the plates that follow the camera and the logo)."""
import json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; FILM = 33.3
dur = lambda f: round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(R / f)])), 2)
VO = {'vo01': .1, 'vo02': 4.15, 'vo03': 8.15, 'vo04': 11.65, 'vo05': 15.95, 'vo06': 22.0, 'vo07': 25.75, 'vo08': 29.15}
HIT = 15.09                                                    # same number as assets/lib/path.js
SFX = [('splash', .02, .42), ('swim', .3, .3), ('draw2', .35, .2), ('tick', 1.72, .2), ('whoosh', 1.95, .3), ('drop', 2.35, .32), ('land', 3.42, .5), ('whoosh', 4.0, .24), ('draw', 4.75, .2), ('tick', 5.58, .2),
       ('rise', 6.4, .42), ('slosh', 7.5, .42), ('swim', 7.7, .3), ('draw', 8.2, .24), ('tick', 8.92, .24), ('wall', 9.73, .6), ('draw', 10.05, .24), ('tick', 10.82, .26),
       ('fall', 11.42, .3), ('floors', 12.2, .42), ('click', HIT - .02, .62), ('bloom', HIT, .3), ('slide', 15.72, .42), ('bubble', 16.35, .34), ('whoosh', 17.6, .2), ('step', 17.9, .22), ('clank', 18.72, .3), ('clank', 20.08, .26),
       ('whoosh', 19.6, .22), ('wind', 20.2, .34), ('slide', 21.85, .34), ('bloom', 22.24, .34), ('crane', 24.0, .3), ('tick', 24.98, .24), ('tick', 26.0, .2), ('tick', 27.62, .28),
       ('whoosh', 29.0, .28), ('draw', 29.75, .22), ('draw', 30.4, .22), ('tick', 31.1, .22), ('unbuild', 30.05, .2), ('beep', 32.64, .5)]
SFX.sort(key=lambda s: s[1])
(R / 'tools/vo_times.json').write_text(json.dumps([[s, dur(f'assets/vo/{k}.wav')] for k, s in VO.items()]))
FONT = ''.join(f'@font-face{{font-family:"Jost";src:url("assets/fonts/{f}.woff2");font-weight:{w}}}\n    ' for f, w in [('jost-latin-400-normal', 400), ('jost-latin-500-normal', 500)])
# plates: id, big text, small text, place in path.js, from, to, offset of the plate from the point, width
PIN = [('deck', 'Level 76', 'The pool', 'deck', 3.05, 4.25, 120, 170, 240), ('m76', '76 m', 'Up here', 'm76', 5.55, 9.9, -330, -40, 190), ('o50', '50 m', 'Olympic pool', 'o50', 8.75, 11.5, 90, 130, 250), ('o26', '26 m', 'Still going', 'o26', 10.6, 11.5, 130, -150, 230),
       ('onsen', 'Level 76', 'Onsen', 'onsen', 16.5, 18.0, 130, 260, 230), ('gym', 'Level 77', 'Gym', 'gym', 18.4, 19.75, 130, 250, 230), ('top', 'Level 78', 'Viewing deck', 'top', 20.45, 21.9, 60, 240, 260), ('roof', 'Name: ?', 'We tell you in chat', 'roof', 25.95, 29.0, -180, 170, 360)]
pins = '\n    '.join(f'<div class="pin" id="p-{i}" style="width:{w}px"><b>{n}</b><span>{t}</span></div>' for i, n, t, *_, w in PIN)
lines = '\n      '.join(f'<g id="l-{i}"><path stroke="#23282D" stroke-width="3" /><circle r="9" fill="#A87A4A" stroke="#FFFFFF" stroke-width="4" /></g>' for i, *_ in PIN)
def head(i, rows, size=98, top=300, cls=''):
    return f'<div class="t h {cls}" id="{i}" style="top:{top}px;font-size:{size}px">' + ''.join(f'<span class="ln"><span>{r}</span></span>' for r in rows) + '</div>'
(R / 'compositions/words.html').write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; color: #23282D; font-variant-numeric: lining-nums; }}
    .t {{ position: absolute; left: 120px; white-space: nowrap; visibility: hidden; opacity: 0; }}
    .h {{ font: 500 96px/1.06 Jost; letter-spacing: -.022em; }}
    .h .ln {{ display: block; overflow: hidden; padding-bottom: 16px; margin-bottom: -16px; }} .h .ln > span {{ display: inline-block; }}
    .q {{ color: #8A5F33; }}
    #hook {{ visibility: visible; opacity: 1; }}
    #haze {{ position: absolute; left: 0; right: 0; top: 0; height: 820px; opacity: .8; background: linear-gradient(rgba(236,240,243,.95) 0%, rgba(236,240,243,.86) 54%, rgba(236,240,243,0) 100%); }}
    #note {{ letter-spacing: 0; position: absolute; left: 120px; top: 190px; font: 400 28px/1.2 Jost; padding: 4px 14px 7px; margin-left: -14px; border-radius: 4px; white-space: nowrap; background: rgba(255,255,255,.9); }}
    #n2 {{ letter-spacing: .008em; position: absolute; left: 120px; top: 1452px; font: 500 30px/1.25 Jost; padding: 7px 15px 9px; border-radius: 4px; white-space: nowrap; background: #23282D; color: #fff; opacity: 0; }}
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
    {head('hook', ['This pool is', '76 metres long.'], 108)}
    {head('level', ['And it’s on', 'level 76.'], 108)}
    {head('alot', ['76 metres.', 'Is that a lot?'], 104)}
    {head('oly', ['Here’s an', 'Olympic pool.'], 104)}
    {head('fifty', ['It runs out', 'at 50 metres.'], 104)}
    {head('short', ['26 metres', 'short.'], 104, 300, 'q')}
    {head('holds', ['So what', 'holds it up?'], 104)}
    {head('count', ['<i id="num">0</i> storeys'], 112, 296)}
    {head('two', ['Two towers'], 92, 412, 'q')}
    {head('onsen', ['An onsen,', 'same floor.'], 104)}
    {head('gym', ['The gym,', 'one floor up.'], 104)}
    {head('sky', ['Then a deck,', 'and the sky.'], 104)}
    {head('free', ['Freehold'], 92, 292)}
    {head('kl', ['Kuala Lumpur'], 92, 390)}
    {head('site', ['Being built now'], 92, 488, 'q')}
    {head('which', ['Which one is it?'], 104)}
    {head('cta', ['Comment SWIM', 'and we’ll tell you.'], 100)}
    {head('back', ['There and back:', '152 metres.'], 104)}
    {head('ready', ['Ready?'], 116)}
    {head('go', ['Go.'], 116, 424, 'q')}
    <div id="n2">Not finished yet. Under construction (Dec 2026)</div>
    <div id="note">Indicative model, not the real<br>drawings. Sizes approximate.</div>
    <div id="brand"><img src="assets/horizontal-primary.svg" alt="Senang Homes" /></div>
  </div>
  <script src="assets/lib/path.js"></script>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }}), $ = s => document.querySelector('[data-composition-id="words"] ' + s) || document.querySelector(s);
      const inn = (id, a, d = .5) => {{ tl.set(id + " .ln > span", {{ yPercent: 108 }}, a - .1); tl.set(id, {{ autoAlpha: 1, y: 0 }}, a); tl.fromTo(id + " .ln > span", {{ yPercent: 108 }}, {{ yPercent: 0, duration: d, ease: "power3.out", stagger: .08, immediateRender: false }}, a); }};
      const out = (id, b) => {{ tl.to(id, {{ opacity: 0, y: -24, duration: .24, ease: "power2.in" }}, b); tl.set(id, {{ autoAlpha: 0 }}, b + .25); }};
      const haze = (a, v, d = .4) => tl.to("#haze", {{ opacity: v, duration: d, ease: "none" }}, a), say = (id, a, b, d) => {{ inn(id, a, d); out(id, b); }};
      out("#hook", 2.1); haze(2.3, .2); say("#level", 2.42, 3.98); haze(4.4, .92); say("#alot", 4.26, 6.2); say("#oly", 6.5, 8.0); say("#fifty", 8.3, 9.85); say("#short", 10.14, 11.4); haze(11.7, .2);
      say("#holds", 11.72, 13.14); inn("#count", 13.4); inn("#two", 13.55); out("#count", 15.62); out("#two", 15.62);
      const n = {{ v: 0 }}; tl.to(n, {{ v: 1, duration: {HIT - 12.15:.2f}, ease: "none", onUpdate: () => {{ const p = n.v * n.v * (3 - 2 * n.v); $("#num").textContent = Math.min(78, Math.round(p * 78)); }} }}, 12.15);
      haze(15.9, 1); say("#onsen", 16.05, 17.86); say("#gym", 18.1, 19.55); say("#sky", 19.8, 21.75); haze(20.6, .3); inn("#free", 22.2); inn("#kl", 22.95); inn("#site", 24.35); for (const i of ["#free", "#kl", "#site"]) out(i, 25.5);
      say("#which", 25.8, 27.2); say("#cta", 27.36, 29.1); haze(29.2, .8); say("#back", 29.4, 31.72); inn("#ready", 31.95); inn("#go", 32.62, .2); out("#ready", 32.78); out("#go", 32.78);
      tl.set("#hook .ln > span", {{ yPercent: 108 }}, 32.9); tl.set("#hook", {{ autoAlpha: 1, y: 0 }}, 33.0); tl.fromTo("#hook .ln > span", {{ yPercent: 108 }}, {{ yPercent: 0, duration: .24, ease: "power3.out", stagger: .03, immediateRender: false }}, 33.0);
      tl.fromTo("#n2", {{ opacity: 0 }}, {{ opacity: 1, duration: .3, immediateRender: false }}, 22.2); tl.to("#n2", {{ opacity: 0, duration: .25 }}, 29.0);
      // plates follow the camera
      const PIN = {json.dumps([[i, k, a, b, x, y, w] for i, n, t, k, a, b, x, y, w in PIN])}, W = {{}};
      PIN.forEach(([i]) => {{ W[i] = {{ el: $("#p-" + i), g: $("#l-" + i) }}; W[i].path = W[i].g.querySelector("path"); W[i].dot = W[i].g.querySelector("circle"); }});
      const cl = (t, a, b) => {{ const s = Math.max(0, Math.min(1, (t - a) / (b - a))); return s * s * (3 - 2 * s); }};
      const place = t => PIN.forEach(([i, k, a, b, ox, oy, pw]) => {{
        const e = W[i], u = cl(t, a, a + .3) * (1 - cl(t, b - .25, b)); e.el.style.visibility = u > .003 ? "visible" : "hidden"; e.el.style.opacity = u; e.g.style.opacity = u; if (u <= .003) return;
        const q = FILM.project(t, FILM.PLACE[k]); if (!q) return; const ph = 116, x = Math.max(60, Math.min(980 - pw, q.x + ox)), y = Math.max(292, Math.min(1230, q.y + oy)), sx = Math.max(x + 26, Math.min(x + pw - 26, q.x)), sy = q.y < y ? y : q.y > y + ph ? y + ph : q.y;
        const ex = q.y >= y && q.y <= y + ph ? (q.x > x ? x + pw : x) : sx; e.el.style.transform = `translate(${{x.toFixed(2)}}px,${{y.toFixed(2)}}px)`; e.path.setAttribute("d", `M${{ex.toFixed(2)}} ${{sy.toFixed(2)}} L${{q.x.toFixed(2)}} ${{q.y.toFixed(2)}}`); e.dot.setAttribute("cx", q.x.toFixed(2)); e.dot.setAttribute("cy", q.y.toFixed(2));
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
aud = [f'<audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="40" data-volume="0.5"></audio>']
aud += [f'<audio id="{k}" class="clip" src="assets/vo/{k}.wav" data-start="{s}" data-duration="{dur(f"assets/vo/{k}.wav")}" data-track-index="10" data-volume="1"></audio>' for k, s in VO.items()]
for i, (f, t, v) in enumerate(SFX):
    d = min(dur(f'assets/sfx/{f}.wav'), round(FILM - t, 2)); aud.append(f'<audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.wav" data-start="{t}" data-duration="{d}" data-track-index="{11 + lane(t, t + d)}" data-volume="{v}"></audio>')
(R / 'index.html').write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>This pool is 76 metres long. It is on level 76.</title>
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
