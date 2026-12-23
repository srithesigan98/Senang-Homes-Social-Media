#!/usr/bin/env python3
"""Local Kokoro voice (free, no credits). Usage: tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [voice] [speed] [ids, comma separated]
SAY fixes the place names: read as English, Kokoro says "BYOO-kit JAL-il", "SEN-tull" and "TAE-man"."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
R = Path(__file__).resolve().parent.parent
k = Kokoro(sys.argv[1], sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "af_heart"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.08
only = sys.argv[5].split(",") if len(sys.argv) > 5 else None
SAY = {"bˈæŋsɑːɹ": "bˈʌŋsɑːɹ", "bjˈuːkɪt dʒˈælɪl": "bˈʊkɪt dʒɑːlˈiːl", "sˈɛntʌl": "sɛntˈuːl", "tˈæmən mˌɛlɐwˈɑːɾi": "tˈɑːmɑːn mˌɛləwˈɑːti"}
for l in (R / "tools/lines.tsv").read_text().splitlines():
    i, t = l.split("\t")
    if only and i not in only: continue
    p = k.tokenizer.phonemize(t, "en-us")
    for a, b in SAY.items(): p = p.replace(a, b)
    a, sr = k.create(p, voice=voice, speed=speed, is_phonemes=True)
    a = a * 2.1  # Kokoro comes out near -22 LUFS and the voice has to lead the effects
    m = np.abs(a); a = np.where(m > .7, np.sign(a) * (.7 + .2 * np.tanh((m - .7) / .2)), a)  # soft limit, peak under 0.9
    sf.write(R / f"assets/vo/{i}.wav", a, sr)
    print(i, round(len(a) / sr, 2), p)
