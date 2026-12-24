#!/usr/bin/env python3
"""The two sounds of the tapping test, synthesised here: "tap" is a solid tile, "tock" is one with air under it. Writes assets/sfx/tap.ogg and tock.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(3)
def hit(d, parts, click):
    t = np.arange(int(d * SR)) / SR; x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in parts) + click * rng.standard_normal(len(t)) * np.exp(-t * 900)
    x *= np.minimum(1, t / .0006) * np.minimum(1, (d - t) / .02); return x / np.abs(x).max() * .8
sf.write(R / "assets/sfx/tap.ogg", hit(.12, [(2350, 1, 95), (3720, .5, 130), (1180, .35, 80)], .5), SR)
sf.write(R / "assets/sfx/tock.ogg", hit(.42, [(236, 1, 15), (372, .6, 22), (655, .35, 34), (1500, .2, 90)], .25), SR)
