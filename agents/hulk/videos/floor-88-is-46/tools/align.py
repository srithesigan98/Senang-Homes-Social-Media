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
    "vo01": "This is floor 88.{2} Except, it isn't. It's floor 46.{2}",
    "vo02": "It's a real tower, in Hong Kong. In 2009,{3} its floors went from 68,{2} straight to 88.{2}",
    "vo03": "More than 40 numbers, just gone.",
    "vo04": "Some go missing because they're unlucky. In Chinese, four sounds a lot like death.",
    "vo05": "So here in Malaysia, four sometimes wears a disguise. 3A.{2}",
    "vo06": "And your title counts its own way. The ground floor is floor 1. So 10 in the lift, can be 11 on paper.",
    "vo07": "High floors cost more. So don't trust the button. Ask, how many floors are really under me?",
    "vo08": "Follow senanghomes,{2} for more information like this.",
}
d = Decoder(samprate=16000, loglevel="FATAL"); d.add_word("senang", "S EH N AA NG", True); durs = {}
for l in (R / "tools/lines.tsv").read_text().splitlines():
    v, t = l.split("\t"); a, sr = sf.read(R / f"assets/vo/{v}.wav"); durs[v] = round(len(a) / sr, 3)
    said = re.findall(r"[a-z']+", t.lower().replace("2009", "two thousand nine"))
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
