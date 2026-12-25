#!/usr/bin/env python3
"""Word timings for the Kokoro voice lines: PocketSphinx lines up the known words with the audio (its speech model ships in the pip package, nothing to download).
DISPLAY is what the captions show; {2} = this caption word covers two spoken words."""
import json, re
from pathlib import Path
import numpy as np, soundfile as sf
from pocketsphinx import Decoder
from scipy.signal import resample_poly
R = Path(__file__).resolve().parent.parent
DISPLAY = {
    "vo01": "There's a Batu Caves inside your condo.",
    "vo02": "This is the real one. 272{5} steps.",
    "vo03": "People have climbed this hill for Thaipusam since 1892.{3}",
    "vo04": "Now, a condo. By law, one step can't be higher than 18 centimetres.",
    "vo05": "So a 3 metre floor needs 17.",
    "vo06": "Go up 16 floors. 272.{5}",
    "vo07": "It's your fire staircase. And when the lift stops, it's your way home.",
    "vo08": "So before you buy, open that door. It should close by itself. And the stairs should be empty.",
    "vo09": "And living near the real one? The train stops right at the hill.",
    "vo10": "Comment \u201cBATU\u201d for the homes we list on that side of KL.{2}",
    "vo11": "And a blessed Thaipusam, to everyone making the climb.",
}
d = Decoder(samprate=16000, loglevel="FATAL")
for w, p in {"batu": "B AA T UW", "thaipusam": "T AY P UW S AH M", "metre": "M IY T ER", "centimetres": "S EH N T IH M IY T ER Z", "storey": "S T AO R IY"}.items():
    if not d.lookup_word(w): d.add_word(w, p, True)
durs = {}
for l in (R / "tools/lines.tsv").read_text().splitlines():
    v, t = l.split("\t"); a, sr = sf.read(R / f"assets/vo/{v}.wav"); durs[v] = round(len(a) / sr, 3)
    said = re.findall(r"[a-z']+", t.lower().replace("-", " ").replace(" kl", " k l"))
    d.set_align_text(" ".join(said)); d.start_utt(); d.process_raw((np.clip(resample_poly(a, 16000, sr), -1, 1) * 32000).astype(np.int16).tobytes(), full_utt=True); d.end_utt()
    got = [(re.sub(r"\(.*", "", s.word), s.start_frame / 100, s.end_frame / 100) for s in d.seg() if not s.word.startswith("<") and s.word != "[NOISE]"]
    if len(got) == len(said) - 1 and said[-1] == "a": got.append(("a", got[-1][2] - .2, durs[v]))  # "three A": the last sound is swallowed
    assert [g[0] for g in got] == said, (v, got, said)
    out, k = [], 0
    for n, w in enumerate(DISPLAY[v].split()):
        m = re.match(r"(.*)\{(\d+)\}$", w); text, c = (m[1], int(m[2])) if m else (w, 1)
        out.append({"id": f"w{n}", "text": text, "start": got[k][1], "end": round(got[k + c - 1][2], 2)}); k += c
    assert k == len(got), (v, k, len(got))
    (R / f"assets/vo/{v}.words.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    print(v, durs[v], " ".join(f"{w['text']}@{w['start']:.2f}" for w in out))
(R / "assets/vo/durations.json").write_text(json.dumps(durs, indent=2), encoding="utf-8")
