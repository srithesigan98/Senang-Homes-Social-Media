#!/usr/bin/env python3
"""Sound effects made from scratch: a hatch, a fall, a valve, fans, a pipe at speed, horns, plops, a lorry, a counter, bins, one very big slurp, flies.
Times that belong to the picture are read from `Q` in assets/lib/stage.js. Usage: sfx.py"""
import re
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
R = Path(__file__).resolve().parent.parent; O = R / 'assets/sfx'; SR = 48000; r = np.random.default_rng(70)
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
# the hatch, and the fall: a slide whistle, going down
x = np.zeros(int(.7 * SR)); at(x, 0, f(noise(.26), [300, 2400], 'band') * np.sin(np.pi * T(.26) / .26) * .25); at(x, .26, clank(.8, .44)); save('hatch', x, .6)
d = num('land') - num('push') - .3; t = T(d); fr = 1500 * (1 - .72 * (t / d) ** 1.25) * (1 + .012 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(fr) / SR; save('whistle', (np.sin(ph) + .16 * np.sin(2 * ph) + f(noise(d), [900, 3000], 'band') * .05) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .02), .4)
t = T(.75); save('boing', np.sin(2 * np.pi * np.cumsum(150 + 70 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)) / SR) * np.exp(-t * 5.5) * (1 + .5 * np.sin(2 * np.pi * 300 * t)) + .8 * ring(.75, ((92, 1), (164, .5)), 16), .55)
x = np.zeros(int(3.0 * SR)); [at(x, i * .5, f(noise(.03), [1800 if i % 2 else 2600, 5200], 'band') * np.exp(-T(.03) * 160)) for i in range(6)]; save('ticks', x, .4)
# the valve shoots back; the fans run up; the cork is out
x = np.zeros(int(.6 * SR)); at(x, 0, sweep(noise(.17), lambda k: 900 + 2200 * k, lambda k: 3000 + 5000 * k) * 1.4); at(x, .15, clank(1.15, .45) * .9); save('valve', x, .6)
d = num('go') - 8.5; t = T(d); u = t / d; blade = np.cumsum(9 + 62 * u ** 1.6) / SR; save('fans', (sweep(noise(d), lambda k: 160 + 500 * k, lambda k: 900 + 3200 * k ** 1.4) * (.55 + .45 * np.sin(2 * np.pi * blade)) * u ** 1.1 + .16 * np.sin(2 * np.pi * np.cumsum(70 + 210 * u ** 1.5) / SR) * u) * np.minimum(1, (d - t) / .04), .6)
x = np.zeros(int(.6 * SR)); at(x, 0, blob(.14, 260, 900, 16) * 1.2); at(x, .02, sweep(noise(.55), lambda k: 1500 - 1100 * k, lambda k: 7000 - 5200 * k) * np.exp(-T(.55) * 6) * 1.6); save('fwoop', x, .7)
d = num('neck') - num('go') + .5; t = T(d); u = t / d; env = np.minimum(1, t / .3) * np.minimum(1, (d - t) / .5); y = sweep(noise(d), lambda k: 260, lambda k: 2600) + .5 * f(noise(d), 160) * 2; knock = np.zeros(len(t)); [at(knock, p, ring(.12, ((210 * q, 1), (480 * q, .5)), 34) * r.uniform(.4, 1)) for p, q in zip(np.sort(r.uniform(.2, d - .4, 26)), r.uniform(.8, 1.4, 26))]
pan = .5 + .3 * np.sin(2 * np.pi * .7 * t); save('pipe', (y * env)[:, None] * np.stack([1 - pan, pan], 1) + (knock * env * .8)[:, None] * np.stack([pan, 1 - pan], 1), .5)
def horn(d, a, b): t = T(d); s = sum(np.sign(np.sin(2 * np.pi * q * t)) * .5 + np.sin(2 * np.pi * q * t) for q in (a, b)); return f(s, [350, 2400], 'band') * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .03)
save('honk1', horn(.34, 392, 494), .4); x = np.zeros(int(.42 * SR)); at(x, 0, horn(.12, 440, 554)); at(x, .18, horn(.22, 440, 554)); save('honk2', x, .4); save('honk3', horn(.46, 294, 370), .42)
# lumps going up the neck, and landing
for i, q in enumerate((1, 1.12, .94, 1.26, .7)): x = np.zeros(int(.4 * SR)); at(x, 0, blob(.13, 240 * q, 760 * q, 14)); at(x, .11, ring(.28, ((130 * q, 1), (260 * q, .4)), 20) * .9 + f(noise(.28), [400, 2600], 'band') * np.exp(-T(.28) * 45) * .3); save(f'plop{i + 1}', x, .55)
save('lid', clank(.52, .9) + ring(.9, ((74, 1.4), (118, .7)), 9), .7)
x = np.zeros(int(.62 * SR)); [at(x, i * .22, np.sin(2 * np.pi * 1180 * T(.13)) * np.minimum(1, T(.13) / .006) * np.minimum(1, (.13 - T(.13)) / .01)) for i in range(3)]; save('beep', x, .3)
d = 1.1; t = T(d); u = t / d; ph = np.cumsum(38 + 74 * u ** .7) / SR; save('lorry', (f(((ph * 2) % 1) * 2 - 1 + .6 * np.sign(np.sin(2 * np.pi * ph)), 700) + f(noise(d), [200, 1200], 'band') * .3) * np.minimum(1, t / .05) * (1 - u) ** 1.3, .55)
# Sweden: sleigh bells and a cold wind
x = np.zeros(int(3.4 * SR))
for i in range(16):
    for q in (3100, 3720, 4390, 5200): at(x, i * .2 + r.uniform(0, .008), np.sin(2 * np.pi * q * r.uniform(.99, 1.01) * T(.16)) * np.exp(-T(.16) * 34) * (.8 if i % 2 == 0 else .4))
