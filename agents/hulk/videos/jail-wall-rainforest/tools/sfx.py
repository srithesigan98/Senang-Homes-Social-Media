#!/usr/bin/env python3
"""A brush stroke, synthesised here. Writes assets/sfx/swish.ogg. The other sounds are shared with who-builds-best and the-other-14."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; n = int(.24 * SR); t = np.linspace(0, 1, n)
x = sosfilt(butter(2, [900, 4200], "band", fs=SR, output="sos"), np.random.default_rng(3).standard_normal(n)) * np.sin(np.pi * t ** .7) ** 2 * (1 + .35 * np.sin(2 * np.pi * 9 * t))
sf.write(R / "assets/sfx/swish.ogg", x / np.abs(x).max() * .7, SR)
