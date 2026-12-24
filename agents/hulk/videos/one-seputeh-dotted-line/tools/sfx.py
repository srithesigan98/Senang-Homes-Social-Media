#!/usr/bin/env python3
"""Sound effects made from scratch: snip (scissors), latch + creak (doors), keys (a small bunch), tape (pulled off the roll), knock."""
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
O = Path(__file__).resolve().parent.parent / 'assets/sfx'; SR = 48000; r = np.random.default_rng(9)
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x, axis=0); T = lambda d: np.arange(int(d * SR)) / SR
def save(n, x, pk=.6):
    x = np.stack([x, x], 1) if x.ndim == 1 else x; x = x / np.abs(x).max() * pk; e = int(.02 * SR); x[-e:] *= np.linspace(1, 0, e)[:, None]; sf.write(O / f'{n}.wav', x, SR, subtype='PCM_16')
def at(b, p, x): i = int(p * SR); x = x[:len(b) - i]; b[i:i + len(x)] += x
ring = lambda d, fs, k: sum(a * np.sin(2 * np.pi * q * T(d) + r.uniform(0, 6)) * np.exp(-T(d) * k * (.7 + i * .25)) for i, (q, a) in enumerate(fs))
# two blades sliding: a rising hiss with a fine metal grain, then the snap as they meet
for v, (len_, hi) in enumerate(((.20, 1.0), (.17, 1.12), (.23, .92))):
    t = T(.42); x = np.zeros(len(t)); q = t[:int(len_ * SR)] / len_; h = r.standard_normal(len(q)); s = f(h, [2600 * hi, 9000], 'band') * q ** 1.6 * (.6 + .4 * np.sign(np.sin(2 * np.pi * 95 * q * len_ * (1 + q)))); x[:len(q)] += s * .55
    x[:len(q)] += np.sin(2 * np.pi * np.cumsum(3100 * hi + 900 * q) / SR) * q ** 3 * .05
    at(x, len_, ring(.2, ((3900 * hi, .5), (5650 * hi, .35), (7900 * hi, .2)), 46) * .5 + f(r.standard_normal(int(.2 * SR)), 5200) * np.exp(-T(.2) * 130) * .8 + np.sin(2 * np.pi * 320 * T(.2)) * np.exp(-T(.2) * 90) * .4); save(f'snip{v + 1}', x, .6)
# a door latch: click, clack, and the soft body of the door
x = np.zeros(int(.5 * SR))
for p, a, fr in ((.0, .7, 1500), (.075, 1., 1050)): at(x, p, (ring(.12, ((fr, .6), (fr * 2.3, .4), (fr * 3.9, .2)), 70) + f(r.standard_normal(int(.12 * SR)), 3800) * np.exp(-T(.12) * 160)) * a)
at(x, .08, np.sin(2 * np.pi * 118 * T(.3)) * np.exp(-T(.3) * 22) * .9); save('latch', x, .6)
# a dry hinge: stick and slip, sliding up in pitch
d = .5; t = T(d); u = t / d; ph = np.cumsum(70 + 150 * u + 25 * np.sin(2 * np.pi * 3 * u)) / SR; saw = (ph % 1) ** 6; y = np.diff(saw, prepend=0); save('creak', (f(y, [700, 1500], 'band') + .6 * f(y, [2100, 3200], 'band')) * np.sin(np.pi * u) ** .8, .35)
# keys on a ring
x = np.zeros((int(.9 * SR), 2))
for p in np.sort(np.r_[0, r.beta(1.2, 2.6, 13) * .6]):
    b = r.uniform(3300, 5400); y = ring(.35, ((b, .6), (b * 1.51, .5), (b * 2.23, .3), (b * 2.9, .15)), r.uniform(16, 30)) * np.exp(-p * 2.4) * r.uniform(.4, 1); pan = r.uniform(.25, .75); i = int(p * SR); y = y[:len(x) - i]; x[i:i + len(y)] += y[:, None] * [1 - pan, pan]
save('keys', x, .42)
# tape: a fast crackle, then a pat to stick it down
x = np.zeros(int(.5 * SR)); n = int(.24 * SR); g = np.repeat(r.random(n // 110 + 1) ** 2, 110)[:n]; x[:n] = f(r.standard_normal(n), [1500, 8000], 'band') * g * np.linspace(.5, 1, n); at(x, .25, f(r.standard_normal(int(.15 * SR)), 900) * np.exp(-T(.15) * 45) * 2.2); save('tape', x, .5)
