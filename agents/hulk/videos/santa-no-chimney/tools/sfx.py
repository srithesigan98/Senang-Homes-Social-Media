#!/usr/bin/env python3
"""The sounds only this reel needs, synthesised here: sleigh bells, a car alarm, a door and a run of chimes. Writes assets/sfx/*.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(25)
T = lambda d: np.arange(int(d * SR)) / SR
band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def save(n, x, a=.003, z=.05): t = np.arange(len(x)) / SR; x = x / np.abs(x).max() * .8 * np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / z); sf.write(R / f"assets/sfx/{n}.ogg", x, SR)
def add(x, t, y): p = int(t * SR); x[p:p + len(y)] += y[:len(x) - p]
x = np.zeros(int(1.5 * SR))
for i in range(6):   # sleigh bells: a handful of small bells on every shake
    for f in rng.uniform(4200, 8200, 9): q = T(.22); add(x, i * .2 + rng.uniform(0, .02), np.sin(2 * np.pi * f * q + f) * np.exp(-q * rng.uniform(18, 34)) * (1 if i % 2 == 0 else .55))
save("sleigh", x, .001, .2)
q = T(.62); e = ((q % .24) < .14).astype(float); save("beep", band(np.sign(np.sin(2 * np.pi * 620 * q)) + np.sign(np.sin(2 * np.pi * 780 * q)), 400, 2600) * e, .004, .05)
q = T(.5); save("door", band(rng.standard_normal(len(q)), 90, 700) * np.exp(-q * 14) + .5 * np.sin(2 * np.pi * (120 - 60 * q) * q) * np.exp(-q * 12) + .5 * band(rng.standard_normal(len(q)), 1500, 4000) * np.exp(-q * 70), .001)
x = np.zeros(int(1.9 * SR))
for i, n in enumerate((0, 4, 7, 12, 16, 19, 24)):   # one note for every ring of windows that lights up
    f = 523.25 * 2 ** (n / 12); q = T(1.1); add(x, i * .085, sum(a * np.sin(2 * np.pi * f * h * q) * np.exp(-q * k) for h, a, k in ((1, 1, 4), (2.76, .3, 9), (5.4, .12, 16))))
save("chime", x, .001, .3)
