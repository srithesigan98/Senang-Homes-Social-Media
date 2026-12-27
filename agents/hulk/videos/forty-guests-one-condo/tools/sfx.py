#!/usr/bin/env python3
"""Sound effects made from scratch: a crowd at a door, eighty shoes, a lift, a mattress, a bathtub, walls that move, ping-pong, four pots of rendang.
Times that belong to the picture are read from `Q` in assets/lib/stage.js. Usage: sfx.py"""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(41)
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
x = np.zeros(int(.3 * SR)); at(x, 0, wood(1.15) * .9); at(x, .11, wood(1.2)); save('knock', x, .5)
def voice(d, fr, vow, br=.03): t = T(d); ph = np.cumsum(fr(t / d)) / SR; g = ((ph % 1) ** 2.2 - .3); return sum(f(g, [a * .86, a * 1.16], 'band') * k for a, k in vow) + f(noise(d), [1800, 5200], 'band') * br
d = .52; t = T(d); u = t / d; a = voice(d, lambda u: 560 + 300 * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 1.2 - 120 * u, ((700, .5), (1500, 1.), (2700, .6))); b = voice(d, lambda u: 560 + 300 * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 1.2 - 120 * u, ((820, 1.), (1200, .9), (2400, .3))); save('meow', (a * (1 - u) + b * u) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .16), .34)
# forty people say hello at once
def crowd(d, n, spread=.12):
    x = np.zeros((int((d + .4) * SR), 2))
    for i in range(n):
        q = r.uniform(120, 215) if i % 2 else r.uniform(210, 350); l = d * r.uniform(.7, 1); t = T(l); h = r.uniform(.04, .12); k = r.uniform(.9, 1.12)
        y = voice(l, lambda u: q * (1 + h * np.sin(np.pi * np.minimum(1, u * 1.3)) - .08 * u), ((560 * k, 1.), (1750 * k, .7), (2600 * k, .3)), .02) * np.minimum(1, t / .05) * np.minimum(1, (l - t) / .18); at(x, r.uniform(0, spread), y[:, None] * pans(r.uniform(.1, .9)) * r.uniform(.5, 1))
    return x
save('crowd', crowd(1.0, 26), .4); save('cheer', crowd(1.5, 34, .25), .42)
# eighty shoes: leather, rubber, the odd wet slipper
x = np.zeros((int(2.5 * SR), 2))
for i in range(40):
    p = i * .05 + r.uniform(0, .015); q = r.uniform(.8, 1.4); y = f(noise(.09), [250 * q, 2400 * q], 'band') * np.exp(-T(.09) * 60) + blob(.09, 190 * q, 90 * q, 48) * .9
    at(x, p, y[:, None] * pans(r.uniform(.15, .85)) * r.uniform(.5, 1)); at(x, p + r.uniform(.03, .05), y[:, None] * pans(r.uniform(.2, .8)) * .55)
