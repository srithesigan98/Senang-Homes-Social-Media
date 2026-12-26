#!/usr/bin/env python3
"""Writes index.html, compositions/homes.html (interiors) and compositions/words.html (all on-screen text)."""
import json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parent.parent; FILM = 27.5
dur = lambda f: round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(R / f)])), 2)
VO = {'vo01': .2, 'vo02': 3.2, 'vo03': 7.3, 'vo04': 11.45, 'vo05': 15.65, 'vo06': 20.3, 'vo07': 24.05}
SFX = [('air-long', 1.95, .30), ('tick', 3.2, .22), ('tick', 4.08, .22), ('tick', 5.14, .22), ('air-long', 6.3, .22), ('air-long', 10.4, .2), ('floors', 11.6, .30), ('bloom', 13.85, .42),
       ('air-short', 15.1, .28), ('air-short', 16.85, .16), ('air-short', 17.75, .16), ('air-short', 19.95, .16), ('air-short', 22.95, .28), ('tick', 24.5, .18)]
(R / 'tools/vo_times.json').write_text(json.dumps([[s, dur(f'assets/vo/{k}.wav')] for k, s in VO.items()]))
FONT = ''.join(f'@font-face{{font-family:"{n}";src:url("assets/fonts/{f}.woff2");font-weight:{w}}}\n    ' for n, f, w in [('Cormorant Garamond', 'cormorant-garamond-latin-500-normal', 500), ('Cormorant Garamond', 'cormorant-garamond-latin-600-normal', 600), ('Jost', 'jost-latin-400-normal', 400), ('Jost', 'jost-latin-500-normal', 500)])

# --- interiors: each picture rises into frame, bottom to top, like the towers did
SHOTS = [('arrival', 15.15, 17.35, 'Artist’s render of the arrival court', (0, -60), (1.0, 1.05)), ('living', 16.95, 18.3, 'Artist’s render of a living room', (-40, -100), (1.0, 1.04)),
         ('lobby', 17.85, 20.5, 'Artist’s render of a private lift lobby', (-40, -330), (1.0, 1.03)), ('terrace', 20.05, 23.65, 'Artist’s render of a terrace above the city', (-20, -120), (1.03, 1.0))]
imgs = '\n    '.join(f'<div class="shot" id="s-{n}"><img id="i-{n}" src="assets/img/{n}.jpg" alt="{alt}" /></div>' for n, a, b, alt, x, z in SHOTS)
js = []
for k, (n, a, b, alt, x, z) in enumerate(SHOTS):
    js.append(f'tl.set("#s-{n}",{{autoAlpha:1}},{a}); tl.fromTo("#s-{n}",{{clipPath:"inset(100% 0% 0% 0%)"}},{{clipPath:"inset(0% 0% 0% 0%)",duration:.62,ease:"power3.inOut",immediateRender:false}},{a});')
    js.append(f'tl.fromTo("#i-{n}",{{x:{x[0]},y:90,scale:{z[0]}}},{{y:0,duration:.75,ease:"power3.out",immediateRender:false}},{a}); tl.fromTo("#i-{n}",{{x:{x[0]},scale:{z[0]}}},{{x:{x[1]},scale:{z[1]},duration:{b - a:.2f},ease:"none",immediateRender:false}},{a});')
    if k < len(SHOTS) - 1: js.append(f'tl.set("#s-{n}",{{autoAlpha:0}},{SHOTS[k + 1][1] + .66:.2f});')
js.append('tl.to("#s-terrace",{clipPath:"inset(0% 0% 100% 0%)",duration:.62,ease:"power3.inOut"},23.0); tl.set("#s-terrace",{autoAlpha:0},23.64);')
(R / 'compositions/homes.html').write_text(f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    .shot {{ position: absolute; inset: 0; overflow: hidden; visibility: hidden; opacity: 0; background: #17130f; }}
    .shot img {{ position: absolute; left: 0; top: -40px; height: 2050px; width: auto; transform-origin: 40% 50%; }}
  </style>
  <div id="root" data-composition-id="homes" data-width="1080" data-height="1920">
    {imgs}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
      {chr(10).join('      ' + j for j in js).strip()}
      window.__timelines = window.__timelines || {{}}; window.__timelines["homes"] = tl;
    }})();
  </script>
