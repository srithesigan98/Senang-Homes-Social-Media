#!/usr/bin/env python3
"""Sound effects made from scratch: page tears, a run of 55 rising pops, crane creak, bark, party blower, paddle and bonk, splash, hotpot bubbles, lift ding, fireworks, receipt printer."""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(14)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0); T = lambda d: np.arange(int(d * SR)) / SR; noise = lambda d: r.standard_normal(int(d * SR))
def save(n, x, pk=.6):
    x = np.stack([x, x], 1) if x.ndim == 1 else x; x = x / np.abs(x).max() * pk; e = int(.02 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def at(b, p, x): i = int(p * SR); x = x[:len(b) - i]; b[i:i + len(x)] += x if x.ndim == b.ndim else x[:, None]
sweep = lambda d, f0, f1, c=1.: np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (T(d) / d) ** c) / SR)
ring = lambda d, fs, k: sum(a * np.sin(2 * np.pi * q * T(d) + r.uniform(0, 6)) * np.exp(-T(d) * k * (.7 + i * .25)) for i, (q, a) in enumerate(fs))
def blob(d, f0, f1, k): return sweep(d, f0, f1, .6) * np.exp(-T(d) * k) * np.minimum(1, T(d) / .002)
# a page torn off the pad, three takes: gritty fibres that speed up, then the flap
for v, (d, hi) in enumerate(((.17, 1.), (.14, 1.18), (.19, .88))):
    n = int(d * SR); u = np.linspace(0, 1, n); g = np.repeat(r.random(n // 90 + 1) ** 2.2, 90)[:n]; x = np.zeros(int(.34 * SR)); x[:n] = f(r.standard_normal(n), [1300 * hi, 7800], 'band') * (g * .8 + .2) * u ** .7 * np.minimum(1, (1 - u) / .06); at(x, d * .95, f(noise(.12), [350, 1700], 'band') * np.exp(-T(.12) * 34) * .7); save(f'tear{v + 1}', x, .5)
# stickers: one rising run, timed from the stage's own formula
a0, sp, ex = (float(q) for q in re.search(r'a: n === 55 \? 5\.0 : ([\d.]+) \+ ([\d.]+) \* Math\.pow\(i / 54, ([\d.]+)\)', (R / 'assets/lib/stage.js').read_text()).groups())
x = np.zeros((int((sp + .5) * SR), 2)); P = [0, 2, 4, 7, 9]
for i in range(54): h = 330 * 2 ** ((P[(i // 2) % 5] + 12 * ((i // 2) // 5) * .5) / 12); y = blob(.09, h * 1.5, h * .95, 46) * (.55 + .45 * i / 54); pan = .5 + .3 * np.sin(i * .7); at(x, sp * (i / 54) ** ex, y[:, None] * [1 - pan, pan])
save('stickers', x, .5)
# a crane under load: slow stick and slip with a steel ring
d = 1.1; t = T(d); u = t / d; ph = np.cumsum(38 + 60 * u + 14 * np.sin(2 * np.pi * 2.3 * u)) / SR; y = np.diff((ph % 1) ** 6, prepend=0); save('crane', (f(y, [420, 900], 'band') + .7 * f(y, [1500, 2300], 'band')) * np.sin(np.pi * u) ** .7, .35)
# the dog: two short barks through a throat
def bark(d, p): t = T(d); u = t / d; s = ((np.cumsum(p * (1.25 - .55 * u) * (1 + .02 * r.standard_normal(len(t)))) / SR) % 1) * 2 - 1; s = s + .35 * r.standard_normal(len(t)); return (f(s, [420, 1050], 'band') + .55 * f(s, [1500, 2500], 'band')) * np.sin(np.pi * np.minimum(1, u * 1.02)) ** .6 * np.exp(-u * 1.4)
x = np.zeros(int(.5 * SR)); at(x, 0, bark(.13, 250)); at(x, .2, bark(.16, 270) * .9); save('woof', x, .5)
# a party blower: a reed that unrolls up and droops
d = .5; t = T(d); u = t / d; p = 360 + 210 * np.minimum(1, u * 5) - 60 * np.maximum(0, u - .75) * 4; s = np.sign(np.sin(2 * np.pi * np.cumsum(p * (1 + .012 * np.sin(2 * np.pi * 31 * t))) / SR)); save('blower', f(s, [500, 3400], 'band') * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08), .3)
# pickleball: a hollow plastic pock, and the one that lands on a head
save('pock', ring(.16, ((1130, 1), (1780, .5), (2900, .25)), 58) + f(noise(.16), 3000) * np.exp(-T(.16) * 190) * .7, .55)
x = np.zeros(int(.7 * SR)); at(x, 0, ring(.3, ((520, 1), (835, .6), (1390, .3)), 26)); at(x, .05, sweep(.55, 900, 330) * np.exp(-T(.55) * 5) * .28 * (1 + .3 * np.sin(2 * np.pi * 13 * T(.55)))); save('bonk', x, .55)
# pool: a plop, then little slaps of water
x = np.zeros(int(2.4 * SR)); at(x, 0, f(noise(.5), [500, 4200], 'band') * np.exp(-T(.5) * 8) * .8 + blob(.5, 420, 130, 12))
for p in (.55, .95, 1.4, 1.85): at(x, p + r.uniform(0, .08), f(noise(.35), [600, 2600], 'band') * np.sin(np.pi * T(.35) / .35) ** 2 * .16); at(x, p + .1, blob(.09, 300, 620, 30) * .16)
save('splash', x, .5)
# hotpot: bubbles over a low simmer
x = f(noise(1.7), [200, 900], 'band') * .03
for p in np.sort(r.uniform(0, 1.55, 30)): h = r.uniform(240, 620); at(x, p, blob(.07, h, h * 1.8, 38) * r.uniform(.3, 1))
save('bubble', x, .4)
# lift bell, two notes
x = np.zeros(int(1.4 * SR)); at(x, 0, ring(1.2, ((1318.5, 1), (2637, .4), (5274, .12)), 5)); at(x, .16, ring(1.2, ((1760, 1), (3520, .35), (7040, .1)), 5)); save('ding', x, .4)
# paper fireworks: a whistle up, a soft boom, a crackle that spreads across the stereo
for v, (fr, cr) in enumerate(((1., 34), (1.25, 26), (.85, 44))):
    x = np.zeros((int(1.5 * SR), 2)); at(x, 0, sweep(.24, 900 * fr, 2300 * fr) * np.sin(np.pi * T(.24) / .24) * .1); at(x, .24, f(noise(.7), 260) * np.exp(-T(.7) * 7) * 6.5 + np.sin(2 * np.pi * 62 * T(.7)) * np.exp(-T(.7) * 9) * .7)
    for p in .3 + r.beta(1.3, 2.6, cr) * .9: pan = r.uniform(.1, .9); at(x, p, (f(noise(.03), 2600, 'high') * np.exp(-T(.03) * 190) * r.uniform(.15, .5) * np.exp(-(p - .3) * 1.8))[:, None] * [1 - pan, pan])
    save(f'firework{v + 1}', x, .55)
# receipt printer: ticks that follow the paper (ease in, ease out)
d = 1.4; x = np.zeros(int((d + .3) * SR)); q = np.linspace(0, 1, 44); e = np.where(q < .5, np.sqrt(q / 2), 1 - np.sqrt((1 - q) / 2))
for p in e * d: at(x, p, f(noise(.03), [1800, 6500], 'band') * np.exp(-T(.03) * 170) + np.sin(2 * np.pi * 640 * T(.03)) * np.exp(-T(.03) * 160) * .3)
save('receipt', x, .4); print(sorted(p.name for p in O.glob('*.wav')))
