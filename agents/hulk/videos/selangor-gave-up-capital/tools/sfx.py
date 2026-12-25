#!/usr/bin/env python3
"""A small car horn, synthesised here. Writes assets/sfx/honk.ogg. The other sounds are shared with who-builds-best and the-other-14."""
import numpy as np, soundfile as sf
from pathlib import Path
R = Path(__file__).resolve().parent.parent; SR = 48000
def beep(d): t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * h * t) / h ** 1.3 for f in (415, 523) for h in range(1, 7)) * np.minimum(1, t / .008) * np.minimum(1, (d - t) / .03)
x = np.concatenate([beep(.09), np.zeros(int(.05 * SR)), beep(.2)]); sf.write(R / "assets/sfx/honk.ogg", x / np.abs(x).max() * .7, SR)
