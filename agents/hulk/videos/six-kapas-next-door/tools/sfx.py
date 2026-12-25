#!/usr/bin/env python3
"""Sound effects made from scratch: a hammer drill, a very bad karaoke voice, a sofa dragged over tiles, marbles, crumpled paper, floor boards flipping, storeys landing, birds.
Times that belong to the picture (marbles, scrapes, boards) are read from `Q` in assets/lib/stage.js. Usage: sfx.py"""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(6)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0); T = lambda d: np.arange(int(d * SR)) / SR; noise = lambda d: r.standard_normal(int(d * SR))
def save(n, x, pk=.6):
    x = np.stack([x, x], 1) if x.ndim == 1 else x; x = x / np.abs(x).max() * pk; e = int(.02 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def at(b, p, x): i = int(p * SR); x = x[:max(0, len(b) - i)]; b[i:i + len(x)] += x if x.ndim == b.ndim else x[:, None]
ring = lambda d, fs, k: sum(a * np.sin(2 * np.pi * q * T(d) + r.uniform(0, 6)) * np.exp(-T(d) * k * (.7 + i * .25)) for i, (q, a) in enumerate(fs))
def blob(d, f0, f1, k): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** .6) / SR) * np.exp(-t * k) * np.minimum(1, t / .002)
Q = (R / 'assets/lib/stage.js').read_text(); num = lambda k: float(re.search(rf'\b{k}: ([\d.]+)', Q).group(1)); arr = lambda k: [float(x) for x in re.search(rf'\b{k}: \[([\d., ]+)\]', Q).group(1).split(',')]
# a hammer drill in the wall: blows at 31 a second over a motor whine. When the room is lifted, it runs away upwards
def drill(d, pitch): t = T(d); ph = np.cumsum(pitch) / SR; h = np.exp(-(ph % 1) * 9); return f(h * r.standard_normal(len(t)), [300, 3600], 'band') * 1.1 + .28 * f(np.sign(np.sin(2 * np.pi * ph * 11)), [500, 2400], 'band') + .5 * np.sin(2 * np.pi * ph * 2) * h
g = num('grab'); d = g + .95; t = T(d); u = np.clip((t - g) / .9, 0, 1); x = drill(d, 31 * (1 + .55 * u + .05 * np.sin(2 * np.pi * 1.7 * t))) * (1 - u) ** 1.4; save('drill', x * (.75 + .25 * np.sin(2 * np.pi * .9 * t) ** 2), .5)
d = 1.75; t = T(d); x = drill(d, 31 * np.clip(.35 + t / .5, 0, 1) * (1 + .05 * np.sin(2 * np.pi * 1.7 * t))); x = x * np.minimum(1, t / .5); x = np.stack([x, x], 1); sf.write(O / 'drillup.wav', x / np.abs(x).max() * .5, SR, subtype='PCM_16')   # runs into the first frame
# karaoke, a little flat, with far too much echo: a buzzing voice through an "ah" that wobbles
def ah(d, p, slide=0):
    t = T(d); fr = p * (1 + .022 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .2)) * (1 - slide * np.exp(-t * 9)); s = ((np.cumsum(fr) / SR) % 1) * 2 - 1; y = f(s, [620, 900], 'band', 1) * 1.2 + f(s, [1050, 1350], 'band', 1) * .8 + f(s, [2500, 3100], 'band', 1) * .3; return y * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .07)
fl = num('flick'); x = np.zeros(int((fl + .7) * SR)); B = 38.1 / 72; tune = [(0, 2, 392), (2, 1, 440), (3, 2, 494), (5, 1, 440), (6, 2.6, 587)]
for a, n, p in tune: at(x, a * B, ah(n * B * .96, p * .965, .12))
at(x, fl - .06, ah(.62, 640, .3) * np.linspace(1, .1, len(T(.62))))
for k, v in ((.23, .4), (.46, .2)): y = np.zeros_like(x); y[int(k * SR):] = x[:-int(k * SR)]; x = x + y * v
save('karaoke', f(x, [350, 4200], 'band'), .5)
# a sofa over tiles: stick and slip, wood groaning, once per push
for i, (d, lo) in enumerate(((.42, 1.), (.4, 1.14), (.4, .9))):
    t = T(d); u = t / d; ph = np.cumsum((95 + 70 * np.sin(np.pi * u) + 16 * np.sin(2 * np.pi * 7 * u)) * lo) / SR; y = np.diff((ph % 1) ** 5, prepend=0); y = f(y, [380, 1000], 'band') + .8 * f(y, [1700, 2900], 'band') + f(r.standard_normal(len(t)), [200, 900], 'band') * .012; z = np.zeros(int((d + .14) * SR)); at(z, 0, y * np.sin(np.pi * u) ** .5); at(z, d - .02, ring(.14, ((92, 1), (170, .5)), 26) * np.abs(z).max() * 1.2); save(f'scrape{i + 1}', z, .55)
