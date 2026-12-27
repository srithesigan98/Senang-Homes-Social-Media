#!/usr/bin/env python3
"""Two sounds of our own, made from scratch: a ship's horn, and a coin that drops into a bamboo tube."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent.parent / "assets/sfx"; SR = 48000; r = np.random.default_rng(59); T = lambda d: np.arange(int(d * SR)) / SR
lp = lambda x, f, k="low": sosfilt(butter(2, f, k, fs=SR, output="sos"), x)
d = 2.4; t = T(d); e = np.minimum(1, t / .18) * np.clip((d - t) / .9, 0, 1) ** 1.4
x = lp(sum(np.sin(2 * np.pi * f * h * t + h) / h ** 1.25 for f in (110, 138.6, 110.7) for h in range(1, 9)), 900) * e + lp(r.standard_normal(len(t)), [200, 900], "band") * e * .5
sf.write(O / "horn.ogg", x / np.abs(x).max() * .5, SR)
ring = lambda d, fs, k: sum(a * np.sin(2 * np.pi * f * T(d)) * np.exp(-T(d) * k * (1 + i * .3)) for i, (f, a) in enumerate(fs))
x = np.zeros(int(1.1 * SR))
for p, g in ((0, .55), (.13, 1), (.2, .5), (.25, .3)): y = ring(.5, ((2630, .7), (4210, .5), (6890, .3)), 16) * g; i = int(p * SR); x[i:i + len(y)] += y
for p, g in ((.14, 1), (.21, .5)): y = ring(.3, ((210, 1.2), (455, .7), (880, .2)), 22) * g; i = int(p * SR); x[i:i + len(y)] += y
sf.write(O / "coin.ogg", x / np.abs(x).max() * .5, SR); print("horn, coin")
