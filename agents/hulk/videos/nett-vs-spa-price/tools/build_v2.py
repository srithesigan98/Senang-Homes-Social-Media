#!/usr/bin/env python3
"""Writes "Nett price vs SPA price": full-bleed Seedance 2.0 Mini clips (assets/bg/s1-s6.mp4, made from
broll/clip1-6.mp4, see SEEDANCE_PLAN.md) under the brand layer: headline, fact badge, captions, an
"Illustration" tag, and a dark end card. Reuses timing + headline/caption builders from ../../offplan-vs-completed/tools/build.py.

    python tools/build_v2.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "offplan-vs-completed" / "tools"))
import build as b  # noqa: E402

L, at, CLOSE, FILM, R = b.LINES, b.at, b.CLOSE, b.FILM, b.R
W, H = b.W, b.H
S = [0.0, L["vo03"], L["vo05"], L["vo07"], L["vo09"], FILM]   # scene starts (5 scenes)
N = len(S) - 1
XF = 0.45                                                                   # crossfade

b.HEADS = [
    (0.0, L["vo02"], "Nett or SPA price?", "one home, two prices"),
    (L["vo02"], L["vo03"], "SPA price", "the one in your agreement"),
    (L["vo03"], L["vo04"], "Nett price", "after rebates"),
    (L["vo04"], L["vo05"], "Example", "100 minus 10 is 90"),
    (L["vo05"], L["vo07"], "Your loan", "works on the nett price"),
    (L["vo07"], L["vo09"], "Your fees", "work on the SPA price"),
    (L["vo09"], CLOSE, "Before you book", "ask for both prices"),
]
b.HEAD_LABEL = "Buying new · Malaysia"

BADGES = [  # (start, end, label, value)
    (0.0, L["vo02"], "ONE HOME", "Two prices"),
    (L["vo02"], L["vo03"], "SPA PRICE", "In the agreement"),
    (L["vo03"], L["vo04"], "NETT PRICE", "After rebates"),
    (L["vo04"], L["vo05"], "EXAMPLE · NOT RM", "100 − 10 = 90"),
    (L["vo05"], L["vo06"], "90% LOAN, ON NETT", "90% × 90 = 81"),
    (L["vo06"], L["vo07"], "YOUR OWN 10%", "9 of 90"),
    (L["vo07"], L["vo08"], "FEES WORKED ON", "SPA price"),
    (L["vo08"], L["vo09"], "BIGGER SPA PRICE", "Bigger fees"),
    (L["vo09"], CLOSE, "BEFORE YOU BOOK", "Ask for both"),
]


def facts_file() -> str:
    cards, js = [], []
    for i, (s, e, lab, val) in enumerate(BADGES):
        cards.append(f'<div class="bd" id="bd{i}"><div class="bl">{lab}</div><div class="bv">{val}</div></div>')
        frm = "opacity: 1, x: 0" if i == 0 else "opacity: 0, x: -70"
        js.append(f'tl.fromTo("#bd{i}", {{ {frm} }}, {{ opacity: 1, x: 0, duration: 0.5, ease: "expo.out", immediateRender: false }}, {s + 0.15:.2f});')
        js.append(f'tl.fromTo("#bd{i} .bv", {{ scale: 1 }}, {{ keyframes: [{{ scale: 1.06, duration: 0.14 }}, {{ scale: 1, duration: 0.3 }}] }}, {s + 0.35:.2f});')
        js.append(f'tl.to("#bd{i}", {{ opacity: 0, y: -24, duration: 0.25, ease: "power2.in" }}, {e - 0.1:.2f});')
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {b.FONTS}
    .gtop {{ position: absolute; left: 0; right: 0; top: 0; height: 700px; background: linear-gradient(to bottom, rgba(20,46,43,.94) 0, rgba(20,46,43,.78) 380px, rgba(20,46,43,0) 680px); }}
    .gbot {{ position: absolute; left: 0; right: 0; bottom: 0; height: 820px; background: linear-gradient(to top, rgba(20,46,43,.96) 0, rgba(20,46,43,.72) 440px, rgba(20,46,43,0) 800px); }}
    #tag {{ position: absolute; left: 75px; top: 452px; padding: 6px 16px; background: rgba(20,46,43,.72); border-radius: 6px; font: 500 28px Outfit; color: @IVORY@; opacity: .9; }}
    .bd {{ position: absolute; left: 75px; top: 1250px; padding: 20px 34px 22px 30px; background: @IVORY@; border-left: 12px solid @ORANGE@; box-shadow: 0 18px 40px rgba(0,0,0,.35); opacity: 0; }}
    #bd0 {{ opacity: 1; }}
    .bl {{ font: 600 28px Outfit; letter-spacing: .14em; color: @OTEXT@; }}
    .bv {{ font: 600 84px/1.08 Outfit; color: @FOREST@; letter-spacing: -0.01em; white-space: nowrap; transform-origin: 0 50%; }}
  </style>
  <div id="root" data-composition-id="facts" data-width="@W@" data-height="@H@">
    <div class="gtop"></div><div class="gbot"></div>
    {''.join(cards)}
  </div>
  <script>
    {b.JS_HELPERS}
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["facts"] = tl;
  </script>
</template>
""")


