#!/usr/bin/env python3
"""A property "by the numbers" reel from one spec.yaml (format: profiles/senang-homes/formats/animated-explainer.yaml).

    python numbers_reel.py ../videos/eskala-by-the-numbers          # voice (if missing) + align + compositions
    cd ../videos/eskala-by-the-numbers && npx --yes hyperframes@0.9.81 check

One object: an ivory fact sheet with the project's own photo on the left (slow push-in) and six fact rows
on the right. Each row's value lands on the word that names it, the stamp lands on its word, the sheet drops
at the close and an end card recaps with the comment CTA. Frame 0 = thumbnail (headline + first row filled).
Generalised from videos/khaya-by-the-numbers (word timings by tools/align.py's method, Kokoro af_heart voice).

spec.yaml:
    label: "Eskala Residence · Jalan Klang Lama"      # small caps over every headline
    photo: tower.jpg                                  # in the project's assets/
    cta: ESKALA
    lines:   # spoken text for TTS; `show` = caption text, token{n} covers n spoken words
      - {say: "...", show: "...", head: ["Line a", "line b"]}
    rows:    # exactly 6: label, value, line index (0-based), word the value lands on
      - [BEDROOMS, "4 bed · 5 bath", 0, four]
    stamp: [TRIPLE-KEY, 3, three]                     # text, line index, word
    close: ["four recap lines", ...]
    close_head: ["Eskala", "at a glance"]
Facts only from the listing / campaign file; never prices (TikTok).
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import yaml

W, H, GAP = 1080, 1920, 0.35
FOREST, IVORY, PEACH, TERRA, ORANGE, BEIGE, MUTED = (
    "#142E2B", "#F3F0E7", "#FFAA78", "#9A3418", "#F87947", "#E5DED0", "#5B6B66")
ORANGE_TEXT = "#B5531C"
HF = ["npx", "--yes", "hyperframes@0.9.81"]


# ---------------------------------------------------------------- voice + word timings
def tts(root: Path, lines: list[dict]) -> None:
    vo = root / "assets/vo"
    vo.mkdir(parents=True, exist_ok=True)
    for i, ln in enumerate(lines, 1):
        out = vo / f"vo{i:02d}.wav"
        if not out.exists():
            subprocess.run([*HF, "tts", ln["say"], "-v", "af_heart", "-o", str(out)], check=True, shell=sys.platform == "win32")


def segments(wav: Path) -> list[list[float]]:
    a, sr = sf.read(wav)
    if a.ndim > 1:
        a = a.mean(1)
    hop = int(sr * 0.01)
    rms = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    on = rms > max(rms.max() * 0.03, 1e-4)
    segs, start, gap, last = [], None, 0, 0
    for i, v in enumerate(on):
        if v:
            start = i if start is None else start
            gap, last = 0, i
        elif start is not None:
            gap += 1
            if gap >= 9:   # a 90 ms pause splits
                segs.append([start / 100, (last + 1) / 100]); start = None
    if start is not None:
        segs.append([start / 100, (last + 1) / 100])
    return segs


def align(root: Path, lines: list[dict]) -> None:
    """The text is known, so this is alignment: pauses from the wav's energy, one phrase per pause, words
    inside a phrase share its time by espeak phoneme count (the phonemizer Kokoro speaks from)."""
    from kokoro_onnx.tokenizer import Tokenizer
    tok = Tokenizer()
    for n, ln in enumerate(lines, 1):
        sw = ln["say"].split()
        weights = [len(re.sub(r"[ˈˌ\s.,:?!]", "", tok.phonemize(w, "en-us"))) + 1 for w in sw]
        phrases, cur = [], []
        for i, w in enumerate(sw):
            cur.append(i)
            if w[-1] in ".,:?!":
                phrases.append(cur); cur = []
        if cur:
            phrases.append(cur)
        segs = segments(root / f"assets/vo/vo{n:02d}.wav")
        while len(segs) > len(phrases):   # merge across the smallest pause
            g = min(range(len(segs) - 1), key=lambda k: segs[k + 1][0] - segs[k][1])
            segs[g] = [segs[g][0], segs[g + 1][1]]; del segs[g + 1]
        if len(segs) == len(phrases):
            groups = list(zip(phrases, segs))
        else:   # fewer pauses than phrases: each pause goes to the phrase end nearest in weight share
            speech, tw = sum(e - s for s, e in segs), sum(weights)
            ends, acc = [], 0
            for ph in phrases[:-1]:
                acc += sum(weights[i] for i in ph); ends.append(acc / tw)
            groups, first, acc = [], 0, 0
            for g in range(len(segs)):
                acc += segs[g][1] - segs[g][0]
                last = len(phrases) if g == len(segs) - 1 else min(
                    range(first + 1, len(phrases)), key=lambda j: abs(ends[j - 1] - acc / speech))
                groups.append(([i for ph in phrases[first:last] for i in ph], segs[g])); first = last
        times = [None] * len(sw)
        for idx, (s, e) in groups:
            tot, t = sum(weights[i] for i in idx), s
            for i in idx:
                d = (e - s) * weights[i] / tot; times[i] = (round(t, 3), round(t + d, 3)); t += d
        out, k = [], 0
        for j, token in enumerate(ln["show"].split()):
            m = re.match(r"(.*)\{(\d+)\}$", token)
            text, cnt = (m.group(1), int(m.group(2))) if m else (token, 1)
            out.append({"id": f"w{j}", "text": text, "start": times[k][0], "end": times[k + cnt - 1][1]}); k += cnt
        assert k == len(sw), (n, k, len(sw))
        (root / f"assets/vo/vo{n:02d}.words.json").write_text(json.dumps(out, indent=1))


# ---------------------------------------------------------------- compositions
FONTS = """
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-Regular.ttf"); font-weight: 400; }
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-Medium.ttf"); font-weight: 500; }
@font-face { font-family: "Outfit"; src: url("assets/fonts/Outfit-SemiBold.ttf"); font-weight: 600; }
@font-face { font-family: "Gelasio"; src: url("assets/fonts/Gelasio-MediumItalic.ttf"); font-weight: 500; font-style: italic; }
"""
JS_HELPERS = """
    const tl = gsap.timeline({ paused: true });
    const words = (sel, t, gap = 0.07) => tl.fromTo(sel + " .hw", { opacity: 0, filter: "blur(10px)" },
      { opacity: 1, filter: "blur(0px)", duration: 0.18, ease: "power2.out", stagger: gap }, t);
    const reveal = (sel, t, d = 0.6) => tl.fromTo(sel, { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% -4% -10% 0)", duration: d, ease: "power2.inOut", immediateRender: false }, t);
    const pop = (sel, t, s = 0.08) => tl.fromTo(sel, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)", stagger: s }, t);
    const pulse = (sel, t, s = 1.08) => tl.to(sel, { keyframes: [{ scale: s, duration: 0.14, ease: "power2.out" }, { scale: 1, duration: 0.3, ease: "power2.inOut" }] }, t);
"""


def sp(text: str) -> str:
    return " ".join(f'<span class="hw">{w}</span>' for w in text.split())


class Reel:
    def __init__(self, root: Path):
        self.root = root
        self.spec = yaml.safe_load((root / "spec.yaml").read_text(encoding="utf-8"))
        self.ids = [f"vo{i:02d}" for i in range(1, len(self.spec["lines"]) + 1)]
        self.words = {v: json.loads((root / f"assets/vo/{v}.words.json").read_text()) for v in self.ids}
        self.lines, t = {}, 0.3
        for v in self.ids:
            self.lines[v] = round(t, 2)
            t += sf.info(str(root / f"assets/vo/{v}.wav")).duration + GAP
        last = self.ids[-1]
        self.close = round(self.lines[last] - 0.62, 2)
        self.film = round(self.lines[last] + sf.info(str(root / f"assets/vo/{last}.wav")).duration + 2.3, 1)

    def at(self, li: int, word: str, n: int = 0) -> float:
        v = self.ids[li]
        hits = [w for w in self.words[v] if w["text"].strip('".,:!?').lower().startswith(str(word).lower())]
        if len(hits) <= n:
            sys.exit(f"word {word!r} not found in {v}: {[w['text'] for w in self.words[v]]}")
        return round(self.lines[v] + hits[n]["start"], 2)

    def title(self) -> str:
        s, rows, js = self.spec, [], []
        for i, (lab, val, li, word) in enumerate(s["rows"]):
            first = i == 0
            rows.append(f'<div class="row" id="r{i}" style="top:{76 + 80 * i}px"><div class="rl">{lab}</div>'
                        f'<div class="rv" id="v{i}">{val if first else "—"}</div></div>')
            t = self.at(li, word)
            if first:
                js.append(f'pulse("#v{i}", {t}, 1.15);')
            else:
                js.append(f'tl.set("#v{i}", {{ textContent: {json.dumps(val)}, color: "{FOREST}" }}, {t}); reveal("#v{i}", {t}, 0.45);')
                js.append(f'pulse("#r{i} .rl", {t + 0.1:.2f}, 1.1);')
        st_text, st_li, st_word = s["stamp"]
        ts = self.at(st_li, st_word)
        js.append(f'tl.fromTo("#stamp", {{ opacity: 0, scale: 1.8, rotation: -26 }}, {{ opacity: 1, scale: 1, rotation: -8, duration: 0.2, ease: "power4.out" }}, {ts});')
        js.append(f'tl.to("#s-paper", {{ keyframes: [{{ x: -6, duration: 0.033 }}, {{ x: 5, duration: 0.033 }}, {{ x: 0, duration: 0.033 }}] }}, {ts + 0.2:.2f});')
        ask = self.lines[self.ids[-2]]   # the "ask when you view" line: every fact pulses once
        js.append(f'tl.to(".rv", {{ keyframes: [{{ scale: 1.08, duration: 0.14 }}, {{ scale: 1, duration: 0.3 }}], stagger: 0.12 }}, {ask + 0.3:.2f});')
        return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; }}
    {FONTS}
    .ground {{ position: absolute; inset: 0; background: {FOREST}; }}
    .sheet-wrap {{ position: absolute; left: 120px; top: 470px; width: 840px; height: 710px; }}
    .sheet {{ position: absolute; inset: 0; background: {IVORY}; color: {FOREST}; box-shadow: 0 24px 48px rgba(0,0,0,.35); }}
    .hdr {{ position: absolute; left: 0; right: 0; top: 16px; text-align: center; font: 600 28px Outfit; letter-spacing: .14em; }}
    .rule {{ position: absolute; left: 40px; right: 40px; top: 58px; border-top: 3px dotted #B9B2A3; }}
    .ph {{ position: absolute; left: 30px; top: 84px; width: 300px; height: 520px; overflow: hidden; border: 5px solid {FOREST}; }}
    .ph img {{ width: 100%; height: 100%; object-fit: cover; transform-origin: 50% 60%; }}
    .row {{ position: absolute; left: 360px; width: 450px; height: 72px; }}
    .rl {{ font: 500 28px/1 Outfit; letter-spacing: .12em; color: {MUTED}; transform-origin: 0% 50%; width: fit-content; }}
    .rv {{ margin-top: 2px; font: 600 36px/1.1 Outfit; color: #8A8478; white-space: nowrap; width: fit-content; transform-origin: 0% 50%; }}
    #v0 {{ color: {FOREST}; }}
    .cap {{ position: absolute; left: 30px; top: 616px; width: 300px; font: 500 22px Outfit; color: {MUTED}; text-align: center; }}
    .stamp {{ position: absolute; left: 390px; top: 590px; padding: 6px 16px; border: 5px solid {ORANGE_TEXT}; border-radius: 8px; color: {ORANGE_TEXT};
              font: 600 40px Outfit; letter-spacing: .06em; white-space: nowrap; transform: rotate(-8deg); opacity: 0; }}
  </style>
  <div id="root" data-composition-id="title" data-width="{W}" data-height="{H}">
    <div class="ground"></div>
    <div class="sheet-wrap" id="s-paper"><div class="sheet">
      <div class="hdr">THE PROJECT · BY THE NUMBERS</div><div class="rule"></div>
      <div class="ph" id="ph"><img id="phi" src="assets/{s['photo']}" alt="{s['label']}"/></div>
      <div class="cap">Developer's image</div>
      {''.join(rows)}
      <div class="stamp" id="stamp">{st_text}</div>
    </div></div>
  </div>
  <script>
    {JS_HELPERS}
    tl.fromTo("#phi", {{ scale: 1 }}, {{ scale: 1.14, duration: {self.close:.2f}, ease: "none" }}, 0);
    pulse("#s-paper", {self.at(0, s['lines'][0]['show'].split()[0])}, 1.03);
    {chr(10).join('    ' + j for j in js)}
    tl.to("#s-paper", {{ y: 2000, rotation: 9, duration: 0.45, ease: "power3.in" }}, {self.close});
    window.__timelines["title"] = tl;
  </script>
</template>
"""

    def heads(self) -> str:
        s, groups, js = self.spec, [], []
        bounds = [self.lines[v] for v in self.ids[1:-1]] + [self.close]
        starts = [0.0] + [self.lines[v] for v in self.ids[1:-1]]
        for i, (st, en) in enumerate(zip(starts, bounds)):
            a, b = s["lines"][i]["head"]
            groups.append(f'<div class="hg clip" id="h{i}" data-start="{st}" data-duration="{en - st:.2f}" data-track-index="0">'
                          f'<div class="label">{s["label"]}</div><div class="a">{sp(a)}</div><div class="b">{sp(b)}</div></div>')
            if i:
                js.append(f'words("#h{i}", {st + 0.05:.2f});')
        return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .hw {{ display: inline-block; }}
    .hg {{ position: absolute; left: 75px; top: 205px; width: 930px; }}
    .label {{ font: 500 28px Outfit; letter-spacing: .16em; color: {PEACH}; text-transform: uppercase; }}
    .a {{ margin-top: 12px; font: 600 84px/1 Outfit; letter-spacing: -0.01em; color: {IVORY}; }}
    .b {{ font: italic 500 72px/1.15 Gelasio; color: {PEACH}; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="heads" data-width="{W}" data-height="{H}">
    {''.join(groups)}
  </div>
  <script>
    {JS_HELPERS}
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["heads"] = tl;
  </script>
</template>
"""

    def close_card(self) -> str:
        s, c = self.spec, self.close
        cta_li = len(self.ids) - 1
        items = "".join(f'<div class="li">{x}</div>' for x in s["close"])
        a, b = s["close_head"]
        return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; }}
    {FONTS}
    .hw {{ display: inline-block; }}
    .label {{ position: absolute; left: 75px; top: 205px; font: 500 28px Outfit; letter-spacing: .16em; color: {PEACH}; text-transform: uppercase; }}
    .head {{ position: absolute; left: 75px; top: 257px; width: 930px; }}
    .a {{ font: 600 84px/1 Outfit; letter-spacing: -0.01em; color: {IVORY}; }}
    .b {{ font: italic 500 72px/1.15 Gelasio; color: {PEACH}; margin-top: 6px; }}
  </style>
  <div id="root" data-composition-id="close" data-width="{W}" data-height="{H}">
    <div class="label">{s['label']}</div>
    <div class="head" id="c-head"><div class="a">{sp(a)}</div><div class="b">{sp(b)}</div></div>
    <div id="c-list" style="position:absolute;left:75px;top:520px;font:500 40px/1.5 Outfit;color:{IVORY}">{items}</div>
    <div id="c-cta" style="position:absolute;left:75px;top:860px;width:760px;height:130px;background:{ORANGE};display:flex;align-items:center;padding-left:40px;font:600 62px Outfit;color:{FOREST}"><span id="c-ctat" style="display:inline-block">Comment "{s['cta']}"</span></div>
    <img id="c-logo" src="assets/horizontal-reverse.svg" style="position:absolute;left:62px;top:1030px;width:500px;height:100px" alt="Senang Homes"/>
  </div>
  <script>
    {JS_HELPERS}
    words("#c-head", 0.3);
    tl.fromTo("#c-list .li", {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: "expo.out", stagger: 0.15 }}, 0.6);
    reveal("#c-cta", {self.at(cta_li, 'Comment') - c:.2f}, 0.45);
    tl.fromTo("#c-ctat", {{ scale: 1 }}, {{ keyframes: [{{ scale: 1.1, duration: 0.12, ease: "power2.out" }}, {{ scale: 1, duration: 0.3, ease: "power2.inOut" }}] }}, {self.at(cta_li, s['cta']) - c:.2f});
    tl.fromTo("#c-logo", {{ opacity: 0, x: -70 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "expo.out" }}, {self.at(cta_li, 'units') + 0.4 - c:.2f});
    window.__timelines["close"] = tl;
  </script>
</template>
"""

    def caption_groups(self):
        groups = []
        for v, s in self.lines.items():
            ws, cur = self.words[v], []
            for i, w in enumerate(ws):
                cur.append((w["text"], s + w["start"], s + w["end"]))
                nxt = ws[i + 1] if i + 1 < len(ws) else None
                pause = nxt is not None and nxt["start"] - w["end"] >= 0.15
                if w["text"][-1] in ".?!:," and len(cur) >= 2 or len(cur) == 5 or pause or nxt is None:
                    if len(cur) == 1 and groups and groups[-1][2][-1][2] > s:
                        cur = groups.pop()[2] + cur
                    groups.append((cur[0][1], cur[-1][2], cur)); cur = []
        return groups

    def captions(self) -> str:
        groups, html, js = self.caption_groups(), [], []
        for gi, (gs, ge, ws) in enumerate(groups):
            end = max(ge + 0.15, gs + 0.6)
            if gi + 1 < len(groups):
                end = min(end, groups[gi + 1][0])
            spans = " ".join(f'<span class="w" id="cw{gi}-{wi}">{t}</span>' for wi, (t, _, _) in enumerate(ws))
            html.append(f'<div class="g clip" id="cg{gi}" data-start="{gs:.2f}" data-duration="{end - gs:.2f}" data-track-index="0">{spans}</div>')
            for wi, (_, wst, _) in enumerate(ws):
                off = min(end, ws[wi + 1][1] if wi + 1 < len(ws) else end)
                js.append(f'tl.set("#cw{gi}-{wi}", {{ color: "{PEACH}" }}, {wst:.2f}); tl.set("#cw{gi}-{wi}", {{ color: "{IVORY}" }}, {off:.2f});')
        return f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    {FONTS}
    .g {{ position: absolute; left: 90px; right: 90px; top: 1205px; text-align: center; font: 600 54px/1.15 Outfit; color: {IVORY}; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="{W}" data-height="{H}">
    {chr(10).join('    ' + h for h in html)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
"""

    def index(self) -> str:
        s = self.spec
        sfx = [(self.at(0, s["lines"][0]["show"].split()[0]), "whoosh-short", 0.2, 0.57)]
        for i, (_, _, li, word) in enumerate(s["rows"][1:]):
            sfx.append((self.at(li, word), "pop" if i % 2 else "click-soft", 0.22, 0.4))
        sfx += [(self.at(s["stamp"][1], s["stamp"][2]), "impact-bass-1", 0.3, 1.2), (self.close, "whoosh", 0.25, 0.57),
                (self.at(len(self.ids) - 1, s["cta"]), "impact-bass-2", 0.28, 1.5)]
        c, f = self.close, self.film
        hosts = [
            f'      <div id="title" data-composition-id="title" data-composition-src="compositions/title.html" data-start="0" data-duration="{c + 0.6:.2f}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>',
            f'      <div id="heads" data-composition-id="heads" data-composition-src="compositions/heads.html" data-start="0" data-duration="{c:.2f}" data-track-index="2" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:3"></div>',
            f'      <div id="close" data-composition-id="close" data-composition-src="compositions/close.html" data-start="{c}" data-duration="{f - c:.2f}" data-track-index="3" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="z-index:2"></div>',
            f'      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{f}" data-track-index="4" data-track-kind="captions" data-width="{W}" data-height="{H}" style="z-index:5"></div>',
        ]
        audio = [f'      <audio id="{v}" class="clip" src="assets/vo/{v}.wav" data-start="{t}" data-track-index="{10 + i}" data-volume="1"></audio>'
                 for i, (v, t) in enumerate(self.lines.items())]
        audio += [f'      <audio id="sfx{i:02d}" class="clip" src="assets/sfx/{n}.mp3" data-start="{t:.2f}" data-duration="{d}" data-track-index="{30 + i}" data-volume="{vol}"></audio>'
                  for i, (t, n, vol, d) in enumerate(sfx)]
        return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: {FOREST}; }}
      #root {{ position: relative; width: 100%; height: 100%; background: {FOREST}; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{f}" data-width="{W}" data-height="{H}">
{chr(10).join(hosts)}
{chr(10).join(audio)}
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

    def write(self) -> None:
        comp = self.root / "compositions"
        comp.mkdir(exist_ok=True)
        for name, text in (("title", self.title()), ("heads", self.heads()), ("close", self.close_card()), ("captions", self.captions())):
            (comp / f"{name}.html").write_text(text, encoding="utf-8")
        (self.root / "index.html").write_text(self.index(), encoding="utf-8")
        print(f"{self.root.name}: {len(self.ids)} lines, film {self.film}s, close at {self.close}s")


if __name__ == "__main__":
    root = Path(sys.argv[1]).resolve()
    spec = yaml.safe_load((root / "spec.yaml").read_text(encoding="utf-8"))
    assert len(spec["rows"]) == 6 and len(spec["lines"]) >= 4, "need 6 rows and at least 4 lines"
    tts(root, spec["lines"])
    align(root, spec["lines"])
    Reel(root).write()
