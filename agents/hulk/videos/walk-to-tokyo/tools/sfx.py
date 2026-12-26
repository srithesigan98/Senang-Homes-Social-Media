#!/usr/bin/env python3
"""Sound effects made from scratch: slipper squeaks, a ratchet, a sign on chains, suitcase wheels, wings, a baggage belt, a train, a jet, a landing, a gasp, a dog, towers, a stopwatch, a pencil tick.
Honks, boing and snore were synthesised the same way for `banana-does-70`. Usage: sfx.py"""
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
def voice(d, fr, vow, br=.03): t = T(d); ph = np.cumsum(fr(t / d)) / SR; g = ((ph % 1) ** 2.2 - .3); return sum(f(g, [a * .86, a * 1.16], 'band') * k for a, k in vow) + f(noise(d), [1800, 5200], 'band') * br
def squeak(q=1., d=.085): t = T(d); u = t / d; ph = np.cumsum(q * (980 + 620 * np.sin(np.pi * u) ** 1.4)) / SR; return (np.sin(2 * np.pi * ph) + .4 * np.sin(4 * np.pi * ph)) * np.sin(np.pi * u) ** .8
def pat(q=1.): return blob(.09, 210 * q, 110 * q, 40) + f(noise(.09), 1300) * np.exp(-T(.09) * 70) * .5
# bunny slippers: a soft pat and a small squeak, twice a third of a second
for n, d in (("walk", 7.0), ("walk2", 3.1)):
    x = np.zeros((int((d + .2) * SR), 2)); k = 0
    for p in np.arange(0, d, 1 / 6): k += 1; q = r.uniform(.94, 1.06) * (1.12 if k % 2 else 1); at(x, p, pat(q)[:, None] * pans(.4 + .2 * (k % 2)) * .8); at(x, p + .035, squeak(q)[:, None] * pans(.4 + .2 * (k % 2)) * (.3 if k % 2 else .22))
    save(n, x, .4)
