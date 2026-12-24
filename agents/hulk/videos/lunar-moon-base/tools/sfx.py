#!/usr/bin/env python3
"""The film's own sounds, synthesised here: a mallet on a post, rain, a drip, a tower going up, a plug going in, a rocket coming down, a rover driving off. Writes assets/sfx/*.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(3)
T = lambda d: np.arange(int(d * SR)) / SR
env = lambda t, d, a=.002, r=.03: np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def out(n, x, p=.8): sf.write(R / f"assets/sfx/{n}.ogg", x / np.abs(x).max() * p, SR)
t = T(.38); out("thud", (np.sin(2 * np.pi * (62 * t + 7 * (1 - np.exp(-t * 34)))) * np.exp(-t * 13) + .5 * sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((420, 1, 38), (980, .5, 60), (1710, .3, 80))) + .35 * rng.standard_normal(len(t)) * np.exp(-t * 160)) * env(t, .38))
t = T(1.95); x = band(rng.standard_normal(len(t)), 900, 6500) * .5
for _ in range(120): i = int(rng.uniform(0, 1.85) * SR); q = T(.03); x[i:i + len(q)] += .9 * rng.uniform(.3, 1) * np.sin(2 * np.pi * rng.uniform(1500, 4200) * q) * np.exp(-q * 170)
out("rain", x * env(t, 1.95, .2, .4), .6)
t = T(.2); out("drip", np.sin(2 * np.pi * (520 * t + 2600 * t ** 2)) * np.exp(-t * 20) * env(t, .2))
t = T(1.45); u = t / 1.45; out("rise", (sum(np.sin(2 * np.pi * h * (110 * t + 130 * t ** 2)) / h ** 1.4 for h in (1, 2, 3)) * .6 + band(rng.standard_normal(len(t)), 500, 5000) * .5 * u) * (.25 + .75 * u) * env(t, 1.45, .1, .12), .7)
t = T(.34); out("zap", (np.sign(np.sin(2 * np.pi * 120 * t)) * .3 + band(rng.standard_normal(len(t)), 2000, 9000)) * (.4 + .6 * (np.sin(2 * np.pi * 31 * t) > 0)) * np.exp(-t * 9) * env(t, .34), .6)
t = T(1.); out("land", (band(rng.standard_normal(len(t)), 90, 1400) * (.4 + .6 * t) + .35 * np.sin(2 * np.pi * (300 * t - 95 * t ** 2))) * env(t, 1., .15, .22), .7)
t = T(1.9); w = np.sin(np.pi * t / 1.9); out("drive", sum(np.sin(2 * np.pi * h * np.cumsum(95 + 70 * w) / SR) / h for h in (1, 2, 3, 4)) * (.6 + .4 * np.sin(2 * np.pi * 21 * t)) * env(t, 1.9, .15, .35), .6)
