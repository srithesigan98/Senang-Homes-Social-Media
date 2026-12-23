#!/usr/bin/env python3
"""Small, quiet sound effects made from scratch: air (camera moves), tick (map plates), floors (towers rising), bloom (title)."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent.parent / 'assets/sfx'; SR = 48000; r = np.random.default_rng(5)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0)
def save(n, x, pk): x = x / np.abs(x).max() * pk; e = int(.01 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def air(d, peak):
    n = int(d * SR); t = np.arange(n) / SR; w = r.standard_normal((n, 2)); e = np.where(t < peak, np.sin(t / peak * np.pi / 2) ** 2, np.cos((t - peak) / (d - peak) * np.pi / 2) ** 2)[:, None]
    lo, hi = f(w, 420), f(w, [500, 2200], 'band'); return lo * e + hi * e ** 3 * .5
save('air-long', air(2.2, .9), .5); save('air-short', air(1.0, .4), .5)
def ping(d, fr, dec):
    t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * q * t) * np.exp(-t * k) for q, a, k in [(fr, 1, dec), (fr * 2.76, .35, dec * 1.8), (fr * 5.4, .15, dec * 3)]) * np.minimum(1, t / .001)
k = ping(.5, 1180, 16); k[:int(.006 * SR)] += r.standard_normal(int(.006 * SR)) * .12; save('tick', np.stack([k, k], 1), .5)
n = int(2.6 * SR); x = np.zeros((n, 2)); T = np.linspace(0, 1, 42)
for i, u in enumerate(T):   # one soft wooden tap per floor, following the ease of the build
    lo, hi = 0, 1
    for _ in range(30): m = (lo + hi) / 2; lo, hi = (m, hi) if m * m * (3 - 2 * m) < u else (lo, m)
    p = int(lo * 2.35 * SR); s = ping(.12, 420 * 2 ** (i / 30), 60) * (.35 + .4 * u) * r.uniform(.8, 1.1); q = .5 + .3 * np.sin(i * 1.7); x[p:p + len(s)] += s[:, None] * [np.cos(q * np.pi / 2), np.sin(q * np.pi / 2)]
save('floors', f(x, 3800), .5)
t = np.arange(int(3 * SR)) / SR; b = sum(a * np.sin(2 * np.pi * q * t) for q, a in [(73.4, 1), (146.8, .35), (220, .12)]) * np.minimum(1, t / .015) * np.exp(-t * 1.9); save('bloom', np.stack([b, b], 1), .7)