save('shoes', x, .5)
# the lift: doors that slide, a floor that hums; and a shoe finding its shelf
d = .42; t = T(d); u = t / d; y = sweep(noise(d), lambda k: 180 + 160 * k, lambda k: 1100 + 500 * k) * np.sin(np.pi * u ** .8) * .6 + .3 * np.sin(2 * np.pi * np.cumsum(120 + 40 * np.sin(np.pi * u)) / SR) * np.sin(np.pi * u); x = np.zeros(int(.55 * SR)); at(x, 0, y); at(x, .36, blob(.14, 130, 70, 28) * .8); save('liftdoor', x, .45)
x = np.zeros(int(.5 * SR)); [at(x, p, f(np.sign(np.sin(2 * np.pi * 820 * T(.12))), 3000) * np.minimum(1, (.12 - T(.12)) / .01)) for p in (0, .19)]; save('beep', x, .2)
save('potthud', np.concatenate([ring(.7, ((92, 1.3), (188, .7), (402, .45), (911, .2), (1630, .12)), 9) + f(noise(.7), 700) * np.exp(-T(.7) * 30), np.zeros(int(.1 * SR))]), .6)
# a mattress lands
x = np.zeros(int(.7 * SR)); at(x, 0, blob(.4, 120, 46, 9) * 1.2 + f(noise(.4), 900) * np.exp(-T(.4) * 18) * .8); t = T(.5); at(x, .06, np.sin(2 * np.pi * (170 * t + 2.4 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 6))) * np.exp(-t * 8) * .35); save('mattress', x, .55)
# the bathtub
x = np.zeros((int(1.9 * SR), 2)); at(x, 0, (sweep(noise(.8), lambda k: 500 + 500 * k, lambda k: 6500 - 3500 * k) * np.exp(-T(.8) * 5) * np.minimum(1, T(.8) / .01))[:, None] * pans(.5)); at(x, .1, (f(noise(1.7), [2400, 9000], 'band') * .1 * np.minimum(1, (1.7 - T(1.7)) / .4))[:, None] * pans(.6))
for p in np.sort(r.uniform(.12, 1.7, 40)): q = r.uniform(420, 1300); at(x, p, blob(.07, q, q * 1.9, 45)[:, None] * pans(r.uniform(.1, .9)) * r.uniform(.05, .28))
save('bath', x, .5)
# two hands, four walls
d = 1.25; t = T(d); u = t / d; ph = np.cumsum(38 + 30 * u + 9 * np.sin(2 * np.pi * 7 * u)) / SR; y = sweep(noise(d), lambda k: 70 + 300 * k, lambda k: 380 + 2600 * k ** 1.5) * np.sin(np.pi * u ** .6) * 1.1 + f(((ph * 2) % 1) * 2 - 1, [90, 900], 'band') * np.sin(np.pi * u) * .7; x = np.zeros(int(1.6 * SR)); at(x, 0, y); at(x, .98, blob(.45, 110, 40, 8) * 1.4 + f(noise(.45), 1500) * np.exp(-T(.45) * 20)); save('walls', x, .62)
# forty tables land; forty games start
x = np.zeros((int(.95 * SR), 2)); [at(x, .02 + (i % 13) * .02 + r.uniform(0, .02), (wood(r.uniform(.7, 1.1), .2) + ring(.2, ((r.uniform(500, 800), .3),), 30))[:, None] * pans(r.uniform(.1, .9)) * r.uniform(.4, 1)) for i in range(40)]; save('tables', x, .5)
x = np.zeros((int(2.5 * SR), 2)); pok = lambda q: ring(.06, ((1050 * q, 1), (1720 * q, .4), (2900 * q, .2)), 75)
for i in range(14):
    p = r.uniform(0, .3); q = r.uniform(.85, 1.25); g = r.uniform(.25, 1); k = r.uniform(.2, .8)
    while p < 2.3: at(x, p, pok(q)[:, None] * pans(k) * g); at(x, p + .11, pok(q * .84)[:, None] * pans(1 - k) * g * .7); p += r.uniform(.4, .55)
save('pingpong', x, .4)
# four pots: fire, smoke, soup, and one that worked
d = .5; t = T(d); y = f(noise(d), [300, 2400], 'band') * np.exp(-t * 5) * np.minimum(1, t / .02); [at(y, p, f(noise(.02), 2500, 'high') * np.exp(-T(.02) * 200) * 1.4) for p in r.uniform(.02, .42, 14)]; save('fire', y, .45)
save('smoke', sweep(noise(d), lambda k: 900 + 900 * k, lambda k: 4200 + 2600 * k) * np.exp(-t * 6) * np.minimum(1, t / .03), .34)
x = np.zeros(int(.5 * SR)); [at(x, p, blob(.12, q, q * 2.1, 22)) for p, q in ((0, 190), (.1, 260), (.17, 170), (.27, 320), (.34, 230))]; save('soup', x, .5)
x = np.zeros(int(.9 * SR)); [at(x, i * .06, ring(.6, ((q, 1), (q * 2.01, .4), (q * 3.02, .15)), 7)) for i, q in enumerate((1174.7, 1480, 1760, 2349.3))]; save('sparkle', x, .3)
# the front door, all the way open
d = .5; t = T(d); u = t / d; x = np.zeros(int(.9 * SR)); at(x, 0, latch(.8)); at(x, .03, (sweep(noise(d), lambda k: 200, lambda k: 1300) * .5 + f(((np.cumsum(170 + 130 * u) / SR) % 1) - .5, [500, 1800], 'band') * .22) * np.sin(np.pi * u)); at(x, .42, blob(.3, 150, 60, 13) + wood(.7, .3)); save('door', x, .55)
print(sorted(p.name for p in O.glob('*.wav')))
