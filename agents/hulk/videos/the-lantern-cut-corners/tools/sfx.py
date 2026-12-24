#!/usr/bin/env python3
"""Sound effects made from scratch, timed from the constants in stage.js: falling corner, eight and nine rising pops, breeze, stacking levels, folding walls, the lantern lighting, a passing train."""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(21)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0); T = lambda d: np.arange(int(d * SR)) / SR; noise = lambda d: r.standard_normal(int(d * SR))
def save(n, x, pk=.6):
    x = np.stack([x, x], 1) if x.ndim == 1 else x; x = x / np.abs(x).max() * pk; e = int(.02 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def at(b, p, x): i = int(p * SR); x = x[:len(b) - i]; b[i:i + len(x)] += x if x.ndim == b.ndim else x[:, None]
sweep = lambda d, f0, f1, c=1.: np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (T(d) / d) ** c) / SR)
ring = lambda d, fs, k: sum(a * np.sin(2 * np.pi * q * T(d) + r.uniform(0, 6)) * np.exp(-T(d) * k * (.7 + i * .25)) for i, (q, a) in enumerate(fs))
def blob(d, f0, f1, k): return sweep(d, f0, f1, .6) * np.exp(-T(d) * k) * np.minimum(1, T(d) / .002)
J = (R / 'assets/lib/stage.js').read_text(); num = lambda n: [float(x) for x in re.search(r'const %s = \[([\d., ]+)\]' % n, J).group(1).split(',')]
PIN, FOLD = num('PIN'), num('FOLD'); LAND = [16.98 + 2.0 * (i / 22) ** .85 for i in range(23)]; assert '16.98 + 2.0 * Math.pow(i / 22, 0.85)' in J
PENTA = [0, 2, 4, 7, 9]; note = lambda i, base=392.: base * 2 ** ((PENTA[i % 5] + 12 * (i // 5)) / 12)
def run(ts, base, k=30, amp=.55, body=1.):   # a pop per moment, going up a pentatonic scale, wandering a little left and right
    x = np.zeros((int((ts[-1] - ts[0] + .7) * SR), 2))
    for i, t in enumerate(ts): h = note(i, base); y = blob(.2, h * 1.35, h, k) + .35 * body * ring(.2, ((h * 2.01, 1), (h * 4.9, .2)), 34); y[:90] += r.standard_normal(90) * .25; p = .5 + .28 * np.sin(i * 1.9); at(x, t - ts[0], y[:, None] * [1 - p, p] * 2 * (.75 + .25 * i / len(ts)))
    return x
save('pins', run(PIN, 392), .55); save('nine', run([.075 * i for i in range(9)], 330, 40, body=.5), .42); save('homes', run([.1 * i for i in range(8)], 392, 26), .42)
# a corner of the tower topples: card creaks, air, a soft crunch far below
for v, (d, lo) in enumerate(((1.05, 95), (1.0, 82))):
    x = np.zeros(int(1.7 * SR)); t = T(d); u = t / d; at(x, 0, f(noise(d), [180, 1100], 'band') * u ** 2.2 * .5); y = np.zeros(int(d * SR))
    for p in np.sort(r.beta(1.2, 2.2, 16)) * d * .7: at(y, p, f(noise(.03), [900, 3800], 'band') * np.exp(-T(.03) * 170) * r.uniform(.2, .6))
    at(x, 0, y); at(x, d, f(noise(.5), 420) * np.exp(-T(.5) * 11) * 3.2 + np.sin(2 * np.pi * lo * T(.5) * (1 - .25 * T(.5))) * np.exp(-T(.5) * 12) * 1.1)
    save(f'fall{v + 1}', x, .5)
# the breeze: in on the left, across, out on the right
d = 2.7; t = T(d); u = t / d; fc = np.sin(np.pi * np.clip(u * 1.05, 0, 1)) ** 1.4; a = f(noise(d), [260, 900], 'band'); b = f(noise(d), [900, 2600], 'band'); x = (a * (1 - fc * .4) + b * fc * .9) * fc; pan = .15 + .7 * u; save('breeze', x[:, None] * np.stack([np.cos(pan * np.pi / 2), np.sin(pan * np.pi / 2)], 1), .42)
# twenty-three levels, each landing a little higher
x = np.zeros((int(2.7 * SR), 2))
for i, t in enumerate(LAND): h = 150 * 2 ** (i / 22 * 1.0); y = blob(.13, h * 1.5, h, 30) + f(noise(.13), [700, 2600], 'band') * np.exp(-T(.13) * 60) * .5 + .28 * ring(.13, ((note(i // 2, 392), 1),), 30); p = .5 + .2 * (-1) ** i; at(x, t - LAND[0], y[:, None] * [1 - p, p] * 2 * (.6 + .4 * i / 22))
save('levels', x, .55)
# four walls fold up: a card swish and a click, up a third each time
x = np.zeros(int((FOLD[-1] - FOLD[0] + .7) * SR))
for i, t in enumerate(FOLD): h = [523, 659, 784, 1046][i]; at(x, t - FOLD[0], f(noise(.16), [1200, 5200], 'band') * np.sin(np.pi * T(.16) / .16) ** 2 * .4); at(x, t - FOLD[0] + .16, ring(.3, ((h, 1), (h * 2.76, .3)), 18) * .8 + f(noise(.3), 3000) * np.exp(-T(.3) * 160) * .5)
save('fold', x, .5)
# the lantern: a pull switch, two flickers, then it blooms
x = np.zeros((int(3.2 * SR), 2)); c = lambda k: f(noise(.03), [1500, 6000], 'band') * np.exp(-T(.03) * 200) * k; at(x, 0, c(1.)); at(x, .09, c(.6)); at(x, .25, c(.8)); t = T(2.9); e = np.minimum(1, t / .14) * np.exp(-t * 1.35)
for h, k, p in ((196, .5, .5), (392, .5, .35), (493.9, .42, .65), (587.3, .42, .3), (784, .3, .7), (1174.7, .16, .45), (1568, .09, .6)): at(x, .2, (np.sin(2 * np.pi * h * t + 1.2 * np.sin(2 * np.pi * h * 2 * t) * np.exp(-t * 5)) * e * k)[:, None] * [1 - p, p])
save('light', x, .5)
# a light train: soft electric hum, wheels over joints
d = 2.9; t = T(d); u = t / d; q = np.sin(np.pi * u) ** .8; x = (f(noise(d), [160, 700], 'band') * .5 + np.sin(2 * np.pi * np.cumsum(210 + 60 * np.sin(np.pi * u)) / SR) * .05) * q
for i in range(9): at(x, .12 + i * .29, (f(noise(.05), [500, 2200], 'band') * np.exp(-T(.05) * 90)) * .5 * q[int((.12 + i * .29) * SR)]); at(x, .2 + i * .29, (f(noise(.05), [500, 2200], 'band') * np.exp(-T(.05) * 90)) * .35 * q[int((.2 + i * .29) * SR)])
pan = .2 + .6 * u; save('train', x[:, None] * np.stack([np.cos(pan * np.pi / 2), np.sin(pan * np.pi / 2)], 1), .4); print(sorted(p.name for p in O.glob('*.wav')))
