#!/usr/bin/env python3
"""Sound effects made from scratch: dives, swimming, the Olympic pool rising, pencil lines, floors stacking, layers sliding apart, the gym, wind, a crane, the start beep."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent.parent / 'assets/sfx'; O.mkdir(exist_ok=True); SR = 48000; r = np.random.default_rng(76)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0)
st = lambda x, p=.5: x[:, None] * [np.cos(p * np.pi / 2) * 1.414, np.sin(p * np.pi / 2) * 1.414]
T = lambda d: np.arange(int(d * SR)) / SR
def save(n, x, pk): x = x / np.abs(x).max() * pk; e = int(.012 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def ping(d, fr, dec, mix=((1, 1, 1), (2.76, .35, 1.8), (5.4, .15, 3)), a=.001):
    t = T(d); return sum(k * np.sin(2 * np.pi * fr * m * t) * np.exp(-t * dec * q) for m, k, q in mix) * np.minimum(1, t / a)
def room(x, s=.35, d=5.5, lp=4200):
    n = len(x); h = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * d)[:, None]; F = 2 * n; w = np.fft.irfft(np.fft.rfft(x, F, axis=0) * np.fft.rfft(h, F, axis=0), F, axis=0)[:n]; w = f(w, lp); return x + w / (np.abs(w).max() + 1e-9) * np.abs(x).max() * s
def pad(x, d): n = int(d * SR); y = np.zeros((n, 2)); y[:min(n, len(x))] = x[:n]; return y
def add(y, x, t): p = int(t * SR); x = x[:max(0, len(y) - p)]; y[p:p + len(x)] += x
def drip(fr, d=.09, up=1.8): t = T(d); return np.sin(2 * np.pi * np.cumsum(fr * (1 + (up - 1) * (t / d) ** 2)) / SR) * np.exp(-t * 34) * np.minimum(1, t / .002)
def water(d, env, lo=(350, 5200)): t = T(d); w = f(r.standard_normal((len(t), 2)), lo, 'band'); return w * env(t)[:, None]
# the dive: a slap, a bloom of spray, bubbles
y = water(1.5, lambda t: np.exp(-t * 5.2) * np.minimum(1, t / .004)); add(y, st(f(r.standard_normal(int(.05 * SR)), 900) * np.exp(-T(.05) * 60)) * 1.6, 0)
for i in range(26): add(y, st(drip(r.uniform(420, 1500)), r.uniform(.25, .75)) * r.uniform(.05, .22), .12 + r.uniform(0, 1) ** 1.4 * 1.1)
save('splash', room(y, .25), .8)
# front crawl, one splash per arm
y = np.zeros((int(2.0 * SR), 2)); k = 0; t = 0
while t < 1.75: add(y, water(.34, lambda q: np.sin(np.clip(q / .34, 0, 1) * np.pi) ** 1.6, (700, 4800)) * r.uniform(.7, 1) * (1 - .3 * (t > 1.2)), t); add(y, st(drip(r.uniform(600, 1100)), .3 + .4 * (k % 2)) * .3, t + .14); t += .374; k += 1
save('swim', y, .5)
def draw(d): t = T(d); w = f(r.standard_normal(len(t)), (1800, 6500), 'band') * (.55 + .45 * f(np.abs(r.standard_normal(len(t))), 14)) * np.sin(np.clip(t / d, 0, 1) * np.pi) ** .6; return st(w)
save('draw', draw(.85), .4); save('draw2', draw(1.4), .4)
k = ping(.5, 1180, 16); k[:int(.006 * SR)] += r.standard_normal(int(.006 * SR)) * .12; save('tick', st(k), .5)
def air(d, peak, lo=420, band=(500, 2200)):
    t = T(d); w = r.standard_normal((len(t), 2)); e = np.where(t < peak, np.sin(np.clip(t / peak, 0, 1) * np.pi / 2) ** 2, np.cos(np.clip((t - peak) / (d - peak), 0, 1) * np.pi / 2) ** 2)[:, None]; return f(w, lo) * e + f(w, band, 'band') * e ** 3 * .5
save('whoosh', air(1.5, .6), .5)
t = T(3.0); g = .6 + .4 * np.sin(2 * np.pi * .7 * t + 1); save('wind', f(r.standard_normal((len(t), 2)), (260, 900), 'band') * (np.sin(np.clip(t / 3, 0, 1) * np.pi) ** .8 * g)[:, None], .5)
d = 1.08; t = T(d); x = np.sin(2 * np.pi * np.cumsum(1200 * np.exp(-t * 1.25)) / SR) * np.minimum(1, t / .12) * np.minimum(1, (d - t) / .04); save('drop', room(st(x + f(r.standard_normal(len(t)), (900, 2600), 'band') * (t / d) ** 1.5 * .4), .35, 4), .5)      # the plumb line, 76 levels down
d = 1.35; t = T(d); x = np.sin(2 * np.pi * np.cumsum(700 * np.exp(-t * 1.5)) / SR) * np.minimum(1, t / .1) * np.clip((d - t) / .5, 0, 1); save('fall', room(st(x), .5, 3.5), .5)
x = ping(.3, 120, 20, ((1, 1, 1), (2.1, .5, 1.5), (4.3, .3, 3))); x[:int(.005 * SR)] += r.standard_normal(int(.005 * SR)) * .7; save('land', room(pad(st(x), .9), .3, 7), .75)
d = 1.35; t = T(d); y = f(r.standard_normal((len(t), 2)), (60, 420), 'band') * (np.sin(np.clip(t / d, 0, 1) * np.pi / 2) ** 1.5 * np.clip((d - t) / .12, 0, 1))[:, None] * 1.4 + st(np.sin(2 * np.pi * np.cumsum(70 + 150 * (t / d) ** 2) / SR) * np.sin(np.clip(t / d, 0, 1) * np.pi) * .35); save('rise', y, .6)
y = water(1.3, lambda t: np.sin(np.clip(t / .16, 0, 1) * np.pi / 2) * np.exp(-t * 3.4) * (1 + .4 * np.sin(2 * np.pi * 3.1 * t)), (180, 2600)); add(y, st(ping(.3, 105, 18)) * .9, 0); save('slosh', y, .7)
x = ping(.25, 190, 30, ((1, 1, 1), (1.9, .5, 1.4), (3.6, .3, 2.6))); x[:int(.006 * SR)] += r.standard_normal(int(.006 * SR)) * .7; y = pad(st(x) * 1.3, 1.1); add(y, water(.9, lambda t: np.exp(-t * 6) * np.minimum(1, t / .006)) * .5, .01); save('wall', y, .75)
def stack(d, n, rev=False):
    x = np.zeros((int((d + .5) * SR), 2)); U = np.linspace(0, 1, n)
    for i, u in enumerate(U):
        lo, hi = 0, 1
        for _ in range(30): m = (lo + hi) / 2; lo, hi = (m, hi) if m * m * (3 - 2 * m) < u else (lo, m)
        s = ping(.14, 260 * 2 ** ((n - i if rev else i) / (n * .52)), 48) * (.4 + .4 * u) * r.uniform(.85, 1.1); s[:200] += r.standard_normal(200) * .1; add(x, st(s, .5 + .28 * np.sin(i * 1.7)), lo * d)
    return f(x, 4200)
save('floors', stack(2.85, 75), .55); save('unbuild', stack(1.1, 40, True), .5)
x = ping(.3, 210, 24, ((1, 1, 1), (2.3, .6, 1.4), (5.2, .4, 2.6))); x[:int(.005 * SR)] += r.standard_normal(int(.005 * SR)) * .8; y = pad(st(x), .8); add(y, st(x) * .45, .055); save('click', room(y, .25, 8), .8)
t = T(3); b = sum(a * np.sin(2 * np.pi * q * t) for q, a in [(73.4, 1), (146.8, .35), (220, .12)]) * np.minimum(1, t / .015) * np.exp(-t * 1.9); save('bloom', st(b), .7)
d = .95; t = T(d); w = f(r.standard_normal(len(t)), (240, 900), 'band') * np.sin(np.clip(t / .72, 0, 1) * np.pi) ** .5; w[t > .72] = 0; w = w / np.abs(w).max() * .5; y = st(w); add(y, st(ping(.18, 260, 34)) * .8, .7); save('slide', room(y, .2), .6)
y = np.zeros((int(1.6 * SR), 2))
for i in range(30): add(y, st(drip(r.uniform(180, 620), r.uniform(.06, .13), 1.5), r.uniform(.25, .75)) * r.uniform(.3, 1), r.uniform(0, 1.4))
save('bubble', y, .45)                                          # the warm bath
y = np.zeros((int(1.7 * SR), 2))
for i in range(5): add(y, st(f(r.standard_normal(int(.1 * SR)), 700) * np.exp(-T(.1) * 46), .4 + .2 * (i % 2)), i * .32)
save('step', y, .5)                                             # the treadmill
y = np.zeros((int(.9 * SR), 2))
for q, a in ((0, 1), (.045, .7), (.12, .35)): add(y, st(ping(.6, 640 * r.uniform(.97, 1.03), 13, ((1, 1, 1), (1.58, .8, 1.2), (2.71, .5, 1.5), (4.1, .3, 2.2)))) * a, q)
save('clank', room(y, .2), .5)
d = 1.7; t = T(d); x = (np.sign(np.sin(2 * np.pi * np.cumsum(92 + 34 * np.clip(t / .5, 0, 1) - 40 * np.clip((t - 1.3) / .4, 0, 1)) / SR)) * .3 + f(r.standard_normal(len(t)), (300, 1400), 'band') * .25) * np.clip(t / .15, 0, 1) * np.clip((d - t) / .3, 0, 1); y = st(f(x, 1100), .62); add(y, st(ping(.5, 410, 11, ((1, 1, 1), (2.4, .6, 1.3), (3.9, .4, 2))), .62) * .35, .95); save('crane', y, .5)
d = .34; t = T(d); x = (np.sin(2 * np.pi * 988 * t) + .35 * np.sin(2 * np.pi * 1976 * t) + .15 * np.sin(2 * np.pi * 2964 * t)) * np.minimum(1, t / .004) * np.clip((d - t) / .05, 0, 1); save('beep', room(pad(st(x), .8), .18, 7), .5); print('ok')   # "Go."