def close_file() -> str:
    tt = lambda a: f"{a - CLOSE:.2f}"
    return R(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; }}
    {b.CSS}
    .veil {{ position: absolute; inset: 0; background: rgba(20,46,43,.9); }}
    .label {{ position: absolute; left: 75px; top: 205px; font: 500 28px Outfit; letter-spacing: .16em; color: @PEACH@; text-transform: uppercase; }}
    .head {{ position: absolute; left: 75px; top: 257px; width: 930px; }}
    .a {{ font: 600 84px/1 Outfit; letter-spacing: -0.01em; color: @IVORY@; }}
    .b {{ font: italic 500 72px/1.15 Gelasio; color: @PEACH@; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="close" data-width="@W@" data-height="@H@">
    <div class="veil" id="c-veil"></div>
    <div class="label">{b.HEAD_LABEL}</div>
    <div class="head" id="c-head"><div class="a">{b.sp("Nett vs SPA")}</div><div class="b">{b.sp("price")}</div></div>
    <div id="c-list" style="position:absolute;left:75px;top:520px;font:500 40px/1.5 Outfit;color:@IVORY@">
      <div class="li">SPA price: in the agreement</div><div class="li">Nett price: after rebates</div><div class="li">Loan: on the nett price</div><div class="li">Legal fees &amp; stamp duty: on the SPA price</div></div>
    <div id="c-cta" style="position:absolute;left:75px;top:860px;width:860px;height:130px;background:@ORANGE@;display:flex;align-items:center;padding-left:40px;font:600 62px Outfit;color:@FOREST@"><span id="c-ctat" style="display:inline-block">Comment "NETT"</span></div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:62px;top:1030px;width:500px;height:100px" alt="Senang Homes"/>
  </div>
  <script>
    {b.JS_HELPERS}
    tl.fromTo("#c-veil", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5, ease: "power2.out" }}, 0);
    words("#c-head", 0.3);
    tl.fromTo("#c-list .li", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out", stagger: 0.15 }}, 0.6);
    reveal("#c-cta", {tt(at('vo10', 'Comment'))}, 0.45);
    tl.fromTo("#c-ctat", {{ scale: 1 }}, {{ keyframes: [{{ scale: 1.1, duration: 0.12, ease: "power2.out" }}, {{ scale: 1, duration: 0.3, ease: "power2.inOut" }}] }}, {tt(at('vo10', 'NETT'))});
    tl.fromTo("#c-logo", {{ opacity: 0, x: -70 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }}, {tt(at('vo10', 'like') + 0.4)});
    window.__timelines["close"] = tl;
  </script>
</template>
""")


def sfx():
    out = [(S[i] - 0.05, "whoosh-short", 0.2, 0.57) for i in range(1, N)]
    out += [(s + 0.15, "pop", 0.18, 0.4) for (s, _, _, _) in BADGES[1:]]
    out += [(CLOSE, "whoosh", 0.25, 0.57), (at("vo10", "NETT"), "impact-bass-2", 0.28, 1.5)]
    return sorted(out)


def index_file() -> str:
    vids, main = [], []
    for i in range(N):
        s = S[i]
        d = (S[i + 1] + XF if i < N - 1 else FILM) - s
        vids.append(f'      <video id="bg{i + 1}" class="clip" src="assets/bg/s{i + 1}.mp4" data-start="{s:.2f}" data-duration="{d:.2f}" data-track-index="1" muted playsinline style="position:absolute;left:0;top:0;width:{W}px;height:{H}px;object-fit:cover;z-index:{i + 1}"></video>')
        if i:
            main.append(f'tl.fromTo("#bg{i + 1}", {{ opacity: 0 }}, {{ opacity: 1, duration: {XF}, ease: "power1.inOut", immediateRender: false }}, {s:.2f});')
        main.append(f'tl.fromTo("#bg{i + 1}", {{ scale: 1.0 }}, {{ scale: 1.07, duration: {d:.2f}, ease: "none", immediateRender: false }}, {s:.2f});')
    hosts = [
        f'      <div id="facts" data-composition-id="facts" data-composition-src="compositions/facts.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="2" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:10"></div>',
        f'      <div id="heads" data-composition-id="heads" data-composition-src="compositions/heads.html" data-start="0" data-duration="{CLOSE:.2f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:11"></div>',
        f'      <div id="close" data-composition-id="close" data-composition-src="compositions/close.html" data-start="{CLOSE}" data-duration="{FILM - CLOSE:.2f}" data-track-index="4" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:12"></div>',
        f'      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{FILM}" data-track-index="5" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:13"></div>',
    ]
    audio = [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{s}" data-track-index="{10 + i}" data-volume="1"></audio>'
             for i, (v, s) in enumerate(L.items())]
    for i, (t_, name, vol, dur) in enumerate(sfx()):
        audio.append(f'      <audio id="sfx{i:02d}" class="clip" src="assets/sfx/{name}.mp3" data-start="{t_:.2f}" data-duration="{dur}" data-track-index="{30 + i}" data-volume="{vol}"></audio>')
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: {b.FOREST}; }}
      #root {{ position: relative; width: 100%; height: 100%; background: {b.FOREST}; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="{W}" data-height="{H}">
{chr(10).join(vids)}
{chr(10).join(hosts)}
{chr(10).join(audio)}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      {chr(10).join('      ' + m for m in main)}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""


if __name__ == "__main__":
    C = b.COMP
    C.mkdir(exist_ok=True)
    heads = b.heads_file().replace("font: 600 84px/1 Outfit", "font: 600 76px/1 Outfit")
    caps = b.captions_file().replace("top: 1205px; text-align: center;",
                                     "top: 1545px; text-align: center; text-shadow: 0 2px 14px rgba(0,0,0,.55);")
    assert "top: 1545px" in caps
    (C / "heads.html").write_text(heads, encoding="utf-8")
    (C / "captions.html").write_text(caps, encoding="utf-8")
    (C / "facts.html").write_text(facts_file(), encoding="utf-8")
    (C / "close.html").write_text(close_file(), encoding="utf-8")
    (b.ROOT / "index.html").write_text(index_file(), encoding="utf-8")
    print(f"film {FILM}s, close {CLOSE}s, scenes {[round(x, 2) for x in S]}, {len(sfx())} sfx")
