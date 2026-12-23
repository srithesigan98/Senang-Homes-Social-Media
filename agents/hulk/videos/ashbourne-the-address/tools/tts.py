#!/usr/bin/env python3
"""Local Kokoro voice (free, no credits). Usage: tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [voice] [speed]"""
import sys
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
R = Path(__file__).resolve().parent.parent
k = Kokoro(sys.argv[1], sys.argv[2])
voice = sys.argv[3] if len(sys.argv) > 3 else "af_heart"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.08
for l in (R / "tools/lines.tsv").read_text().splitlines():
    i, t = l.split("\t")
    a, sr = k.create(t, voice=voice, speed=speed, lang="en-us")
    sf.write(R / f"assets/vo/{i}.wav", a, sr)
    print(i, round(len(a) / sr, 2), k.tokenizer.phonemize(t, "en-us"))