# the counter to 420: a ratchet that climbs
d = num('metres') - num('tape'); x = np.zeros(int((d + .3) * SR)); [at(x, p, (latch(1.1 + .5 * p / d) * .6 + wood(2.2, .09) * .4) * (.5 + .5 * p / d)) for p in np.arange(0, d, .052)]; save('ratchet', x, .4)
# a sign on two chains
x = np.zeros(int(.9 * SR)); [at(x, p, latch(1.5 + .1 * i) * .3) for i, p in enumerate(np.arange(0, .2, .035))]; at(x, .22, wood(.62, .5) * 1.2 + ring(.5, ((210, .8), (532, .4), (901, .2)), 12)); [at(x, .34 + .07 * i, latch(1.7) * .22 / (i + 1)) for i in range(4)]; save('sign', x, .5)
# small wheels on a station floor, and then not on the floor
d = num('wings') - num('wheels'); t = T(d + .1); u = t / t[-1]; y = sweep(noise(d + .1), lambda k: 240 + 260 * k, lambda k: 1100 + 1500 * k) * np.minimum(1, t / .06) * np.minimum(1, (t[-1] - t) / .06) * .8; [at(y, p, wood(1.7, .05) * (.5 + .5 * p)) for p in np.cumsum(np.linspace(.12, .045, 16)) if p < d]; save('wheels', y, .4)
d = .72; x = np.zeros((int(d * SR), 2)); [at(x, p, (sweep(noise(.12), lambda k: 300, lambda k: 2600 - 1700 * k) * np.sin(np.pi * T(.12) / .12))[:, None] * pans(.35 + .3 * (i % 2))) for i, p in enumerate(np.arange(0, d - .13, .085))]; save('wings', x, .4)
# the belt, and the rubber curtain
d = 1.7; t = T(d); y = (((np.cumsum(np.full(len(t), 58.)) / SR) % 1) * 2 - 1); y = f(y, [90, 520], 'band') * .7 + f(noise(d), [200, 900], 'band') * .2; [at(y, p, wood(1.0, .06) * .35) for p in np.arange(.05, d - .1, .17)]; save('belt', y * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .2), .35)
x = np.zeros(int(.6 * SR)); [at(x, p, f(noise(.12), 1500) * np.exp(-T(.12) * 34) * g + blob(.12, 170, 90, 30) * g * .6) for p, g in ((0, 1), (.09, .8), (.2, .55), (.34, .3))]; save('flaps', x, .5)
d = .5; save('byebye', sum(voice(d, lambda u: 520 + 260 * np.sin(np.pi * u) - 60 * u, ((900, 1.), (1500, .7), (2600, .4))) * w for w in (np.exp(-((T(d) - .12) / .07) ** 2), np.exp(-((T(d) - .33) / .09) ** 2))), .3)
# the airport train: off, along, away
d = 3.0; t = T(d); u = t / d; e = np.minimum(1, t / .7) * np.minimum(1, (d - t) / .35); y = sweep(noise(d), lambda k: 200 + 160 * k, lambda k: 900 + 2200 * k) * e + .34 * np.sin(2 * np.pi * np.cumsum(90 + 520 * np.minimum(1, u * 1.5) ** 1.3) / SR) * e * (1 - .5 * u); j = np.zeros(len(t)); p = .5
while p < 2.8: at(j, p, ring(.1, ((190, 1), (420, .5)), 38) * .5); at(j, p + .06, ring(.1, ((200, 1), (430, .5)), 38) * .4); p += .34 - .06 * p
save('ekspres', (y + j * e)[:, None] * np.stack([1 - (.3 + .4 * u), .3 + .4 * u], 1), .5)
d = .6; t = T(d); save('horn', sum(np.sin(2 * np.pi * q * t + .3 * np.sin(2 * np.pi * q * t)) for q in (370, 466, 554)) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .2), .3)
# the jet, and the drop
d = 2.6; t = T(d); u = t / d; e = np.minimum(1, t / .25) * np.clip(1 - (u - .35) / .75, 0, 1) ** .8; y = sweep(noise(d), lambda k: 90 + 200 * k, lambda k: 3600 - 2300 * k) * e + .12 * np.sin(2 * np.pi * np.cumsum(900 + 900 * np.minimum(1, u * 3) - 300 * u) / SR) * e; save('jet', y[:, None] * np.stack([1 - (.2 + .6 * u), .2 + .6 * u], 1), .55)
d = .55; t = T(d); save('fall', np.sin(2 * np.pi * np.cumsum(1500 - 1050 * (t / d) ** .8) / SR) * np.sin(np.pi * t / d) ** .5, .22)
x = np.zeros(int(.5 * SR)); at(x, 0, blob(.4, 150, 48, 11) * 1.2 + f(noise(.4), 700) * np.exp(-T(.4) * 22)); at(x, .02, squeak(.8, .14) * .5); at(x, .13, squeak(1.1, .1) * .3); save('land', x, .6)
# three polite gasps, and a dog who approves
x = np.zeros((int(.7 * SR), 2))
for i, (p, q) in enumerate(((0, 210), (.05, 330), (.1, 270))): d = .42; t = T(d); at(x, p, (voice(d, lambda u, q=q: q * (1 + .22 * np.sin(np.pi * u ** .7)), ((430, 1.), (780, .7), (2500, .15)), .05) * np.sin(np.pi * t / d) ** .7)[:, None] * pans((.2, .8, .6)[i]))
save('ooh', x, .32)
x = np.zeros(int(.5 * SR)); [at(x, p, voice(.13, lambda u, q=q: q * (1.25 - .55 * u), ((720, 1.), (1250, .9), (2600, .4)), .12) * np.exp(-T(.13) * 9) * np.minimum(1, T(.13) / .006)) for p, q in ((0, 470), (.2, 500))]; save('wan', x, .36)
# three towers, and 1,434 lights
x = np.zeros((int(1.1 * SR), 2)); [at(x, i * .2 + .22, (ring(.5, ((82 + 9 * i, 1.2), (164 + 12 * i, .6), (330, .25)), 12) + f(noise(.5), 800) * np.exp(-T(.5) * 22))[:, None] * pans(.25 + .25 * i)) for i in range(3)]; save('towers', x, .6)
d = num('counted') - num('count'); x = np.zeros((int((d + .5) * SR), 2)); P = [0, 2, 4, 7, 9]
for i in range(48): h = 293.7 * 2 ** ((P[i % 5] + 12 * (i // 5) * .3) / 12); at(x, i / 47 * d, (blob(.09, h * 1.4, h * .97, 42) + latch(1.6) * .12)[:, None] * pans(.5 + .32 * np.sin(i * 1.7)) * (.6 + .4 * i / 47))
save('lights', x, .5)
x = np.zeros(int(.7 * SR)); at(x, 0, wood(.55, .45) * 1.3 + ring(.45, ((66, 1.3), (131, .5)), 11) + f(noise(.45), 1500) * np.exp(-T(.45) * 30)); save('stamp', x, .7)
# a stopwatch: click to start, then it walks with you
d = 3.0; x = np.zeros(int(d * SR)); at(x, 0, latch(.8) + wood(2.4, .09)); [at(x, p, (ring(.05, ((2600 if i % 2 else 2150, 1), (4700, .4)), 90)) * .5) for i, p in enumerate(np.arange(.2, d - .1, .2))]; save('watch', x, .4)
# a pencil tick; and a needle that slips
x = np.zeros(int(.3 * SR)); at(x, 0, f(noise(.07), [1800, 6000], 'band') * np.sin(np.pi * T(.07) / .07)); at(x, .09, sweep(noise(.13), lambda k: 1500 + 900 * k, lambda k: 5200 + 3000 * k) * np.sin(np.pi * T(.13) / .13) * 1.2); save('tick', x, .32)
d = .34; t = T(d); u = t / d; save('scratch', sweep(noise(d), lambda k: 500 + 1500 * abs(np.sin(6.5 * k)), lambda k: 1800 + 4200 * abs(np.sin(6.5 * k))) * np.sin(np.pi * u) ** .5 + .5 * np.sin(2 * np.pi * np.cumsum(300 + 900 * np.abs(np.sin(6.5 * u))) / SR) * np.sin(np.pi * u), .4)
print(sorted(p.name for p in O.glob('*.wav')))
