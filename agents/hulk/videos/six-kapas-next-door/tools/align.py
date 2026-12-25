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
    "vo01": "What if nobody lived next door?",
    "vo02": "Remove the one with the drill. The one with the karaoke. And the one who moves furniture at midnight.",
    "vo03": "The one upstairs? Sorry. Nobody can fix that.",
    "vo04": "But now, nobody needs the corridor. So you keep it.",
    "vo05": "And the lift opens into your own lobby.",
    "vo06": "Sounds made up? Someone built it. On a hill in Bangsar.",
    "vo07": "2 towers. 19 homes. 1 home on each floor.",
    "vo08": "It's called 6 Kapas. Kapas is Malay for cotton. Yes. The stuff in your ears.",
    "vo09": "It's freehold, and it's finished. So you can walk in, and listen.",
    "vo10": "Comment “KAPAS” for the details, and follow senanghomes.{2} Then tonight, ask yourself...",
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
