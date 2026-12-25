#!/usr/bin/env python3
"""The sounds only this reel needs, synthesised here: unrolling paper, a gavel, a coin, a card reader that says no, a splash, a knock, a breaking chain, a lorry and running feet. Writes assets/sfx/*.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(11)
T = lambda d: np.arange(int(d * SR)) / SR
band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def save(n, x, a=.004, z=.05): t = np.arange(len(x)) / SR; x = x / np.abs(x).max() * .8 * np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / z); sf.write(R / f"assets/sfx/{n}.ogg", x, SR)
def ping(d, f, k): q = T(d); return sum(a * np.sin(2 * np.pi * f * h * q) * np.exp(-q * k * (1 + .4 * n)) for n, (h, a) in enumerate(((1, 1), (2.76, .5), (4.1, .3), (5.4, .2))))
q = T(.42); save("unroll", band(rng.standard_normal(len(q)), 1200, 7000) * (np.abs(np.sin(2 * np.pi * 24 * q)) ** 3 + .25) * np.exp(-q * 3), .01, .08)
q = T(.32); save("gavel", ping(.32, 310, 26) + .8 * band(rng.standard_normal(len(q)), 700, 3200) * np.exp(-q * 90), .001)
save("coin", ping(.4, 1720, 14), .001)
q = T(.42); e = (q < .15) + (q > .2); save("buzz", band(np.sign(np.sin(2 * np.pi * 155 * q)) + .6 * np.sign(np.sin(2 * np.pi * 233 * q)), 180, 2200) * e, .004, .05)
q = T(.95); save("splash", band(rng.standard_normal(len(q)), 500, 7000) * (np.exp(-q * 7) + .35 * np.exp(-(q - .3) ** 2 / .012)), .004, .3)
q = T(.16); save("knock", (np.sin(2 * np.pi * 165 * q) + .5 * np.sin(2 * np.pi * 390 * q)) * np.exp(-q * 34) + .4 * band(rng.standard_normal(len(q)), 500, 2500) * np.exp(-q * 110), .001)
x = np.zeros(int(1.1 * SR))
for i in range(26): p = int((i / 26) ** 1.6 * .8 * SR); y = ping(.22, rng.uniform(1900, 4200), 30) * rng.uniform(.25, 1) * (1 - i / 34); x[p:p + len(y)] += y[:len(x) - p]
save("chain", x, .001, .2)
q = T(1.3); f = 62 + 26 * np.exp(-q * 1.5); save("engine", band(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + .5 * rng.standard_normal(len(q)), 90, 900), .1, .5)
x = np.zeros(int(.62 * SR))
for i in range(8): p = int(i * .07 * SR); q = T(.05); y = (np.sin(2 * np.pi * (210 + 40 * (i % 2)) * q) + .5 * rng.standard_normal(len(q))) * np.exp(-q * 90); x[p:p + len(y)] += y
save("steps", band(x, 120, 2600), .001)
