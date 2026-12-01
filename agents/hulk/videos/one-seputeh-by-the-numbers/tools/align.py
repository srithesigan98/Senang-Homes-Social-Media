#!/usr/bin/env python3
"""Word timings for the Kokoro voice lines (fallback for Parakeet: huggingface.co, its model host, is blocked in the build session).

The text is known exactly (we wrote it), so this is alignment, not recognition: speech/pause segments come
from the wav's energy, each punctuation phrase is mapped to a speech run, and words inside a phrase share
its time by espeak phoneme count (the same phonemizer Kokoro speaks from). Captions use the DISPLAY text,
where `token{n}` means the token covers n spoken words (e.g. RM600,000{3} = "six hundred thousand").

    python tools/align.py      -> assets/vo/voNN.words.json
"""
import json, re
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer

ROOT = Path(__file__).resolve().parent.parent
DISPLAY = {
    "vo01": "One Seputeh Residence in Seputeh, by the numbers. First: 383{4} homes, in one freehold tower.",
    "vo02": "Every typical floor has 10 homes, served by 6 lifts.",
    "vo03": "The homes run from about 650{4} to 930{4} square feet, in 2 and 3 bedrooms.",
    "vo04": "Up top, on level 48: 5 penthouses, with 6.3{3} metre ceilings. That's nearly double a typical floor.",
    "vo05": "Then 23 facilities, on level 9 and level 50. Think infinity pool, sky gym, and sky lounge.",
    "vo06": "And the views look out toward Merdeka 118.{2}",
    "vo07": "Getting around: Mid Valley City is 2 kilometres away, KL{2} Sentral 2.5,{4} and KLCC{4} 7.",
    "vo08": "Closer still: Thean Hou Temple is 600{2} metres, and the Tun Sambanthan monorail, 850.{4}",
    "vo09": "Handover is expected around the end of 2029,{2} so ask for the latest progress when you view.",
    "vo10": "Comment \"SEPUTEH\", and we'll send you the full details and available units.",
}
tok = Tokenizer()


def segments(wav):
    a, sr = sf.read(wav)
    if a.ndim > 1: a = a.mean(1)
    hop = int(sr * 0.01)
    rms = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    on = rms > max(rms.max() * 0.03, 1e-4)
    segs, start, gap = [], None, 0
    for i, v in enumerate(on):
        if v:
            if start is None: start = i
            gap = 0; last = i
        elif start is not None:
            gap += 1
            if gap >= 9:   # 90 ms pause splits
                segs.append([start / 100, (last + 1) / 100]); start = None
    if start is not None: segs.append([start / 100, (last + 1) / 100])
    return segs


def main():
    lines = dict(l.rstrip("\n").split("\t") for l in (ROOT / "tools/lines.tsv").open())
    for vid, spoken in lines.items():
        sw = spoken.split()
        weights = [len(re.sub(r"[ˈˌ\s.,:?!]", "", tok.phonemize(w, "en-us"))) + 1 for w in sw]
        # phrases = runs of spoken words ending in punctuation
        phrases, cur = [], []
        for i, w in enumerate(sw):
            cur.append(i)
            if w[-1] in ".,:?!": phrases.append(cur); cur = []
        if cur: phrases.append(cur)
        segs = segments(ROOT / f"assets/vo/{vid}.wav")
        while len(segs) > len(phrases):   # merge across the smallest pause
            g = min(range(len(segs) - 1), key=lambda k: segs[k + 1][0] - segs[k][1])
            segs[g] = [segs[g][0], segs[g + 1][1]]; del segs[g + 1]
        times = [None] * len(sw)
        if len(segs) == len(phrases):
            groups = list(zip(phrases, segs))
        else:   # fewer pauses than phrases: put each pause on the phrase end nearest in weight share
            speech = sum(e - s for s, e in segs); tw = sum(weights)
            ends, acc = [], 0
            for ph in phrases[:-1]:
                acc += sum(weights[i] for i in ph); ends.append(acc / tw)
            groups, first, acc = [], 0, 0
            for g in range(len(segs)):
                acc += segs[g][1] - segs[g][0]
                if g == len(segs) - 1: last = len(phrases)
                else:
                    cand = range(first + 1, len(phrases))
                    last = min(cand, key=lambda j: abs(ends[j - 1] - acc / speech))
                groups.append(([i for ph in phrases[first:last] for i in ph], segs[g])); first = last
        for idx, (s, e) in groups:
            tot = sum(weights[i] for i in idx); t = s
            for i in idx:
                d = (e - s) * weights[i] / tot; times[i] = (round(t, 3), round(t + d, 3)); t += d
        out, k = [], 0
        for n, token in enumerate(DISPLAY[vid].split()):
            m = re.match(r"(.*)\{(\d+)\}$", token)
            text, cnt = (m.group(1), int(m.group(2))) if m else (token, 1)
            out.append({"id": f"w{n}", "text": text, "start": times[k][0], "end": times[k + cnt - 1][1]}); k += cnt
        assert k == len(sw), (vid, k, len(sw))
        (ROOT / f"assets/vo/{vid}.words.json").write_text(json.dumps(out, indent=1))
        print(vid, f"{len(segs)} runs/{len(phrases)} phrases", " ".join(f"{w['text']}@{w['start']:.2f}" for w in out))


main()
