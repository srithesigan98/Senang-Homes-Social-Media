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
    "vo01": "New year, new me: landlord.",
    "vo02": "The tenant pays my loan. Easy, right?",
    "vo03": "Let's check. Take a RM500,000{3} condo, rented at RM2,000{2} a month.",
    "vo04": "Twelve months. Twelve rents.",
    "vo05": "One month, it sits empty. Gone.",
    "vo06": "Three more go on fees, assessment and repairs.",
    "vo07": "Eight left. And the loan wants almost twelve.",
    "vo08": "So the gap is yours. About RM600{3} a month.",
    "vo09": "It's not all lost. In year one, about RM6,300{4} comes off the loan.",
    "vo10": "So keep the resolution. And add three.",
    "vo11": "Look up what similar homes really rent for.",
    "vo12": "Do the sum with a month empty.",
    "vo13": "And save up for the gap.",
    "vo14": "Comment \u201cLANDLORD\u201d and we'll do the sum on a home you like.",
    "vo15": "Happy New Year! Now, say it again.",
}
d = Decoder(samprate=16000, loglevel="FATAL")
for w, p in {"ringgit": "R IH NG G IH T", "condo": "K AA N D OW", "landlord": "L AE N D L AO R D"}.items():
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
