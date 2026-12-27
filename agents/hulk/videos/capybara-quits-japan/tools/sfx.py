#!/usr/bin/env python3
"""Sound effects made from scratch: a hot spring, a capybara who snorts, a letter, eleven heads, a city that pops up, a drawer in a tower, ice, a sauna, salt, soup, a tape measure, five years of calendar, a bucket.
The sign on chains, boing, stamp, ding and the paper sounds were made the same way for earlier films. Usage: sfx.py"""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(38)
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
wood = lambda q=1., d=.16: ring(d, ((165 * q, 1), (388 * q, .55), (705 * q, .3)), 34) + f(noise(d), [500, 2600], 'band') * np.exp(-T(d) * 90) * .7
latch = lambda q=1.: ring(.09, ((1450 * q, .6), (2380 * q, .4)), 60) + f(noise(.09), 1800, 'high') * np.exp(-T(.09) * 95) * .7
pans = lambda p: np.array([1 - p, p])
def voice(d, fr, vow, br=.03): t = T(d); ph = np.cumsum(fr(t / d)) / SR; g = ((ph % 1) ** 2.2 - .3); return sum(f(g, [a * .86, a * 1.16], 'band') * k for a, k in vow) + f(noise(d), [1800, 5200], 'band') * br
def pat(q=1.): return blob(.09, 210 * q, 110 * q, 40) + f(noise(.09), 1300) * np.exp(-T(.09) * 70) * .5
def J(*xs):   # sounds of different lengths, together
    y = np.zeros(max(map(len, xs))); [y.__iadd__(np.pad(x, (0, len(y) - len(x)))) for x in xs]; return y
glide = lambda d, a, b, p=1.: np.sin(2 * np.pi * np.cumsum(a + (b - a) * (T(d) / d) ** p) / SR)
def drop(q=1., d=.12): return blob(d, 380 * q, 900 * q, 34)   # one bubble
def bubbles(d, n, lo=.6, hi=2.2, seed=1):
    g = np.random.default_rng(seed); x = np.zeros((int((d + .2) * SR), 2)); [at(x, p, (drop(g.uniform(lo, hi), g.uniform(.05, .13)) * g.uniform(.2, 1))[:, None] * pans(g.uniform(.25, .75))) for p in np.sort(g.uniform(0, d, n))]; return x
def wash(d, a=.02, k=5., lo=350, hi=5200): t = T(d); return sweep(noise(d), lambda u: lo * (1 - .4 * u), lambda u: hi * (1 - .6 * u)) * np.minimum(1, t / a) * np.exp(-t * k)
# the hot spring: slow bubbles and a little steam
d = 2.8; t = T(d + .2); x = bubbles(d, 46, .5, 1.5, 3) + (f(noise(d + .2), [2600, 9000], 'band') * .05)[:, None]; x *= (np.minimum(1, t / .3) * np.clip((d + .2 - t) / .6, 0, 1))[:, None]; save('spring', x, .3)
# he leaves: a big splash and the drops after it. And he comes back up
x = bubbles(1.3, 40, .8, 2.6, 5) * .6; x[:int(1.1 * SR)] += wash(1.1)[:, None] * 1.6; x[:int(.3 * SR)] += blob(.3, 160, 70, 12)[:, None]; save('splash', x, .5)
x = bubbles(.7, 22, .8, 2.2, 6) * .6; x[:int(.6 * SR)] += wash(.6, .01, 8)[:, None] * 1.3; x[:int(.2 * SR)] += blob(.2, 220, 100, 18)[:, None]; save('plunk', x, .46)
# a snort: how a capybara says "fine"
d = .26; t = T(d); save('snort', (voice(d, lambda u: 118 - 34 * u, ((320, 1.), (760, .6), (1500, .25)), .16) + f(noise(d), [260, 1500], 'band') * .5) * np.sin(np.pi * t / d) ** .7, .34)
# "eep!": how he says "not fine"
d = .34; t = T(d); save('eep', voice(d, lambda u: 640 + 900 * np.sin(np.pi * np.minimum(1, u * 1.1)) ** 1.5, ((1300, 1.), (2600, .8), (3900, .3)), .06) * np.minimum(1, t / .008) * np.clip((d - t) / .12, 0, 1), .34)
# eleven heads out of the water, each a little higher
x = np.zeros((int(.95 * SR), 2)); [at(x, i * .05, J(blob(.12, 200 * 1.07 ** i, 470 * 1.07 ** i, 30), f(noise(.05), 2000) * np.exp(-T(.05) * 90) * .4)[:, None] * pans(.3 + .4 * ((i * .618) % 1))) for i in range(11)]; save('heads', x, .4)
# four feet on a pavement
def feet(d, step=1 / 9):
    x = np.zeros((int((d + .2) * SR), 2)); [at(x, p, (pat(q) * (.9 if i % 2 else .6))[:, None] * pans(.42 + .16 * (i % 2))) for i, p in enumerate(np.arange(0, d, step)) for q in (r.uniform(.85, 1.1),)]; return x
