#!/usr/bin/env python3
"""The sounds only this reel needs, synthesised here: a spring, a gavel, rain, suitcase wheels, a machine arm, paddles bouncing off an umbrella, unrolling paper. Writes assets/sfx/*.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(11)
T = lambda d: np.arange(int(d * SR)) / SR
band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def save(n, x, a=.004, z=.05): t = np.arange(len(x)) / SR; x = x / np.abs(x).max() * .8 * np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / z); sf.write(R / f"assets/sfx/{n}.ogg", x, SR)
def ping(d, f, k): q = T(d); return sum(a * np.sin(2 * np.pi * f * h * q) * np.exp(-q * k * (1 + .4 * n)) for n, (h, a) in enumerate(((1, 1), (2.76, .5), (4.1, .3), (5.4, .2))))
q = T(.42); save("unroll", band(rng.standard_normal(len(q)), 1200, 7000) * (np.abs(np.sin(2 * np.pi * 24 * q)) ** 3 + .25) * np.exp(-q * 3), .01, .08)
q = T(.7); save("boing", np.sin(2 * np.pi * (170 * q + 60 * q * q) + 5 * np.sin(2 * np.pi * 17 * q)) * np.exp(-q * 5) + .3 * np.sin(2 * np.pi * 520 * q) * np.exp(-q * 18), .003, .1)
q = T(.32); save("gavel", ping(.32, 310, 26) + .8 * band(rng.standard_normal(len(q)), 700, 3200) * np.exp(-q * 90), .001)
q = T(4.2); save("rain", band(rng.standard_normal(len(q)), 1500, 9000) * (.8 + .2 * np.sin(2 * np.pi * .7 * q)), .5, .7)
q = T(1.5); save("wheels", band(rng.standard_normal(len(q)), 250, 1500) * (.35 + np.abs(np.sin(2 * np.pi * 9 * q)) ** 6), .15, .3)
q = T(.5); save("servo", band(np.sign(np.sin(2 * np.pi * (210 * q + 170 * q * q))), 250, 2600), .02, .08)
q = T(.16); save("thup", np.sin(2 * np.pi * (240 * q + 9 * (1 - np.exp(-q * 40)))) * np.exp(-q * 26), .002)
