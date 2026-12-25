#!/usr/bin/env python3
"""Sound effects made from scratch: 110 doors, knocks, a cat, a winch, crickets, a crane, a counter, a pool, a train, a hammer, a key.
Times that belong to the picture are read from `Q` in assets/lib/stage.js. Usage: sfx.py"""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(111)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0); T = lambda d: np.arange(int(d * SR)) / SR; noise = lambda d: r.standard_normal(int(d * SR))
def save(n, x, pk=.6):
    x = np.stack([x, x], 1) if x.ndim == 1 else x; x = x / np.abs(x).max() * pk; e = int(.02 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def at(b, p, x): i = int(p * SR); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x if x.ndim == b.ndim else x[:, None]
ring = lambda d, fs, k: sum(a * np.sin(2 * np.pi * q * T(d) + r.uniform(0, 6)) * np.exp(-T(d) * k * (.7 + i * .25)) for i, (q, a) in enumerate(fs))
def blob(d, f0, f1, k): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** .6) / SR) * np.exp(-t * k) * np.minimum(1, t / .002)
def sweep(x, lo, hi, n=48):   # band-passed noise whose band follows two curves (0..1 of the length -> Hz)
    L = len(x) // n + 1; z = np.concatenate([np.zeros(L), x, np.zeros(3 * L)]); y = np.zeros(len(z)); w = np.hanning(2 * L)
    for i in range(n + 1): k = i / n; y[i * L:(i + 2) * L] += f(z[i * L:(i + 2) * L], [max(40, lo(k)), min(20000, hi(k))], 'band', 1) * w
    return y[L:L + len(x)]
S = (R / 'assets/lib/stage.js').read_text(); num = lambda k: float(re.search(rf'\b{k}: ([\d.]+)', S).group(1))
clank = lambda q=1., d=.5: ring(d, ((310 * q, 1), (742 * q, .6), (1210 * q, .45), (1985 * q, .3), (3020 * q, .15)), 11) + f(noise(d), 1200) * np.exp(-T(d) * 40) * .9
arr = lambda k: [float(x) for x in re.search(rf"\b{k}: \[([\d., ]+)\]", S).group(1).split(",")]
wood = lambda q=1., d=.16: ring(d, ((165 * q, 1), (388 * q, .55), (705 * q, .3)), 34) + f(noise(d), [500, 2600], 'band') * np.exp(-T(d) * 90) * .7
latch = lambda q=1.: ring(.09, ((1450 * q, .6), (2380 * q, .4)), 60) + f(noise(.09), 1800, 'high') * np.exp(-T(.09) * 95) * .7
pans = lambda p: np.array([1 - p, p])
# 110 doors, all at once; and a corridor of them
x = np.zeros((int(1.5 * SR), 2))
for p in np.sort(np.clip(r.beta(1.5, 1.7, 90) * 1.05, 0, 1.2)): x_ = np.zeros(int(.2 * SR)); at(x_, 0, latch(r.uniform(.8, 1.4)) * .7); at(x_, .03, wood(r.uniform(.9, 1.7)) * .8); at(x, p, x_[:, None] * pans(r.uniform(.1, .9)) * r.uniform(.3, 1))
save('doors110', x, .5)
x = np.zeros((int(.85 * SR), 2))
for i in range(10): x_ = np.zeros(int(.22 * SR)); at(x_, 0, latch(1 + .05 * i)); at(x_, .04, wood(1.05 + .05 * i)); at(x, (.04 + i * .052), x_[:, None] * pans(.75 - .05 * i))
save('doorrun', x, .5)
x = np.zeros(int(.3 * SR)); at(x, 0, wood(1.15) * .9); at(x, .11, wood(1.2)); save('knock', x, .5)
x = np.zeros(int(.5 * SR)); at(x, 0, latch(1.1)); d = .3; t = T(d); at(x, .03, sweep(noise(d), lambda k: 300 + 300 * k, lambda k: 1200 + 900 * k) * np.sin(np.pi * t / d) * .5); save('open', x, .4)
def voice(d, fr, vow, br=.03): t = T(d); ph = np.cumsum(fr(t / d)) / SR; g = ((ph % 1) ** 2.2 - .3); return sum(f(g, [a * .86, a * 1.16], 'band') * k for a, k in vow) + f(noise(d), [1800, 5200], 'band') * br
d = .52; t = T(d); u = t / d; a = voice(d, lambda u: 560 + 300 * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 1.2 - 120 * u, ((700, .5), (1500, 1.), (2700, .6))); b = voice(d, lambda u: 560 + 300 * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 1.2 - 120 * u, ((820, 1.), (1200, .9), (2400, .3))); save('meow', (a * (1 - u) + b * u) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .16), .34)
x = np.zeros(int(.8 * SR)); [at(x, p, (blob(.16, 150, 92, 26) + ring(.16, ((620, .25), (1130, .12)), 30)) * g) for p, g in ((0, 1), (.3, .7), (.52, .45))]; save('ball', x, .5)
# up a thousand homes: a winch, a clock that runs away, crickets
d = num('top') - num('climb') + .1; t = T(d); u = t / d; ph = np.cumsum(46 + 50 * np.sin(np.pi * u) ** .8) / SR; y = f(((ph * 2) % 1) * 2 - 1, [90, 700], 'band') * .8 + f(noise(d), [300, 1600], 'band') * .16; tk = np.zeros(len(t)); [at(tk, p, latch(1.3) * .4) for p in np.arange(.04, d - .1, .085)]; save('winch', (y + tk) * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .15), .38)
x = np.zeros((int(2.5 * SR), 2))
for c, (q, p0) in enumerate(((4350, .1), (4820, .42))):
    for i in range(5):
        for j in range(3): at(x, p0 + i * .48 + j * .045, (np.sin(2 * np.pi * q * T(.036)) * np.sin(np.pi * T(.036) / .036))[:, None] * pans(.2 + .6 * c) * (.6 + .2 * j))
