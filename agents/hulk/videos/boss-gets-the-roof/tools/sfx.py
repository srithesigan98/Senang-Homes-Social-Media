#!/usr/bin/env python3
"""Sound effects made from scratch: tiny claws, a tiny bark, a kitchen scale, ropes, a park that lands, 57 storeys, grass, a hoop, a tunnel, five jumps, a lift, a splash, a building site, a beard, a cat.
The sign on chains, boing, stamp, ding and the paper sounds were made the same way for earlier films. Usage: sfx.py"""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(57)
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
def voice(d, fr, vow, br=.03): t = T(d); ph = np.cumsum(fr(t / d)) / SR; g = ((ph % 1) ** 2.2 - .3); return sum(f(g, [a * .86, a * 1.16], 'band') * k for a, k in vow) + f(noise(d), [1800, 5200], 'band') * br
def squeak(q=1., d=.085): t = T(d); u = t / d; ph = np.cumsum(q * (980 + 620 * np.sin(np.pi * u) ** 1.4)) / SR; return (np.sin(2 * np.pi * ph) + .4 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * u) ** .8
def pat(q=1.): return blob(.09, 210 * q, 110 * q, 40) + f(noise(.09), 1300) * np.exp(-T(.09) * 70) * .5
def J(*xs):   # sounds of different lengths, together
    y = np.zeros(max(map(len, xs))); [y.__iadd__(np.pad(x, (0, len(y) - len(x)))) for x in xs]; return y
glide = lambda d, a, b, p=1.: np.sin(2 * np.pi * np.cumsum(a + (b - a) * (T(d) / d) ** p) / SR)
# tiny claws on a pavement: four quick ticks, twice a second and a half
def claws(d, step=1 / 12):
    x = np.zeros((int((d + .2) * SR), 2)); [at(x, p, ((ring(.03, ((3100 * q, 1), (4700 * q, .5)), 150) + f(noise(.03), 2500, 'high') * np.exp(-T(.03) * 200) * .5) * (.9 if i % 2 else .6))[:, None] * pans(.42 + .16 * (i % 2))) for i, p in enumerate(np.arange(0, d, step)) for q in (r.uniform(.92, 1.1),)]; return x