# marbles on the floor upstairs, the sound every condo knows. Same bounce sums as the picture
m = arr('marbles'); x = np.zeros((int(3.6 * SR), 2)); fall = np.sqrt(2 * (7.6 - 1.35) / 30)
for i, a in enumerate(m):
    p, h, v, pan = a - m[0] + fall, 9.4, 1., .5 + .3 * np.sin(i * 2.3)
    for n in range(9): at(x, p, (ring(.13, ((1750 + 90 * i, 1), (3320 + 130 * i, .5), (640, .5)), 62) + f(noise(.13), 5000) * np.exp(-T(.13) * 420) * .5)[:, None] * [1 - pan, pan] * v); p += 2 * h / 30; h *= .55 if n < 3 else .7; v *= .66
save('marbles', x, .5)
# a whole flat, crushed into a ball of paper
x = np.zeros(int(.62 * SR))
for p in np.concatenate([r.beta(1.6, 2.6, 90) * .5, [0, .05, .11]]): d = r.uniform(.006, .034); at(x, p, f(noise(.06), [900, 7000], 'band') * np.exp(-T(.06) / d) * r.uniform(.2, 1) ** 1.6)
save('crumple', x + np.concatenate([f(noise(.6), [500, 3500], 'band') * np.sin(np.pi * T(.6) / .6) ** 2 * .09, np.zeros(len(x) - int(.6 * SR))]), .55)
# 105 floor boards turning over, from her bed outwards
x = np.zeros((int(1.5 * SR), 2))
for i in range(12):
    for j in range(10):
        X, Z = -7.2 + 1.2 * (i + .5), -6.3 + 1.28 * (j + .5)
        if X < -1 and Z < -2.7: continue
        p = np.hypot(X, Z - 3.6) * .062 + .2 + r.uniform(0, .02); pan = .5 + X / 18; q = r.uniform(.8, 1.25); at(x, p, (f(noise(.05), [700 * q, 3800 * q], 'band') * np.exp(-T(.05) * 120) * .5 + ring(.05, ((330 * q, 1), (610 * q, .5)), 70) * .7)[:, None] * [1 - pan, pan] * r.uniform(.5, 1))
save('boards', x, .5)
# storeys landing on each other, and the last one
for n, q in (('land', 1.), ('landbig', .74)): d = .5 if n == 'land' else .9; save(n, ring(d, ((74 * q, 1), (121 * q, .5), (205 * q, .25)), 11) + f(noise(d), 1500) * np.exp(-T(d) * 38) * .8 + f(noise(d), [1500, 6000], 'band') * np.exp(-T(d) * 60) * .25, .7)
# nineteen numbers, counted up
a0 = num('count'); x = np.zeros((int(1.2 * SR), 2)); P = [0, 2, 4, 7, 9]
for i in range(19): h = 392 * 2 ** ((P[i % 5] + 12 * (i // 5) * .75) / 12); pan = .3 if i < 10 else .7; at(x, i / 18 * .78, blob(.1, h * 1.4, h * .97, 40)[:, None] * [1 - pan, pan])
save('count', x, .5)
# what it sounds like with nobody there: air, a bulbul, one page
def chirp(d, a, b, w=0): t = T(d); return np.sin(2 * np.pi * np.cumsum(a + (b - a) * (t / d) + w * np.sin(2 * np.pi * 28 * t)) / SR) * np.sin(np.pi * t / d) ** 1.4
x = np.zeros((int(2.3 * SR), 2)); at(x, 0, f(noise(2.3), [250, 1100], 'band') * np.sin(np.pi * T(2.3) / 2.3) * .012)
for p, d, a, b, w, pan, v in ((.12, .09, 2600, 3500, 0, .75, .5), (.24, .12, 3300, 2500, 60, .75, .6), (.4, .16, 2700, 3700, 120, .75, .55), (1.0, .08, 3500, 3100, 0, .2, .22), (1.12, .08, 3500, 3100, 0, .2, .22), (1.24, .12, 3300, 2700, 0, .2, .2), (1.62, .1, 2600, 3500, 0, .75, .3), (1.74, .14, 3300, 2500, 60, .75, .34)): at(x, p, chirp(d, a, b, w)[:, None] * [1 - pan, pan] * v)
save('birds', x, .4)
print(sorted(p.name for p in O.glob('*.wav')))