save('feet', feet(2.3), .3); save('feet2', feet(1.15), .26)
# a city that stands up out of the page
x = np.zeros((int(1.5 * SR), 2)); [at(x, i * .1, J(f(noise(.16), [300, 2600], 'band') * np.sin(np.pi * T(.16) / .16) * .5, np.concatenate([np.zeros(int(.1 * SR)), blob(.22, 130 - 5 * i, 56, 18)]))[:, None] * pans(.3 + .4 * ((i * .618) % 1))) for i in range(9)]; save('city', x, .5)
# a drawer in a tower
d = .8; t = T(d); x = np.zeros(int(d * SR)); at(x, 0, wood(.7, .2)); at(x, .03, sweep(noise(.36), lambda u: 260 + 500 * u, lambda u: 1500 + 1900 * u) * np.sin(np.pi * T(.36) / .36) * 1.2); at(x, .38, J(blob(.3, 120, 52, 12), wood(.9, .2) * .7)); save('drawer', x, .5)
# the thermometer: up for hot, down for cold, and on to ninety
def merc(d, a, b): t = T(d); return (glide(d, a, b, .6) + .3 * glide(d, 2 * a, 2 * b, .6)) * np.minimum(1, t / .01) * np.clip((d - t) / .1, 0, 1)
save('warm', merc(.7, 300, 640), .2); save('cold', merc(.55, 900, 190), .24); save('hot', merc(.7, 260, 1250), .22)
# ice: cubes that knock, then a crack
ice = lambda q=1.: ring(.2, ((2300 * q, 1), (3900 * q, .6), (6100 * q, .35)), 26)
x = np.zeros((int(.9 * SR), 2)); [at(x, p, (ice(q) * v)[:, None] * pans(s)) for p, q, v, s in ((0, 1, .8, .4), (.07, 1.2, .5, .6), (.16, .85, .7, .35), (.29, 1.1, .4, .65), (.44, .95, .3, .5))]; save('cubes', x, .3)
x = np.zeros(int(.6 * SR)); at(x, 0, f(noise(.09), 2200, 'high') * np.exp(-T(.09) * 60)); [at(x, .02 + i * .028, ice(1.5 - .07 * i) * .6 * .88 ** i) for i in range(9)]; at(x, 0, blob(.25, 180, 80, 16) * .8); save('freeze', x, .42)
x = np.zeros((int(1.2 * SR), 2)); [at(x, i / 17, (latch(.62 + .06 * (i % 2)) * (.8 - .03 * i))[:, None] * pans(.45 + .1 * (i % 2))) for i in range(18)]; save('teeth', x, .2)
x = np.zeros((int(.75 * SR), 2)); [at(x, i * .15, J(ice(.8 * 1.12 ** i), blob(.12, 260 * 1.12 ** i, 130, 28) * .9)[:, None] * pans(.32 + .12 * i)) for i in range(4)]; save('four', x, .44)
# the sauna: water on hot stones
d = 1.3; t = T(d); save('sizzle', (f(noise(d), [3200, 12000], 'band') * (1 + .5 * f(noise(d), 24) * 12) * np.minimum(1, t / .03) * np.exp(-t * 2.4)) + J(np.zeros(int(d * SR)), wash(.3, .01, 12) * .6), .3)
# salt: a shaker with a good wrist, and grains that land
d = .95; x = np.zeros((int(d * SR), 2)); [at(x, i * .12, (f(noise(.085), 4200, 'high') * np.sin(np.pi * T(.085) / .085) * (.9 if i % 2 else .6))[:, None] * pans(.6)) for i in range(7)]; g = np.random.default_rng(4); [at(x, p, (ring(.02, ((g.uniform(5000, 9000), 1),), 260) * g.uniform(.1, .4))[:, None] * pans(g.uniform(.3, .7))) for p in g.uniform(.1, .9, 90)]; save('salt', x, .3)
# soup: china, a spoon, a slop
x = np.zeros(int(1.0 * SR)); at(x, 0, J(ring(.8, ((880, 1), (2130, .7), (3740, .45), (5600, .2)), 6), blob(.25, 200, 90, 14) * 1.1)); at(x, .05, wash(.5, .02, 8, 250, 3000) * .9); at(x, .1, drop(.7) * .5); at(x, .22, drop(.9) * .4); save('spoon', x, .42)
# a tape measure, two hundred metres of it
d = 1.35; t = T(d); x = np.zeros(int((d + .2) * SR)); at(x, 0, sweep(noise(d), lambda u: 900 + 900 * u, lambda u: 2600 + 3200 * u) * np.sin(np.pi * np.minimum(1, t / d)) ** .4 * .5); [at(x, p, latch(1.1) * .22) for p in np.arange(.03, d, .045)]; at(x, d - .02, J(latch(.8), wood(1.3, .1)) * 1.2); save('measure', x, .3)
# the calendar: six pages, then the last one lands
x = np.zeros((int(1.1 * SR), 2)); [at(x, i * .133, (sweep(noise(.12), lambda u: 700 + 900 * u, lambda u: 3200 + 4000 * u) * np.sin(np.pi * T(.12) / .12) * (.6 + .06 * i))[:, None] * pans(.3 + .4 * (i % 2))) for i in range(6)]; at(x, .8, J(blob(.25, 150, 70, 14), wood(.9, .15) * .6)[:, None] * pans(.5)); save('years', x, .44)
# a bucket: it slides in, he lands in it
d = 1.25; x = np.zeros((int(d * SR), 2)); at(x, 0, (sweep(noise(.3), lambda u: 300 + 300 * u, lambda u: 1300 + 900 * u) * np.sin(np.pi * T(.3) / .3) * .5)[:, None] * pans(.65)); y = J(ring(.4, ((148, 1), (322, .8), (610, .5), (1130, .25)), 14), blob(.25, 130, 60, 12)) ; at(x, .36, y[:, None] * pans(.5) * 1.3); b = bubbles(.6, 26, .8, 2.4, 9) * .5; at(x, .38, b); at(x, .37, (wash(.55, .01, 7) * 1.1)[:, None] * pans(.5)); save('bucket', x, .52)
# water from a dipper, over the head
x = bubbles(.75, 34, .9, 2.6, 11) * .5; y = f(noise(.8), [500, 4200], 'band') * np.sin(np.pi * T(.8) / .8) ** .7 * .32; x[:len(y)] += y[:, None]; save('pour', x, .3)
# fifteen little pages
x = np.zeros((int(1.5 * SR), 2)); [at(x, i * .075, (f(noise(.06), [1500, 7000], 'band') * np.sin(np.pi * T(.06) / .06) * (.5 + .03 * i))[:, None] * pans(.35 + .3 * ((i * .618) % 1))) for i in range(15)]; save('pages', x, .3)
# a lens, a rubbed and doubtful one
t = T(.24); save('lens', (glide(.24, 900, 1500) * .4 + f(noise(.24), 2600, 'high') * .1) * np.sin(np.pi * t / .24), .18)