save('claws', claws(1.9), .3); save('claws2', claws(.62), .3)
# a very small dog says something
def yip(q=1., d=.15): t = T(d); return voice(d, lambda u: q * (820 + 520 * np.sin(np.pi * np.minimum(1, u * 1.3)) - 260 * u), ((1150, 1.), (2100, .8), (3600, .4)), .08) * np.exp(-t * 9) * np.minimum(1, t / .005)
x = np.zeros(int(.5 * SR)); at(x, 0, yip()); at(x, .17, yip(1.12)); save('yip', x, .34); save('yip1', np.concatenate([yip(1.05, .17), np.zeros(4000)]), .3)
d = .7; t = T(d); save('whine', voice(d, lambda u: 980 + 160 * np.sin(np.pi * u) - 330 * u ** 2, ((1000, 1.), (2050, .7)), .02) * np.sin(np.pi * t / d) ** .6 * (1 + .2 * np.sin(2 * np.pi * 7 * t)), .2)
# the kitchen scale: a tin pan, a spring, a needle that cannot decide
d = 1.0; t = T(d); y = np.zeros(int(d * SR)); at(y, 0, J(ring(.5, ((640, 1), (1490, .6), (2630, .35), (3900, .2)), 13) * .8, wood(.8, .2))); at(y, .03, np.sin(2 * np.pi * (170 + 40 * np.sin(2 * np.pi * 11 * T(.7))) * T(.7)) * np.exp(-T(.7) * 6) * .5); [at(y, .1 + i * .062, latch(1.9) * .28 * (.86 ** i)) for i in range(10)]; save('scale', y, .45)
# the hand that lowers a park: ropes creak, then it lands
d = 1.5; t = T(d); y = np.zeros(int(d * SR)); [at(y, p, voice(.2, lambda u, q=q: q * (1 + .3 * u), ((q * 3.1, 1.), (q * 5.7, .6)), .05) * np.sin(np.pi * T(.2) / .2) * .5) for p, q in ((.05, 150), (.42, 175), (.8, 160), (1.15, 190))]; save('ropes', y + sweep(noise(d), lambda k: 90, lambda k: 500 - 200 * k) * np.sin(np.pi * t / d) * .5, .28)
x = np.zeros((int(1.1 * SR), 2)); at(x, 0, (ring(.9, ((55, 1.6), (110, .8), (163, .3)), 7) + f(noise(.9), 900) * np.exp(-T(.9) * 14) * 1.1)); [at(x, p, (f(noise(.08), [700, 4200], 'band') * np.exp(-T(.08) * 60) * .5)[:, None] * pans(q)) for p, q in ((.05, .2), (.09, .8), (.14, .4), (.2, .65), (.27, .3))]; save('land', x, .7)
d = .5; t = T(d); save('unbow', sweep(noise(d), lambda k: 700 + 2600 * k, lambda k: 2600 + 6500 * k) * np.sin(np.pi * t / d) ** .7 + .25 * glide(d, 500, 1500) * np.sin(np.pi * t / d), .32)
# 57 storeys: a counter that climbs a scale and a half
d = num('top') - .2 - 11.1; x = np.zeros((int((d + .4) * SR), 2)); P = [0, 2, 4, 7, 9]
for i in range(19): h = 329.6 * 2 ** ((P[i % 5] + 12 * (i // 5) * .5) / 12); at(x, .2 + i / 18 * (d - .2), J(blob(.1, h * 1.4, h * .97, 38), latch(1.5) * .3)[:, None] * pans(.5 + .3 * np.sin(i * 1.3)) * (.6 + .4 * i / 18))
save('storeys', x, .45)
d = .75; t = T(d); save('swoop', sweep(noise(d), lambda k: 1400 - 1100 * k, lambda k: 5200 - 3400 * k) * np.sin(np.pi * t / d) ** .8 + .18 * glide(d, 1200, 260) * np.sin(np.pi * t / d), .4)
# grass: thirty blades, all at once; a hoop; a tunnel
x = np.zeros((int(.7 * SR), 2)); [at(x, p, (blob(.05, h, h * 1.6, 70) + f(noise(.05), 3000, 'high') * np.exp(-T(.05) * 110) * .7)[:, None] * pans(q) * .7) for p, h, q in zip(np.sort(r.uniform(0, .5, 34)), r.uniform(500, 1500, 34), r.uniform(.15, .85, 34))]; save('grass', x, .34)
d = .55; t = T(d); save('hoop', ring(d, ((523, 1), (1318, .5), (2093, .25)), 8) * .6 + sweep(noise(d), lambda k: 500 + 1500 * np.sin(np.pi * k), lambda k: 1800 + 3800 * np.sin(np.pi * k)) * np.sin(np.pi * t / d), .36)
d = .5; t = T(d); y = f(noise(d), [150, 700], 'band') * np.sin(np.pi * np.minimum(1, t / .3)) ** .6 * (t < .3); save('tunnel', y * .8 + np.concatenate([np.zeros(int(.2 * SR)), blob(.3, 240, 620, 13)])[:len(t)] * .9, .4)
# jump, jump, jump, jump, jump: a small spring under a small dog
x = np.zeros((int((num('jump') * 5 + .3) * SR), 2)); [at(x, i * num('jump'), (blob(.24, 260 + 26 * i, 620 + 40 * i, 11) * .8)[:, None] * pans(.55)) or at(x, i * num('jump') + num('jump') * .62, (pat(1.7) * .6)[:, None] * pans(.55)) or at(x, i * num('jump') + num('jump') * .3, (ring(.03, ((2900, 1), (4300, .5)), 140) * .35)[:, None] * pans(.6)) for i in range(5)]; save('jumps', x, .34)
x = np.zeros(int(.8 * SR)); [at(x, i * .16, J(pat(1. if i % 2 else 1.12), wood(1.3, .07) * .4)) for i in range(5)]; save('steps', x, .32)
x = np.zeros(int(1.5 * SR)); at(x, 0, J(latch(.9), wood(2., .07) * .5)); [at(x, .08 + i * .16, ring(1.0, ((q, 1), (q * 2.01, .35), (q * 3.9, .1)), 5) * .7) for i, q in enumerate((1046.5, 784.))]; save('liftding', x, .36)
d = .55; t = T(d); save('doors', sweep(noise(d), lambda k: 160 + 160 * k, lambda k: 900 + 700 * k) * np.sin(np.pi * t / d) ** .5 + np.concatenate([np.zeros(int(.46 * SR)), wood(.7, .09)])[:len(t)] * .5, .34)
# down 57 floors, and into the water
d = .5; t = T(d); save('drop', glide(d, 1500, 300, .7) * np.sin(np.pi * t / d) ** .5 * .5 + sweep(noise(d), lambda k: 300, lambda k: 3000 - 1200 * k) * (t / d) ** 1.5, .34)
def splash(d=.5, q=1.): t = T(d); return f(noise(d), [500 * q, 6500], 'band') * np.exp(-t * 9) * np.minimum(1, t / .01) + sum(blob(d, h, h * 1.9, 24) * .2 for h in (420 * q, 610 * q))
x = np.zeros((int(1.9 * SR), 2)); [at(x, p, splash(.5, q)[:, None] * pans(.4 + .1 * i) * g) for i, (p, q, g) in enumerate(((0, .8, 1.), (.5, 1.1, .55), (1.0, .95, .6), (1.45, 1.1, .4)))]; save('swim', x, .4)
# a building site, a calendar, a beard
x = np.zeros((int(2.2 * SR), 2)); [at(x, p, J(ring(.22, ((1180, 1), (2690, .6), (4100, .3)), 22) * .6, wood(1.4, .08))[:, None] * pans(q) * g) for p, q, g in ((0, .3, .8), (.27, .3, .8), (.54, .3, 1.), (1.05, .72, .6), (1.3, .72, .6), (1.75, .3, .8))]; save('site', x, .3)
d = num('ever') - num('beard') + .1; t = T(d); u = t / d; save('beard', (np.sin(2 * np.pi * np.cumsum(240 + 620 * u ** 1.4) / SR) * (.6 + .4 * np.sin(2 * np.pi * 13 * t)) * .5 + voice(d, lambda k: 90 + 60 * k, ((420, 1.), (980, .5)), .03) * .4) * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .06), .22)
x = np.zeros(int(1.1 * SR)); at(x, 0, J(ring(1.0, ((98, 1.2), (196, .7), (294, .3), (392, .15)), 4), wood(.6, .3))); save('ever', x, .5)
# a lens, two papers on a desk
d = .6; save('lens', ring(d, ((1568, 1), (2349, .5), (3136, .25)), 7) * np.minimum(1, T(d) / .03) + sweep(noise(d), lambda k: 2500 + 3000 * k, lambda k: 6000 + 6000 * k) * np.sin(np.pi * T(d) / d) * .25, .24)
x = np.zeros(int(.35 * SR)); at(x, 0, f(noise(.2), [300, 3800], 'band') * np.exp(-T(.2) * 40) + wood(.9, .2) * .9); save('slap', x, .5)
# the cat
d = .62; t = T(d); u = t / d; save('mrrp', voice(d, lambda k: 430 + 420 * np.sin(np.pi * k ** .8) - 60 * k, ((900, 1.), (1600, .9), (2900, .5)), .04) * np.sin(np.pi * u) ** .6 * (1 + .5 * np.sin(2 * np.pi * 26 * t) * (u < .35)), .3)
d = .45; t = T(d); save('leap', blob(d, 300, 900, 7) * .6 + sweep(noise(d), lambda k: 500 + 900 * k, lambda k: 2000 + 3000 * k) * np.sin(np.pi * t / d) * .7, .3)
print(sorted(p.name for p in O.glob('*.wav')))
