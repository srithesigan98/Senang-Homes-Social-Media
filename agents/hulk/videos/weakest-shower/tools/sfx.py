#!/usr/bin/env python3
"""The water sounds, synthesised here: a drip, a splash, the climb up the pipe, a fire hose that is turned down, and three showers cut to the length of their shots. Writes assets/sfx/*.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR
band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def save(n, x, a=.004, z=.05): t = np.arange(len(x)) / SR; x = x / np.abs(x).max() * .8 * np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / z); sf.write(R / f"assets/sfx/{n}.ogg", x, SR)
def drops(d, n, lo=900, hi=2600):  # many tiny drips: what makes noise sound wet
    x = np.zeros(int(d * SR))
    for _ in range(int(n * d)): q = T(.03); f = rng.uniform(lo, hi); y = np.sin(2 * np.pi * (f * q + f * 6 * q * q)) * np.exp(-q * 130) * rng.uniform(.2, 1); p = rng.integers(0, len(x) - len(y)); x[p:p + len(y)] += y
    return x
q = T(.22); save("drip", np.sin(2 * np.pi * (720 * q + 2600 * q * q)) * np.exp(-q * 26) + .25 * np.sin(2 * np.pi * (1500 * q + 5000 * q * q)) * np.exp(-q * 50))
q = T(.7); save("splash", band(rng.standard_normal(len(q)), 500, 3600) * np.exp(-q * 7) + .6 * drops(.7, 90) * np.exp(-q * 3), z=.2)
q = T(1.75); f = 170 * 2 ** (q / 1.75 * 1.6); ph = 2 * np.pi * np.cumsum(f) / SR; save("climb", (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * (.6 + .4 * np.sin(2 * np.pi * 14 * q)) * (.4 + .6 * q / 1.75) + .5 * drops(1.75, 70, 500, 1500), a=.08, z=.12)
wet = lambda d, a, b, n: band(rng.standard_normal(int(d * SR)), a, b) * .5 + .35 * drops(d, n)
for n, d in (("shower-1", 2.25), ("shower-2", 1.95), ("shower-3", 2.95)): save(n, wet(d, 1500, 7000, 160), .12, .3)
d = 4.0; q = T(d); k = np.clip((q - 2.1) / 1.3, 0, 1); save("gush", (band(rng.standard_normal(len(q)), 180, 4200) * .7 + .3 * drops(d, 200)) * (1 - .8 * k), .02, .35)
