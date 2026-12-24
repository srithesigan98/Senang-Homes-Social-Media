#!/usr/bin/env python3
"""Sound effects made from scratch: splash, thump (the net), whistle, wind, floors (67 quick ticks), boing (ball on a swim cap)."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent.parent / 'assets/sfx'; SR = 48000; r = np.random.default_rng(5)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0)
def save(n, x, pk=.6):
    x = np.stack([x, x], 1) if x.ndim == 1 else x; x = x / np.abs(x).max() * pk; e = int(.02 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
T = lambda d: np.arange(int(d * SR)) / SR
t = T(1.1); w = r.standard_normal((len(t), 2)); s = f(w, [350, 5200], 'band') * (np.exp(-t * 7) * np.minimum(1, t / .012))[:, None] + f(w, 260) * 2.5 * (np.exp(-t * 11) * np.minimum(1, t / .01))[:, None]
for _ in range(26):  # drops falling back
    p = .16 + r.beta(1.4, 3) * .8; q = T(.05); fr = r.uniform(700, 2200); x = np.sin(2 * np.pi * (fr * q + fr * 5 * q ** 2)) * np.exp(-q * 70) * r.uniform(.05, .2); i = int(p * SR); x = x[:len(s) - i]; pan = r.uniform(.2, .8); s[i:i + len(x)] += x[:, None] * [1 - pan, pan]
save('splash', s)
t = T(.6); save('thump', np.sin(2 * np.pi * (62 * t + 3 * (1 - np.exp(-t * 30)))) * np.exp(-t * 11) + f(r.standard_normal(len(t)), [1500, 6000], 'band') * np.exp(-((t - .09) / .06) ** 2) * .5, .7)
t = T(.42); am = .6 + .4 * np.sign(np.sin(2 * np.pi * 31 * t)); save('whistle', f((np.sin(2 * np.pi * 2350 * t) + .7 * np.sin(2 * np.pi * 2490 * t)) * f(am, 160) * np.minimum(1, t / .015) * np.minimum(1, (.42 - t) / .06) + r.standard_normal(len(t)) * .06, 6000), .4)
t = T(3.0); w = f(r.standard_normal((len(t), 2)), [180, 900], 'band'); save('wind', w * (np.sin(np.pi * t / 3) ** 1.3 * (1 + .35 * np.sin(2 * np.pi * .9 * t)))[:, None], .5)
n = int(1.25 * SR); x = np.zeros(n)
for k in range(1, 68, 2):  # follows the counter on screen
    u = 1 - (1 - (k - 1) / 66) ** (1 / 3); q = T(.05); y = (np.sin(2 * np.pi * 900 * 2 ** (k / 48) * q) + .3 * np.sin(2 * np.pi * 2700 * q)) * np.exp(-q * 110); p = int(min(u, .999) * SR); x[p:p + len(y)] += y * (.4 + k / 110)
save('floors', x, .5)
t = T(.3); save('boing', np.sin(2 * np.pi * (180 * t + 14 * (1 - np.exp(-t * 14)))) * np.exp(-t * 13) + f(r.standard_normal(len(t)), 1500) * np.exp(-t * 90) * .6, .6)
