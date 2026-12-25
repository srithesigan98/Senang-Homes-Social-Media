#!/usr/bin/env python3
"""The sounds only this reel needs, synthesised here: a coin, a shower of coins, cold wind, unrolling paper, bubbles and a car horn. Writes assets/sfx/*.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(11)
T = lambda d: np.arange(int(d * SR)) / SR
band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def save(n, x, a=.004, z=.05): t = np.arange(len(x)) / SR; x = x / np.abs(x).max() * .8 * np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / z); sf.write(R / f"assets/sfx/{n}.ogg", x, SR)
def ping(d, f, k): q = T(d); return sum(a * np.sin(2 * np.pi * f * h * q) * np.exp(-q * k * (1 + .4 * n)) for n, (h, a) in enumerate(((1, 1), (2.76, .5), (4.1, .3), (5.4, .2))))
save("coin", ping(.4, 1720, 14), .001)
x = np.zeros(int(1.3 * SR))
for i in range(34): p = int((i / 34) ** .8 * .95 * SR); y = ping(.3, rng.uniform(1300, 2700), 20) * rng.uniform(.3, 1); x[p:p + len(y)] += y[:len(x) - p]
save("shower", x, .002, .2)
q = T(2.6); lfo = .55 + .45 * np.sin(2 * np.pi * .9 * q - 1); save("wind", band(rng.standard_normal(len(q)), 350, 1100) * lfo + .35 * band(rng.standard_normal(len(q)), 1800, 5200) * lfo ** 2, .3, .8)
q = T(.42); save("unroll", band(rng.standard_normal(len(q)), 1200, 7000) * (np.abs(np.sin(2 * np.pi * 24 * q)) ** 3 + .25) * np.exp(-q * 3), .01, .08)
x = np.zeros(int(1.4 * SR))
for i in range(16): d = rng.uniform(.05, .11); q = T(d); f = rng.uniform(380, 900); p = int(rng.uniform(0, 1.2) * SR); y = np.sin(2 * np.pi * (f * q + f * 4 * q * q)) * np.sin(np.pi * q / d) * rng.uniform(.3, 1); x[p:p + len(y)] += y
save("bubbles", x)
q = T(.34); e = (q < .13) + (q > .19); save("toot", band((np.sign(np.sin(2 * np.pi * 392 * q)) + np.sign(np.sin(2 * np.pi * 494 * q))) * e, 300, 2400), .006, .05)
