#!/usr/bin/env python3
"""The sounds only this reel needs, synthesised here: the line that cuts the wall, its short version, three knocks, a rumble and a pen. Writes assets/sfx/*.ogg."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; SR = 48000; rng = np.random.default_rng(11)
T = lambda d: np.arange(int(d * SR)) / SR
band = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def save(n, x, a=.004, z=.05): t = np.arange(len(x)) / SR; x = x / np.abs(x).max() * .8 * np.minimum(1, t / a) * np.minimum(1, (t[-1] - t) / z); sf.write(R / f"assets/sfx/{n}.ogg", x, SR)
def fizz(d, a, b): q = T(d); f = a * (b / a) ** (q / d); p = 2 * np.pi * np.cumsum(f) / SR; crackle = (rng.random(len(q)) < 90 / SR) * rng.uniform(-1, 1, len(q)); return .5 * (np.sin(p) + .5 * np.sin(2.01 * p)) * (.75 + .25 * np.sin(2 * np.pi * 31 * q)) + .5 * band(rng.standard_normal(len(q)), 3000, 9000) + 5 * band(crackle, 1500, 8000)
save("cut", fizz(1.35, 420, 760), .05, .1); save("zip", fizz(.4, 560, 1240), .02, .1)
x = np.zeros(int(.62 * SR))
for k in range(3): q = T(.12); p = int(k * .19 * SR); x[p:p + len(q)] += (np.sin(2 * np.pi * 190 * q) + .7 * np.sin(2 * np.pi * 415 * q)) * np.exp(-q * 45) + .5 * band(rng.standard_normal(len(q)), 700, 2600) * np.exp(-q * 90)
save("raps", x, .001)
q = T(1.3); save("rumble", band(rng.standard_normal(len(q)), 45, 260) * (.6 + .4 * np.sin(2 * np.pi * 9 * q)) * np.exp(-q * 2.2), .06, .3)
q = T(.95); stroke = np.abs(np.sin(2 * np.pi * 5.2 * q + 1.3 * np.sin(2 * np.pi * 1.7 * q))) ** 1.5; save("scribble", band(rng.standard_normal(len(q)), 2200, 6500) * stroke, .02, .1)
