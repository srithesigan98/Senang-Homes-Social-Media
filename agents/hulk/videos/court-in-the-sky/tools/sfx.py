#!/usr/bin/env python3
"""Sound effects made from scratch: the rally, the long fall, the landing, pencil lines, floors stacking, the click, the tray, ice."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent.parent / 'assets/sfx'; O.mkdir(exist_ok=True); SR = 48000; r = np.random.default_rng(5)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0)
st = lambda x, p=.5: x[:, None] * [np.cos(p * np.pi / 2) * 1.414, np.sin(p * np.pi / 2) * 1.414]
def save(n, x, pk): x = x / np.abs(x).max() * pk; e = int(.01 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def ping(d, fr, dec, mix=((1, 1, 1), (2.76, .35, 1.8), (5.4, .15, 3)), a=.001):
    t = np.arange(int(d * SR)) / SR; return sum(k * np.sin(2 * np.pi * fr * m * t) * np.exp(-t * dec * q) for m, k, q in mix) * np.minimum(1, t / a)
def room(x, s=.35, d=5.5, lp=4200):   # a small, soft room behind a dry sound
    n = len(x); from_ = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * d)[:, None]; F = 2 * n; w = np.fft.irfft(np.fft.rfft(x, F, axis=0) * np.fft.rfft(from_, F, axis=0), F, axis=0)[:n]; w = f(w, lp); return x + w / (np.abs(w).max() + 1e-9) * np.abs(x).max() * s
def padn(x, d): n = int(d * SR); y = np.zeros((n, 2)); y[:min(n, len(x))] = x[:n]; return y
# a plastic ball on a hard paddle: short, hollow, two pitches for the two players
for n, fr, p in (('pop', 1150, .42), ('pop2', 980, .58)):
    x = ping(.12, fr, 70, ((1, 1, 1), (1.51, .6, 1.3), (2.4, .25, 1.8))); x[:int(.004 * SR)] += r.standard_normal(int(.004 * SR)) * .5; save(n, room(padn(st(x, p), .6), .22), .6)
x = ping(.1, 520, 60, ((1, 1, 1), (1.8, .4, 1.6))); x[:int(.003 * SR)] += r.standard_normal(int(.003 * SR)) * .25; save('bounce', room(padn(st(f(x, 3000)), .5), .2), .5)
def air(d, peak, lo=420, band=(500, 2200)):
    n = int(d * SR); t = np.arange(n) / SR; w = r.standard_normal((n, 2)); e = np.where(t < peak, np.sin(t / peak * np.pi / 2) ** 2, np.cos((t - peak) / (d - peak) * np.pi / 2) ** 2)[:, None]; return f(w, lo) * e + f(w, band, 'band') * e ** 3 * .5
save('air-long', air(2.2, .9), .5); save('swish', air(.35, .12, 900, (1200, 5000)), .5)
d = 2.26; t = np.arange(int(d * SR)) / SR; fr = 1500 * np.exp(-t * .62) + 26 * np.sin(2 * np.pi * 6.2 * t) * np.minimum(1, t); x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, t / .25) * np.minimum(1, (d - t) / .05) * .5; w = f(r.standard_normal(len(t)), (900, 2600), 'band') * (t / d) ** 1.5 * .5
save('fall', room(st(x + w), .4, 3.5), .5)                        # the cartoon drop, 52 storeys long
x = ping(.25, 150, 26, ((1, 1, 1), (2.1, .5, 1.5), (4.3, .3, 3))); x[:int(.004 * SR)] += r.standard_normal(int(.004 * SR)) * .6; save('land', room(padn(st(x), .9), .3, 7), .7)
k = ping(.5, 1180, 16); k[:int(.006 * SR)] += r.standard_normal(int(.006 * SR)) * .12; save('tick', st(k), .5)
def draw(d):
    t = np.arange(int(d * SR)) / SR; w = f(r.standard_normal(len(t)), (1800, 6500), 'band') * (.55 + .45 * f(np.abs(r.standard_normal(len(t))), 14)) * np.sin(np.clip(t / d, 0, 1) * np.pi) ** .6; return st(w)
save('draw', draw(.95), .4); save('draw2', draw(1.55), .4)        # a pencil along a ruler
def stack(d, n, rev=False):
    x = np.zeros((int((d + .5) * SR), 2)); T = np.linspace(0, 1, n)
    for i, u in enumerate(T):
        lo, hi = 0, 1
        for _ in range(30): m = (lo + hi) / 2; lo, hi = (m, hi) if m * m * (3 - 2 * m) < u else (lo, m)
        s = ping(.14, 330 * 2 ** ((n - i if rev else i) / (n * .62)), 48) * (.4 + .4 * u) * r.uniform(.85, 1.1); s[:200] += r.standard_normal(200) * .1; p = int(lo * d * SR); q = .5 + .28 * np.sin(i * 1.7); x[p:p + len(s)] += st(s, q)
    return f(x, 4200)
save('floors', stack(3.5, 53), .55); save('unbuild', stack(1.35, 40, True), .5)
x = ping(.3, 210, 24, ((1, 1, 1), (2.3, .6, 1.4), (5.2, .4, 2.6))); x[:int(.005 * SR)] += r.standard_normal(int(.005 * SR)) * .8; y = padn(st(x), .8); q = int(.055 * SR); y[q:q + len(x)] += st(x) * .45; save('click', room(y, .25, 8), .8)
t = np.arange(int(3 * SR)) / SR; b = sum(a * np.sin(2 * np.pi * q * t) for q, a in [(65.4, 1), (130.8, .35), (196, .12)]) * np.minimum(1, t / .015) * np.exp(-t * 1.9); save('bloom', st(b), .7)
d = .8; t = np.arange(int(d * SR)) / SR; w = f(r.standard_normal(len(t)), (240, 900), 'band') * np.sin(np.clip(t / .62, 0, 1) * np.pi) ** .5; w[t > .62] = 0; z = ping(.18, 260, 34); p = int(.6 * SR); w = w / np.abs(w).max() * .5; w[p:p + len(z)] += z[:len(w) - p] * .8; save('drawer', room(st(w), .2), .6)
x = np.zeros((int(.9 * SR), 2))
for i in range(7): s = ping(.22, r.uniform(2300, 4600), 26, ((1, 1, 1), (1.47, .5, 1.3), (2.31, .3, 1.7))) * r.uniform(.4, 1); p = int((.02 + i * .055 + r.uniform(0, .03)) * SR); x[p:p + len(s)] += st(s, r.uniform(.25, .75))
save('ice', room(x, .3), .45); print('ok')