</template>
''', encoding='utf-8')

# --- words
PIN = [('ie', '218', 'Embassy of Ireland', [540, 20, -2], 3.15, 4.52, 'r'), ('cn', '229', 'Embassy of China', [346, 14, 82], 4.02, 5.48, 'l'), ('th', '206', 'Royal Thai Embassy', [136, 14, 1], 5.08, 6.6, 'm')]
pins = '\n    '.join(f'<div class="pin" id="p-{i}"><b>{n}</b><span>{t}</span></div>' for i, n, t, *_ in PIN)
lines = '\n      '.join(f'<g id="l-{i}"><path stroke="#183E35" stroke-width="3" /><circle r="9" fill="#C29A52" stroke="#FBF7EF" stroke-width="4" /></g>' for i, *_ in PIN)
(R / 'compositions/words.html').write_text(f'''<template>
  <style>
    {FONT}
    #root {{ position: absolute; inset: 0; color: #183E35; font-variant-numeric: lining-nums; }}
    .t {{ position: absolute; left: 120px; white-space: nowrap; visibility: hidden; opacity: 0; }}
    .h {{ font: 600 98px/1.04 "Cormorant Garamond"; letter-spacing: -.012em; }}
    .cr {{ text-shadow: 0 2px 22px rgba(16,13,10,.45); }}
    .h .ln {{ display: block; overflow: hidden; padding-bottom: 14px; margin-bottom: -14px; }} .h .ln > span {{ display: block; }}
    .b {{ font: 500 34px/1.35 Jost; }}
    .cr {{ color: #FBF7EF; }}
    #hook {{ visibility: visible; opacity: 1; }}
    #haze {{ position: absolute; left: 0; right: 0; top: 0; height: 760px; opacity: 0; background: linear-gradient(#F0EBDE 0%, rgba(240,235,222,.93) 52%, rgba(240,235,222,0) 100%); }}
    #dusk {{ position: absolute; left: 0; right: 0; bottom: 0; height: 1420px; opacity: 0; background: linear-gradient(rgba(16,13,10,0), rgba(16,13,10,.55) 46%, rgba(16,13,10,.62)); }}
    .note {{ position: absolute; left: 120px; top: 1196px; font: 500 28px/1 Jost; padding: 11px 16px 13px; border-radius: 3px; white-space: nowrap; }}
    .w {{ opacity: 0; font-style: normal; }}
    #n-model {{ background: rgba(251,247,239,.88); color: #183E35; }} #n-art {{ background: rgba(16,13,10,.55); color: #FBF7EF; opacity: 0; }}
    .pin {{ position: absolute; left: 0; top: 0; width: 322px; height: 124px; background: #FBF7EF; padding: 10px 24px 14px 24px; white-space: nowrap; box-shadow: 0 10px 26px rgba(60,45,20,.26); visibility: hidden; opacity: 0; }}
    .pin b {{ display: block; font: 600 66px/.95 "Cormorant Garamond"; color: #9A7434; }} .pin span {{ display: block; font: 500 31px/1.1 Jost; }}
    #lines {{ position: absolute; inset: 0; width: 1080px; height: 1920px; overflow: visible; fill: none; }} #lines g {{ opacity: 0; }}
    #brand {{ position: absolute; left: 714px; top: 198px; width: 316px; height: 66px; border-radius: 6px; background: #FBF7EE; box-shadow: 0 3px 14px rgba(20,36,31,.18); overflow: hidden; }}   /* owner rule: logo top right on every video */
    #brand img {{ position: absolute; left: 0; top: 1px; width: 320px; height: 64px; }}
    .h, .b, .pin b {{ font-variant-numeric: lining-nums; font-feature-settings: "lnum" 1; }}
  </style>
  <div id="root" data-composition-id="words" data-width="1080" data-height="1920">
    <div id="haze"></div><div id="dusk"></div>
    <svg id="lines" viewBox="0 0 1080 1920">{lines}</svg>
    {pins}
    <div class="t h" id="hook" style="top:302px"><span class="ln"><span>Why do embassies</span></span><span class="ln"><span>choose this street?</span></span></div>
    <div class="t h" id="quiet" style="top:302px"><span class="ln"><span><i class="w">Quiet.</i> <i class="w">Green.</i></span></span><span class="ln"><span class="w">Minutes from KLCC.</span></span></div>
    <div class="t h" id="among" style="top:302px"><span class="ln"><span>A freehold address</span></span><span class="ln"><span>among them.</span></span></div>
    <div class="t h" id="name" style="top:296px;font-size:132px"><span class="ln"><span>The Ashbourne</span></span></div>
    <div class="t b" id="facts" style="top:450px">Freehold, 41 storeys, Jalan Ampang</div>
    <div class="t h cr" id="homes458" style="top:968px;font-size:150px"><span class="ln"><span>458 homes</span></span></div>
    <div class="t h cr" id="lift" style="top:948px;font-size:90px"><span class="ln"><span>Each with its own</span></span><span class="ln"><span>private lift lobby</span></span></div>
    <div class="t h cr" id="first" style="top:948px;font-size:90px"><span class="ln"><span>The embassies</span></span><span class="ln"><span>found it first.</span></span></div>
    <div class="t h cr" id="turn" style="top:912px;font-size:118px"><span class="ln"><span>Now it’s</span></span><span class="ln"><span>your turn.</span></span></div>
    <div class="t h" id="cta" style="top:300px;font-size:75px"><span class="ln"><span>Comment ASHBOURNE</span></span><span class="ln"><span>for the layouts</span></span></div>
    <div id="brand"><img src="assets/horizontal-primary.svg" alt="Senang Homes" /></div>
    <div class="note" id="n-model">Indicative model. Map © OpenStreetMap, Overture</div>
    <div class="note" id="n-art">Artist’s impression</div>
  </div>
  <script src="assets/lib/path.js"></script>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }}), $ = s => document.querySelector('[data-composition-id="words"] ' + s) || document.querySelector(s);
      const inn = (id, a, o = {{}}) => {{ tl.set(id + " .ln > span", {{ yPercent: 105 }}, a - .1); tl.set(id, {{ autoAlpha: 1 }}, a); tl.fromTo(id + " .ln > span", {{ yPercent: 105 }}, {{ yPercent: 0, duration: .62, ease: "power3.out", stagger: .09, immediateRender: false, ...o }}, a); }};
      const out = (id, b) => {{ tl.to(id, {{ opacity: 0, y: -26, duration: .32, ease: "power2.in" }}, b); tl.set(id, {{ autoAlpha: 0 }}, b + .33); }};
      out("#hook", 2.05);
      tl.set("#quiet", {{ autoAlpha: 1 }}, 7.4); [7.5, 8.24, 9.28].forEach((t, i) => tl.fromTo($("#quiet").querySelectorAll(".w")[i], {{ opacity: 0 }}, {{ opacity: 1, duration: .5, ease: "power1.out", immediateRender: false }}, t)); out("#quiet", 10.85);
      inn("#among", 11.65); out("#among", 13.42);
      inn("#name", 13.78, {{ duration: .8 }}); tl.set("#facts", {{ autoAlpha: 1 }}, 13.92); tl.fromTo("#facts", {{ opacity: 0 }}, {{ opacity: 1, duration: .35, immediateRender: false }}, 13.92); out("#name", 15.32); out("#facts", 15.32);
      inn("#homes458", 15.72); out("#homes458", 17.6);
      inn("#lift", 18.05); out("#lift", 19.9);
      inn("#first", 20.4); out("#first", 21.45); inn("#turn", 21.8); out("#turn", 23.02);
      inn("#cta", 24.0); out("#cta", 26.45);
      tl.set("#hook .ln > span", {{ yPercent: 105 }}, 26.75); tl.set("#hook", {{ autoAlpha: 1, y: 0 }}, 26.85); tl.fromTo("#hook .ln > span", {{ yPercent: 105 }}, {{ yPercent: 0, duration: .5, ease: "power3.out", stagger: .06, immediateRender: false }}, 26.85);
      tl.fromTo("#haze", {{ opacity: 0 }}, {{ opacity: 1, duration: .5, immediateRender: false }}, 11.3); tl.to("#haze", {{ opacity: 0, duration: .25 }}, 15.36);
      tl.fromTo("#dusk", {{ opacity: 0 }}, {{ opacity: 1, duration: .5, immediateRender: false }}, 15.6); tl.to("#dusk", {{ opacity: 0, duration: .35 }}, 23.0);
      tl.to("#n-model", {{ opacity: 0, duration: .2 }}, 15.12); tl.to("#n-art", {{ opacity: 1, duration: .3 }}, 15.5); tl.to("#n-art", {{ opacity: 0, duration: .25 }}, 23.0); tl.to("#n-model", {{ opacity: 1, duration: .25 }}, 23.5);
      // embassy plates follow the camera
      const PIN = {json.dumps([[i, w, a, b, side] for i, n, t, w, a, b, side in PIN])}, W = {{}};
      PIN.forEach(([i]) => {{ W[i] = {{ el: $("#p-" + i), g: $("#l-" + i) }}; W[i].path = W[i].g.querySelector("path"); W[i].dot = W[i].g.querySelector("circle"); }});
      const cl = (t, a, b) => {{ const s = Math.max(0, Math.min(1, (t - a) / (b - a))); return s * s * (3 - 2 * s); }};
      const place = t => PIN.forEach(([i, w, a, b, side]) => {{
        const e = W[i], k = cl(t, a, a + .38) * (1 - cl(t, b - .28, b)); e.el.style.visibility = k > .003 ? "visible" : "hidden"; e.el.style.opacity = k; e.g.style.opacity = k; if (k <= .003) return;
        const q = FILM.project(t, w); if (!q) return; const pw = 322, ph = 124, R = 860, y = q.y - ph - 74 - 16 * (1 - cl(t, a, a + .38));
        let x = side === "r" ? q.x - pw + 34 : side === "l" ? q.x - 60 : q.x - 34; x = Math.max(120, Math.min((q.y > 900 ? 790 : R) - pw, x));
        e.el.style.transform = `translate(${{x.toFixed(2)}}px,${{y.toFixed(2)}}px)`; const sx = Math.max(x + 20, Math.min(x + pw - 20, q.x)); e.path.setAttribute("d", `M${{sx.toFixed(2)}} ${{(y + ph).toFixed(2)}} L${{q.x.toFixed(2)}} ${{q.y.toFixed(2)}}`); e.dot.setAttribute("cx", q.x.toFixed(2)); e.dot.setAttribute("cy", q.y.toFixed(2));
      }});
      const clock = {{ t: 0 }}; tl.fromTo(clock, {{ t: 0 }}, {{ t: {FILM}, duration: {FILM}, ease: "none", onUpdate: () => place(clock.t) }}, 0);
      window.__timelines = window.__timelines || {{}}; window.__timelines["words"] = tl;
    }})();
  </script>