save('crickets', x, .5)
d = .8; t = T(d); u = t / d; save('snore', f(((np.cumsum(62 + 16 * np.sin(np.pi * u)) / SR) % 1) ** 3 - .25, [90, 900], 'band') * np.sin(np.pi * u) ** 1.2 + f(noise(d), [500, 1600], 'band') * np.sin(np.pi * u) ** 2 * .1, .3)
x = np.zeros(int(.6 * SR)); at(x, 0, ring(.5, ((98, 1.2), (176, .6), (333, .3)), 14) + f(noise(.5), 900) * np.exp(-T(.5) * 26)); [at(x, p, f(noise(.03), 2200, 'high') * np.exp(-T(.03) * 120) * .35) for p in (.06, .11, .15, .22, .3)]; save('box', x, .6)
# the hand takes the block away
d = 1.0; t = T(d); u = t / d; save('crane', sweep(noise(d), lambda k: 90 + 700 * k ** 1.6, lambda k: 420 + 3600 * k ** 1.6) * np.sin(np.pi * u ** .75) * 1.2 + .5 * np.sin(2 * np.pi * np.cumsum(58 + 150 * u ** 2) / SR) * np.sin(np.pi * u), .6)
# 111, counted out
d = 110 * .0148 + .12; x = np.zeros((int((d + .5) * SR), 2)); P = [0, 2, 4, 7, 9]
for i in range(38): h = 349.2 * 2 ** ((P[i % 5] + 12 * (i // 5) * .4) / 12); at(x, i / 37 * (d - .12), (blob(.09, h * 1.4, h * .97, 42) + wood(2.0, .09) * .35)[:, None] * pans(.5 + .3 * np.sin(i * 1.9)) * (.6 + .4 * i / 37))
save('count', x, .5)
# splash, and some paddling
x = np.zeros((int(2.2 * SR), 2)); at(x, 0, (sweep(noise(.8), lambda k: 500 + 500 * k, lambda k: 6500 - 3500 * k) * np.exp(-T(.8) * 5) * np.minimum(1, T(.8) / .01))[:, None] * pans(.5))
for p in np.sort(r.uniform(.12, 2.0, 40)): q = r.uniform(420, 1300); at(x, p, blob(.07, q, q * 1.9, 45)[:, None] * pans(r.uniform(.1, .9)) * r.uniform(.05, .28))
for p in (.7, 1.15, 1.6): at(x, p, (sweep(noise(.4), lambda k: 700, lambda k: 4200 - 1500 * k) * np.exp(-T(.4) * 9) * np.minimum(1, T(.4) / .03))[:, None] * pans(r.uniform(.2, .8)) * .28)
save('pool', x, .5)
# the train: it comes, it goes, over the joints
d = 2.5; t = T(d); u = t / d; e = np.exp(-((u - .55) / .24) ** 2); y = sweep(noise(d), lambda k: 260, lambda k: 1300 + 1900 * np.exp(-((k - .55) / .2) ** 2)) * e + .28 * np.sin(2 * np.pi * np.cumsum(420 - 90 / (1 + np.exp(-(u - .55) * 24)) * 1.4) / SR) * e; j = np.zeros(len(t)); [at(j, p + o, ring(.1, ((190, 1), (420, .5)), 38) * .5) for p in np.arange(.25, 2.2, .24) for o in (0, .07)]; p = np.clip(.15 + .8 * u, 0, 1); save('train', ((y + j * e))[:, None] * np.stack([1 - p, p], 1), .5)
x = np.zeros(int(.7 * SR)); at(x, 0, wood(.6, .4) * 1.3 + ring(.4, ((74, 1.2),), 12)); t = T(.6); at(x, .05, np.sin(2 * np.pi * (150 * t + 3 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 6))) * np.exp(-t * 7) * .5); save('stake', x, .6)
# the last door: a hammer, three times; keys; the lock
for i, q in enumerate((1, 1.06, .97)): save(f'hammer{i + 1}', wood(1.3 * q, .22) + ring(.22, ((1880 * q, .5), (3120 * q, .3)), 26) * .8, .5)
x = np.zeros(int(.55 * SR)); [at(x, p, ring(.3, ((3300 * q, 1), (5150 * q, .6), (7400 * q, .3)), 20) * g) for p, q, g in ((0, 1, 1), (.07, 1.12, .7), (.15, .93, .8), (.24, 1.2, .4))]; save('keys', x, .28)
x = np.zeros(int(.5 * SR)); [at(x, p, latch(.8) * .5) for p in (0, .05, .1)]; at(x, .24, latch(.6) + wood(.8, .09) * 1.4); save('lock', x, .5)
print(sorted(p.name for p in O.glob('*.wav')))
