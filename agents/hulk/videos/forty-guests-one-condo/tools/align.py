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
    "vo01": '40 guests are coming for Raya. Where do they all sit?',
    "vo02": 'First, the shoes. 80 of them. All the way to the lift.',
    "vo03": "The lift takes 13. That's 4 trips. 5, with the rendang.",
    "vo04": "Inside? 650{4} square feet. 16 each. Smaller than a single mattress.",
    "vo05": 'So uncle gets the bathtub.',
    "vo06": 'Now try it here. ASA, in Sri Petaling. This home has 2,689.{6}',
    "vo07": "67 each. That's a ping-pong table per guest, with space to spare.",
    "vo08": 'And a private lift lobby. So the shoes stay in the family.',
    "vo09": 'Keys are expected in early 2030.{2} Plenty of time to practise the rendang.',
    "vo10": 'Comment “RENDANG” for the details, and follow senanghomes.{2}',
    "vo11": "Wait. Who's at the door?",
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
        (ROOT / f"assets/vo/{vid}.words.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
        summary[vid] = dur
        print(vid, f"dur={dur:.2f}s", f"{len(segs)}/{len(phrases)}", " ".join(f"{w['text']}@{w['start']:.2f}" for w in out))
    (ROOT / "assets/vo/durations.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