save('sleigh', x, .3); d = 3.6; save('wind', sweep(noise(d), lambda k: 380 + 260 * np.sin(k * 9), lambda k: 760 + 420 * np.sin(k * 9)) * np.sin(np.pi * T(d) / d) ** .8, .3)
# 1,618, counted; then all their bins, and one slurp
a0, a1 = num('count'), num('counted'); d = a1 - a0; x = np.zeros((int((d + .5) * SR), 2)); P = [0, 2, 4, 7, 9]
for i in range(40): h = 330 * 2 ** ((P[i % 5] + 12 * (i // 5) * .42) / 12); pan = .5 + .3 * np.sin(i * 1.9); at(x, i / 39 * d, blob(.09, h * 1.4, h * .97, 42)[:, None] * [1 - pan, pan] * (.6 + .4 * i / 39))
save('count', x, .5)
x = np.zeros((int(1.5 * SR), 2))
for i in range(95): p = .3 + r.beta(1.6, 1.5) * .85; q = r.uniform(.7, 1.5); pan = r.uniform(.15, .85); at(x, p, (ring(.16, ((190 * q, 1), (415 * q, .6), (980 * q, .3)), 30) + f(noise(.16), [600, 3800], 'band') * np.exp(-T(.16) * 60) * .5)[:, None] * [1 - pan, pan] * r.uniform(.3, 1))
save('bins', x, .55)
d = 1.0; t = T(d); u = t / d; g = .6 + .4 * np.sin(2 * np.pi * np.cumsum(16 + 26 * u) / SR); x = np.zeros(int(1.25 * SR)); at(x, 0, sweep(noise(d), lambda k: 260 + 900 * k ** 2, lambda k: 1100 + 5200 * k ** 2) * g * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .06) * 1.2 + .22 * np.sin(2 * np.pi * np.cumsum(130 + 700 * u ** 2.2) / SR) * g * u); at(x, .98, blob(.2, 200, 1050, 12) * .8); save('slurp', x, .65)
# the lobby twinkles; then the flat is pushed aside, and there are flies
x = np.zeros((int(1.7 * SR), 2))
for i, n in enumerate((0, 4, 7, 11, 12, 16, 19, 23, 24, 28)): h = 523.25 * 2 ** (n / 12); pan = .2 + .06 * i; at(x, i * .055, (np.sin(2 * np.pi * h * T(1.1)) * np.exp(-T(1.1) * 5) + .3 * np.sin(2 * np.pi * h * 2.76 * T(1.1)) * np.exp(-T(1.1) * 9))[:, None] * [1 - pan, pan])
save('harp', x, .35)
d = .62; t = T(d); y = sweep(noise(d), lambda k: 240 + 500 * k, lambda k: 1300 + 2200 * k) * np.sin(np.pi * (t / d) ** .7) + .5 * f(((np.cumsum(62 + 40 * t / d) / SR) % 1) ** 4, [180, 900], 'band'); save('shove', y, .55)
d = 1.0; t = T(d); y = sum(f(((np.cumsum(q * (1 + .05 * np.sin(2 * np.pi * w * t + i))) / SR) % 1) * 2 - 1, [300, 2200], 'band') * (.5 + .5 * np.sin(2 * np.pi * w * .7 * t + 2 * i)) for i, (q, w) in enumerate(((196, 3.1), (233, 2.3), (174, 4.0)))); save('flies', y * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .2), .25)
# asleep, then a helmet
d = .85; t = T(d); u = t / d; save('snore', f(((np.cumsum(58 + 16 * np.sin(np.pi * u)) / SR) % 1) ** 3 - .25, [90, 900], 'band') * np.sin(np.pi * u) ** 1.2 + f(noise(d), [500, 1600], 'band') * np.sin(np.pi * u) ** 2 * .1, .3)
save('helmet', ring(.4, ((420, 1), (905, .6), (1620, .3)), 24) + f(noise(.4), 1500) * np.exp(-T(.4) * 60) * .8, .55)
print(sorted(p.name for p in O.glob('*.wav')))
