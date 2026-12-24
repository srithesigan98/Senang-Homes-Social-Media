#!/usr/bin/env python3
"""Local Kokoro voice (free, no credits). Usage: tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [voice] [speed]"""
import sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
from film import LINES, SAY
R = Path(__file__).resolve().parent.parent
k = Kokoro(sys.argv[1], sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "bm_george"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.18
for i, _, t, _ in LINES:
    p = k.tokenizer.phonemize(t, "en-gb")
    for a, b in SAY.items():  # words the voice reads wrongly
        p = p.replace(a, b)
    a, sr = k.create(p, voice=voice, speed=speed, is_phonemes=True)
    sf.write(R / f"assets/vo/{i}.wav", a, sr)
    print(i, round(len(a) / sr, 2), p)
