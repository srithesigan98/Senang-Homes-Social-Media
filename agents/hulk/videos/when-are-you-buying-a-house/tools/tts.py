#!/usr/bin/env python3
"""Local Kokoro voice (free, no credits). Usage: tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [voice] [speed]
SAY gives the Malay names their Malay sounds; read as English, Kokoro says them wrong."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
R = Path(__file__).resolve().parent.parent
k = Kokoro(sys.argv[1], sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "bm_george"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.2
SAY = {w: s for w, s in (l.split("\t") for l in (R / "tools/say.tsv").read_text().splitlines())}
for l in (R / "tools/lines.tsv").read_text().splitlines():
    i, t, *own = l.split("\t")  # own: another voice and speed for this line (the auntie)
    v, sp = (own[0], float(own[1])) if own else (voice, speed)
    p = k.tokenizer.phonemize(t, "en-gb")
    for w, s in SAY.items():
        if w in t:
            heard = k.tokenizer.phonemize(w, "en-gb").strip()
            assert heard in p, (w, heard, p)
            p = p.replace(heard, s)
    a, sr = k.create(p, voice=v, speed=sp, is_phonemes=True)
    a = a * 1.9  # Kokoro comes out quiet and the voice has to lead the effects
    m = np.abs(a); a = np.where(m > .7, np.sign(a) * (.7 + .2 * np.tanh((m - .7) / .2)), a)  # soft limit, peak under 0.9
    sf.write(R / f"assets/vo/{i}.wav", a, sr)
    print(i, round(len(a) / sr, 2), p)
