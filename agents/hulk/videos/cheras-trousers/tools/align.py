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
    "vo01": "Cheras may be named after a pair of trousers.",
    "vo02": "There are three suspects, and no proof.",
    "vo03": "Suspect one, rice. Paddy grew here, and rice in Malay is beras. One sound off.",
    "vo04": "Suspect two, a tree, stuck in a stream. The hard heart of a tree is teras. Also one sound off.",
    "vo05": "Suspect three, Tok Perimbun, a silat master. They say he ran so fast, his trousers went cheroh, cheras, cheroh, cheras.",
    "vo06": "So who did it? Nobody knows. But only one suspect says the whole name.",
    "vo07": "Comment the word \u201cCHERAS\u201d for the home we list there.",
    "vo08": "And if something runs past you tonight, listen.",
}
# starts and ends taken from a speech recogniser, where the pauses alone misled the timing
FIX = {"vo03": [[0.02, 0.34], [0.34, 0.58], [0.58, 0.92], [1.42, 1.62], [1.62, 1.8], [1.8, 2.1], [2.3, 2.4], [2.4, 2.62], [2.62, 2.8], [2.8, 3.1], [3.1, 3.24], [3.24, 3.74], [4.0, 4.22], [4.22, 4.5], [4.5, 4.8]], "vo04": [[0.02, 0.36], [0.36, 0.66], [0.84, 0.94], [0.94, 1.18], [1.18, 1.48], [1.48, 1.64], [1.64, 1.7], [1.7, 2.0], [2.47, 2.54], [2.54, 2.72], [2.72, 2.92], [2.92, 3.12], [3.12, 3.18], [3.18, 3.38], [3.38, 3.56], [3.56, 4.0], [4.43, 4.72], [4.72, 4.94], [4.94, 5.24], [5.24, 5.52]], "vo05": [[0.02, 0.34], [0.42, 0.76], [0.86, 1.02], [1.1, 1.62], [1.62, 1.74], [1.76, 2.04], [2.04, 2.34], [2.98, 3.06], [3.06, 3.2], [3.2, 3.36], [3.36, 3.52], [3.52, 3.8], [3.8, 4.12], [4.55, 4.68], [4.7, 5.0], [5.02, 5.28], [5.32, 5.76], [5.85, 6.31], [6.48, 6.9], [6.95, 7.42]], "vo08": [[0.02, 0.08], [0.08, 0.16], [0.16, 0.42], [0.42, 0.66], [0.66, 0.92], [1.12, 1.32], [1.32, 1.78], [1.94, 2.4]]}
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
        weights = [len(re.sub(r"[ˈˌ\s.,:?!]", "", tok.phonemize(w, "en-gb"))) + 1 for w in sw]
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
        for w, (t0, t1) in zip(out, FIX.get(vid, [])): w['start'], w['end'] = t0, t1
        (ROOT / f"assets/vo/{vid}.words.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
        summary[vid] = dur
        print(vid, f"dur={dur:.2f}s", f"{len(segs)}/{len(phrases)}", " ".join(f"{w['text']}@{w['start']:.2f}" for w in out))
    (ROOT / "assets/vo/durations.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
