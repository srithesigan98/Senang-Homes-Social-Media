#!/usr/bin/env python3
"""Word timings for the Kokoro voice lines."""
import json
import re
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer

ROOT = Path(__file__).resolve().parent.parent
DISPLAY = {
    "vo01": "This rainforest is man-made.{2} And it's 12 km from KLCC.",
    "vo02": "In 1926,{3} this was wasteland. Old tin mine ponds, vegetable farms, and almost no trees.",
    "vo03": "Then a botanist called Foxworthy had a wild idea. Grow a rainforest, from scratch.",
    "vo04": "One problem. Baby rainforest trees need shade. And there was none.",
    "vo05": "So first, he planted babysitters. Other trees, to give them shade and food.",
    "vo06": "By 1928,{3} 42{2} hectares. That's 59{2} football fields. By 1957,{3} 220.{4}",
    "vo07": "And in 2025,{3} UNESCO put it on the World Heritage list.",
    "vo08": "So, about your condo's green view. Trees can be planted. They can also be cut.",
    "vo09": "Before you pay for a view, check who owns the trees. And check the city plan. It's public.",
    "vo10": "Follow senanghomes,{2} for more info.",
}
tok = Tokenizer()


def segments(wav: Path):
    a, sr = sf.read(wav)
    if a.ndim > 1:
        a = a.mean(1)
    hop = int(sr * 0.01)
    rms = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    on = rms > max(rms.max() * 0.03, 1e-4)
    segs, start, gap = [], None, 0
    for i, v in enumerate(on):
        if v:
            if start is None:
                start = i
            gap = 0
            last = i
        elif start is not None:
            gap += 1
            if gap >= 9:
                segs.append([start / 100, (last + 1) / 100])
                start = None
    if start is not None:
        segs.append([start / 100, (last + 1) / 100])
    return segs


HAND = {
    "vo02": [.04, .17, 1.05, 1.23, 1.4, 2.2, 2.45, 2.65, 3.05, 3.6, 3.95, 4.3, 4.42, 4.8, 5.1],
    "vo03": [.05, .23, .37, .82, 1.1, 1.6, 1.78, 1.91, 2.19, 2.75, 3.0, 3.1, 3.93, 4.05],
    "vo06": [.04, .22, 1.0, 1.4, 2.25, 2.5, 3.05, 3.45, 4.25, 4.42, 5.2],
}


def main():
    lines = dict(l.rstrip("\n").split("\t") for l in (ROOT / "tools/lines.tsv").open(encoding="utf-8") if l.strip())
    summary = {}
    for vid, spoken in lines.items():
        wav = ROOT / f"assets/vo/{vid}.wav"
        data, sr = sf.read(wav)
        dur = round(len(data) / sr, 3)
        sw = spoken.split()
        weights = [len(re.sub(r"[ˈˌ\s.,:?!]", "", tok.phonemize(w, "en-us"))) + 1 for w in sw]
        phrases, cur = [], []
        for i, w in enumerate(sw):
            cur.append(i)
            if w[-1] in ".,:?!":
                phrases.append(cur)
                cur = []
        if cur:
            phrases.append(cur)
        segs = segments(wav)
        while len(segs) > len(phrases):
            g = min(range(len(segs) - 1), key=lambda k: segs[k + 1][0] - segs[k][1])
            segs[g] = [segs[g][0], segs[g + 1][1]]
            del segs[g + 1]
        times = [None] * len(sw)
        if len(segs) == len(phrases):
            groups = list(zip(phrases, segs))
        else:
            speech = sum(e - s for s, e in segs)
            tw = sum(weights)
            ends, acc = [], 0
            for ph in phrases[:-1]:
                acc += sum(weights[i] for i in ph)
                ends.append(acc / tw)
            groups, first, acc = [], 0, 0
            for g in range(len(segs)):
                acc += segs[g][1] - segs[g][0]
                if g == len(segs) - 1:
                    last = len(phrases)
                else:
                    cand = range(first + 1, len(phrases))
                    last = min(cand, key=lambda j: abs(ends[j - 1] - acc / speech))
                groups.append(([i for ph in phrases[first:last] for i in ph], segs[g]))
                first = last
        for idx, (s, e) in groups:
            tot = sum(weights[i] for i in idx)
            t = s
            for i in idx:
                d = (e - s) * weights[i] / tot
                times[i] = (round(t, 3), round(t + d, 3))
                t += d
        out, k = [], 0
        for n, token in enumerate(DISPLAY[vid].split()):
            m = re.match(r"(.*)\{(\d+)\}$", token)
            text, cnt = (m.group(1), int(m.group(2))) if m else (token, 1)
            out.append({"id": f"w{n}", "text": text, "start": times[k][0], "end": times[k + cnt - 1][1]})
            k += cnt
        assert k == len(sw), (vid, k, len(sw))
        if vid in HAND:  # starts read off the waveform where the pauses fooled the aligner
            for n, st in enumerate(HAND[vid]): out[n]["start"] = st; out[n]["end"] = (HAND[vid] + [dur - .15])[n + 1]
        (ROOT / f"assets/vo/{vid}.words.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
        summary[vid] = dur
        print(vid, f"dur={dur:.2f}s", f"{len(segs)}/{len(phrases)}", " ".join(f"{w['text']}@{w['start']:.2f}" for w in out))
    (ROOT / "assets/vo/durations.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
