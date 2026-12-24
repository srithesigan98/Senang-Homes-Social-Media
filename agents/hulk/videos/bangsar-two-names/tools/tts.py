#!/usr/bin/env python3
"""Local Kokoro voice (free, no credits). Usage: tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [voice] [speed]"""
import sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
R = Path(__file__).resolve().parent.parent
k = Kokoro(sys.argv[1], sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "bm_george"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.18
SAY = {"bˈʌndʒɡɹˈɪsɑː": "bˈʊŋə ɡɹizˈɑː", "bˈʌndʒ": "bˈʊŋə", "ɡɹˈɪsɑː": "ɡɹizˈɑː", "bˈʌŋsɑː": "bˈʊŋsɑː", "bˈaŋsɑːɹ": "bˈʌŋsɑːɹ", "bˈaŋsɑː": "bˈʌŋsɑː"}  # the names: BUNG-uh, gree-ZAR, BUNG-sar, BANG-sar
for l in (R / "tools/lines.tsv").read_text().splitlines():
    i, t = l.split("\t")
    p = k.tokenizer.phonemize(t, "en-gb")
    for a, b in SAY.items(): p = p.replace(a, b)
    a, sr = k.create(p, voice=voice, speed=speed, is_phonemes=True)
    sf.write(R / f"assets/vo/{i}.wav", a, sr)
    print(i, round(len(a) / sr, 2), p)