</template>
''', encoding='utf-8')

aud = [f'<audio id="bgm" class="clip" src="assets/bgm/track.mp3" data-start="0" data-duration="{FILM}" data-track-index="20" data-volume="0.62"></audio>']
aud += [f'<audio id="{k}" class="clip" src="assets/vo/{k}.wav" data-start="{s}" data-duration="{dur(f"assets/vo/{k}.wav")}" data-track-index="10" data-volume="1"></audio>' for k, s in VO.items()]
aud += [f'<audio id="fx{i:02d}" class="clip" src="assets/sfx/{f}.wav" data-start="{t}" data-duration="{min(dur(f"assets/sfx/{f}.wav"), round(FILM - t, 2))}" data-track-index="{11 + i % 4}" data-volume="{v}"></audio>' for i, (f, t, v) in enumerate(SFX)]
host = lambda n, i: f'<div id="{n}" data-composition-id="{n}" data-composition-src="compositions/{n}.html" data-start="0" data-duration="{FILM}" data-track-index="{i}" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:{i}"></div>'
(R / 'index.html').write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>The Address: The Ashbourne, U-Thant</title>
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/lib/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: #F0EBDE; }}
      #root {{ position: relative; width: 100%; height: 100%; background: #F0EBDE; }}
      #model {{ position: absolute; inset: 0; width: 1080px; height: 1920px; z-index: 1; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="1080" data-height="1920">
      <video id="model" class="clip" src="assets/video/model.mp4" data-start="0" data-duration="{FILM}" data-track-index="1" muted playsinline></video>
      {host("homes", 2)}
      {host("words", 3)}
      {(chr(10) + "      ").join(aud)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''', encoding='utf-8')
print('ok')
