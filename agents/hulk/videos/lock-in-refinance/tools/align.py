#!/usr/bin/env python3
"""Word timings for the Kokoro voice lines."""
import json
import re
from itertools import combinations
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer

ROOT = Path(__file__).resolve().parent.parent
DISPLAY = {
    "vo01": "This phone call costs RM15,000.{3}",
    "vo02": "You found a cheaper home loan. But your bank charges a fee for leaving early. 3%{2} of RM500,000.{4}",
    "vo03": "It's called the lock-in. Most home loans here have one, for the first 3 to 5 years.",
    "vo04": "Refinance, or sell, before it ends? The bank can charge you. Usually 2 to 3%.{2}",
    "vo05": "Say the new loan is half a percent cheaper. That's about RM150{5} a month. You'd need 100{2} months just to win back the fee.",
    "vo06": "So when does the lock-in end? Not every bank counts from the same day. Some start at the offer letter. Some, at the first payout. Some, at the last.",
    "vo07": "And some loans have no lock-in at all.",
    "vo08": "So call your bank, and ask one thing. What date does my lock-in end?",
    "vo09": "That phone call costs nothing.",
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
            if w[-1] in ".:?!" or w[-1] == "," and (len(cur) > 1 or weights[i] > 5):  # the voice runs straight through a short "Some,"
                phrases.append(cur)
                cur = []
        if cur:
            phrases.append(cur)
        segs = segments(wav)
        if len(segs) > len(phrases):  # a phrase can hold a pause: take the split whose lengths match the words best
            share = [sum(weights[i] for i in ph) / sum(weights) for ph in phrases]
            def split(cuts):
                e = [0, *cuts, len(segs)]
                return [[segs[a][0], segs[b - 1][1]] for a, b in zip(e, e[1:])]
            def miss(cuts):
                d = [b - a for a, b in split(cuts)]
                return sum(abs(x / sum(d) - y) for x, y in zip(d, share))
            segs = split(min(combinations(range(1, len(segs)), len(phrases) - 1), key=miss))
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
