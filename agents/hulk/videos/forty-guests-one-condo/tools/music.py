#!/usr/bin/env python3
"""Original 43.2 s bed in D: 20 bars of four at 111 beats a minute, tails wrap so the film loops.
Kompang hand drums, a plucked gambus, an accordion, a bass. Lift music for the lift, a music stand still for the sums, D major when the walls move.
All synthesised here, tune written for this film. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 43.2; BAR = DUR / 20; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(40); R = Path(__file__).resolve().parent.parent
NM = {'C#': 1, 'D#': 3, 'F#': 6, 'G#': 8} | dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bus = {k: np.zeros((T, 2)) for k in ('mar', 'bass', 'perc', 'glock', 'pad', 'wh')}
def put(b, t, x, pan=.5, hum=.004):
    p = int(((t + rng.uniform(0, hum)) % DUR) * SR); x = x[:T - p]; bus[b][p:p + len(x)] += x[:, None] * [np.cos(pan * np.pi / 2) * 1.41, np.sin(pan * np.pi / 2) * 1.41]
def tone(f, d, parts, att=.0015):
    t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * r * t + p) * np.exp(-t * k) for r, a, k, p in parts) * np.minimum(1, t / att) * np.minimum(1, (d - t) / .03)
def mar(t, n, v, pan=.5):
    f = hz(n); k = 3.2 + f / 160; x = tone(f, 1.3, [(1, 1, k, 0), (3.93, .30 * v, k * 3.2, 0), (9.6, .10 * v, k * 7, 0)]); m = int(.012 * SR); x[:m] += filt(rng.standard_normal(m), 1800) * np.hanning(m) * .22 * v; put('mar', t, x * v, pan)
def bass(t, n, v, d=.7): f = hz(n); put('bass', t, tone(f, d, [(1, 1, 5, 0), (2, .5, 8, .3), (3, .25, 12, .6), (4, .12, 18, 0)], .004) * v)
def glock(t, n, v, pan=.6): f = hz(n); put('glock', t, tone(f, 2.2, [(1, 1, 3.0, 0), (2.76, .35, 6, 0), (5.4, .16, 11, 0)]) * v, pan)
def shaker(t, v): n = int(.075 * SR); put('perc', t, filt(rng.standard_normal(n), 5200, 'high') * np.sin(np.linspace(0, np.pi, n)) ** 1.5 * v * .5, .62)
def snap(t, v):
    n = int(.16 * SR); x = filt(rng.standard_normal(n), [1100, 3200], 'band') * np.exp(-np.arange(n) / SR * 42); x[int(.011 * SR):] += x[:-int(.011 * SR)] * .7; put('perc', t, x * v * 1.5, .42)
def kick(t, v): q = np.arange(int(.3 * SR)) / SR; put('perc', t, np.sin(2 * np.pi * (48 * q + 5.5 * (1 - np.exp(-q * 28)))) * np.exp(-q * 13) * np.minimum(1, q / .002) * v)
def pad(t, d, notes, v):
    L = int((d + 1.2) * SR); q = np.arange(L) / SR; e = np.sin(np.minimum(1, q / .8) * np.pi / 2) ** 2 * np.clip((d + 1.2 - q) / 1.2, 0, 1) ** 1.5
    for i, n in enumerate(notes):
        for c in (-1, 1): f = hz(n) * 2 ** (c * rng.uniform(3, 7) / 1200); put('pad', t, filt(sum(np.sin(2 * np.pi * f * h * q + h * i) / h ** 1.7 for h in range(1, 6)), 1300) * e * v / len(notes), .5 + c * .28)
def pluck(t, n, v, pan=.4, d=1.1, damp=.994):   # a nylon string (Karplus-Strong): ukulele high up, guitar lower down
    f = hz(n); L = int(SR / f); x = filt(rng.standard_normal(L), 4200); x -= x.mean(); m = int(d * SR); y = np.zeros(m); y[:L] = x
    for i in range(L, m, L): e = min(i + L, m); p = y[i - L:i]; y[i:e] = (damp * .5 * (p + np.roll(p, 1)))[:e - i]
    y *= np.minimum(1, (d - np.arange(m) / SR) / .1); put('mar', t, y / (np.abs(y).max() + 1e-9) * v, pan)
def strum(t, ns, v, up=False, d=.55):
    for i, n in enumerate(reversed(ns) if up else ns): pluck(t + i * .011, n, v * (.8 if up else 1), .28 + .1 * i, d)
def kal(t, n, v, pan=.55):   # kalimba: a short thumb click, a round tone, one glassy overtone
    f = hz(n); x = tone(f, 1.6, [(1, 1, 3.4 + f / 320, 0), (2.01, .12, 8, 0), (5.43, .22 * v, 16, 0)]); m = int(.006 * SR); x[:m] += filt(rng.standard_normal(m), 3200) * np.hanning(m) * .3; put('mar', t, x * v, pan)
def hat(t, v): n = int(.05 * SR); put('perc', t, filt(rng.standard_normal(n), 7000, 'high') * np.exp(-np.arange(n) / SR * 90) * v * .6, .66)
def tom(t, f, v): q = np.arange(int(.32 * SR)) / SR; put('perc', t, (np.sin(2 * np.pi * (f * q + 9 * (1 - np.exp(-q * 22)) * f / 160)) * np.exp(-q * 11) + filt(rng.standard_normal(len(q)), 1800) * np.exp(-q * 60) * .3) * v, .5 + (f - 120) / 400)
def whistle(t, n, beats, v, slide=None):   # somebody whistling on the landing
    f = hz(n); d = beats * B; q = np.arange(int((d + .12) * SR)) / SR; vib = 1 + .009 * np.sin(2 * np.pi * 5.6 * q) * np.clip((q - .16) / .2, 0, 1); fr = f * vib * (1 - .045 * np.exp(-q * 38))
    if slide: fr = fr * (hz(slide) / f) ** np.clip((q - d * .55) / (d * .4), 0, 1)
    e = np.minimum(1, q / .03) * np.clip((d + .1 - q) / .1, 0, 1); put('wh', t, (np.sin(2 * np.pi * np.cumsum(fr) / SR) + filt(rng.standard_normal(len(q)), [f * .8, min(20000, f * 1.3)], 'band') * .14) * e * v, .56, .006)
def kom(t, v, k='d', pan=.5):   # kompang: a goatskin frame drum. d = dum, open and low; t = tak, near the rim
    n = int(.34 * SR); q = np.arange(n) / SR
    if k == 'd': x = sum(a_ * np.sin(2 * np.pi * (f * q + 3.2 * (1 - np.exp(-q * 34)))) * np.exp(-q * e) for f, a_, e in ((104, 1, 12), (167, .5, 17), (241, .28, 24))) + filt(rng.standard_normal(n), 1500) * np.exp(-q * 70) * .5
    else: x = filt(rng.standard_normal(n), [900, 4200], 'band') * np.exp(-q * 62) * 1.3 + sum(a_ * np.sin(2 * np.pi * f * q) * np.exp(-q * 46) for f, a_ in ((402, .5), (655, .4), (980, .2)))
    put('perc', t, x * v, pan, .007)
def acc(t, n, beats, v, pan=.58):   # accordion: two reeds a hair apart, the bellows breathing
    d = beats * B; q = np.arange(int((d + .09) * SR)) / SR; f = hz(n); x = sum(np.sin(2 * np.pi * f * m * h * q + h) / h ** 1.15 for m in (1, 1.0052) for h in range(1, 12) if f * h < 11000)
    e = np.minimum(1, q / .035) * np.clip((d + .08 - q) / .08, 0, 1) * (1 + .1 * np.sin(2 * np.pi * 5.2 * q)); put('wh', t, filt(x, 3400) * e * v * .34, pan, .005)
CH = {'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'Gm': ('G2', ['Bb3', 'D4', 'G4', 'Bb4']), 'A': ('A1', ['A3', 'C#4', 'E4', 'G4']), 'Bb': ('Bb1', ['Bb3', 'D4', 'F4', 'A4']), 'D': ('D2', ['A3', 'D4', 'F#4', 'A4']), 'G': ('G2', ['B3', 'D4', 'G4', 'B4']), 'Bm': ('B1', ['B3', 'D4', 'F#4', 'A4']), 'Em': ('E2', ['B3', 'D4', 'G4', 'B4'])}
FIF = {'D2': 'A2', 'G2': 'D2', 'A1': 'E2', 'Bb1': 'F2', 'B1': 'F#2', 'E2': 'B2'}
ZAP = [(0, 'd', 1), (.75, 't', .5), (1, 't', .8), (1.5, 'd', .8), (2, 'd', .9), (2.75, 't', .5), (3, 't', .85), (3.5, 't', .55)]
def beat(i, c, w=1., b0=0, b1=4, st=True):   # one bar: kompang in two hands, bass, gambus off the beat
    t = i * BAR; b, ch = CH[c]
    for q, k, v in ZAP:
        if b0 <= q < b1: kom(t + q * B, v * .8 * w, k, .38); kom(t + (q + .5) * B, .24 * w, 't', .72)
    for q in range(b0, b1):
        if q % 2 == 0: bass(t + q * B, b if q == 0 else FIF[b], .85 * w, .55)
        if st: strum(t + (q + .5) * B, ch, .26 * w, True, .26)
        shaker(t + q * B, .24 * w); shaker(t + (q + .5) * B, .36 * w)
def tune(i, ns, v=.3, inst='a'):   # (beat, length, note)
    for q, d, n in ns:
        if inst == 'a': acc(i * BAR + q * B, n, d * .88, v)
        elif inst == 'g': pluck(i * BAR + q * B, n, v, .4, .5 + d * .3, .992)
        elif inst == 'w': whistle(i * BAR + q * B, n, d * .92, v)
        else: kal(i * BAR + q * B, n, v)
m = lambda *a: list(a)
R1 = m((0, .5, 'A4'), (.5, .5, 'D5'), (1, .5, 'E5'), (1.5, .5, 'F5'), (2, .75, 'E5'), (2.75, .25, 'F5'), (3, .5, 'E5'), (3.5, .5, 'C#5'))
R2 = m((0, 1, 'D5'), (1, .5, 'A4'), (1.5, .5, 'Bb4'), (2, .5, 'A4'), (2.5, .5, 'G4'), (3, 1, 'A4'))
R3 = m((0, .5, 'G4'), (.5, .5, 'Bb4'), (1, .5, 'D5'), (1.5, .5, 'G5'), (2, .5, 'F5'), (2.5, .5, 'E5'), (3, .5, 'D5'), (3.5, .5, 'C#5'))
J1 = m((0, .5, 'A4'), (.5, .5, 'D5'), (1, .5, 'E5'), (1.5, .5, 'F#5'), (2, .75, 'A5'), (2.75, .25, 'G5'), (3, .5, 'F#5'), (3.5, .5, 'E5'))
J2 = m((0, 1, 'F#5'), (1, .5, 'D5'), (1.5, .5, 'E5'), (2, .5, 'F#5'), (2.5, .5, 'E5'), (3, 1, 'B4'))
J3 = m((0, .5, 'B4'), (.5, .5, 'D5'), (1, .5, 'G5'), (1.5, .5, 'F#5'), (2, .5, 'E5'), (2.5, .5, 'D5'), (3, .5, 'E5'), (3.5, .5, 'C#5'))
J4 = m((0, 1.6, 'D5'), (2, .5, 'A4'), (2.5, .5, 'B4'), (3, .5, 'D5'), (3.5, .5, 'E5'))
# 0 s: everybody at the door
beat(0, 'Dm'); tune(0, R1); beat(1, 'Dm', .9, b1=2); tune(1, R2[:4]); [kom((1.5 + q * .125) * BAR, .5 + .08 * q, 'dtdt'[q]) for q in range(4)]
# 3.4 s: the shoes, one after the other
beat(2, 'Gm', .8); tune(2, [(q * .25, .25, n) for q, n in enumerate(('G4', 'A4', 'Bb4', 'A4', 'G4', 'A4', 'Bb4', 'D5', 'G4', 'A4', 'Bb4', 'A4', 'Bb4', 'D5', 'E5', 'F5'))], .34, 'g'); kick(2 * BAR, .7); [pluck((1.58 + q * .06) * BAR, n, .32, .4, .4) for q, n in enumerate(('D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C#5'))]
beat(3, 'A', .6, b1=1)
# 6.9 s: lift music
def bossa(i, c, ns, w=1., b1=4):
    t = i * BAR; b, ch = CH[c]
    for q in (0, 1.5, 2, 3.5):
        if q < b1: bass(t + q * B, b if q < 1.6 else FIF[b], .6 * w, .4)
    for q in (0, .75, 1.5, 2.5, 3.25):
        if q < b1: strum(t + q * B, ch, .2 * w, q % 1 != 0, .24)
    for q in range(int(b1 * 2)): shaker(t + q * B / 2, .2 if q % 2 else .32)
    tune(i, ns, .24, 'k')
bossa(3.25, 'D', m((0, .75, 'F#5'), (.75, .75, 'A5'), (1.5, .5, 'E5'), (2, 1, 'F#5'), (3, .5, 'D5'))); bossa(4.25, 'G', m((0, .5, 'B5'),), b1=1)
kick(9.6, 1.1); kom(9.6, 1.1); bass(9.6, 'D2', 1., 1.1); acc(9.6, 'D4', 1.5, .3); acc(9.6, 'F4', 1.5, .26); acc(9.6, 'A4', 1.5, .26)
# 10.8 s: the sums. Nearly nothing: a bass, a rim, a clock
for q in range(16): kom((5 + q / 8) * BAR, .2 + .05 * (q % 4 == 0), 't', .3 if q % 2 else .7)
for q, n in ((0, 'D2'), (2, 'D2'), (3.5, 'E2'), (4, 'F2'), (6, 'E2'), (7, 'C#2' if False else 'D2')): bass(5 * BAR + q * B, n, .85, .6)
for q, n in ((0, 'D4'), (.5, 'F4'), (1, 'A4'), (4, 'D4'), (4.5, 'E4'), (5, 'F4'), (5.5, 'A4')): pluck(5 * BAR + q * B, n, .36, .4, .7)
kick(14.5, 1.); kom(14.5, 1.); [whistle(14.95 + q * .2, n, .34, .15) for q, n in enumerate(('F5', 'E5', 'Eb5', 'D5'))]
# 16.3 s: the bathtub
for q, n in enumerate(('D5', 'F5', 'A5', 'F5', 'G5', 'E5', 'C#5', 'D5')): whistle(16.35 + q * .2, n, .36, .2); (bass(16.35 + q * .2, ('D2', 'A2', 'D2', 'A2')[q // 2], .6, .25) if q % 2 == 0 else strum(16.35 + q * .2, CH['Dm'][1], .2, True, .2))
# 18.4 s: two hands, a pull, and the major key
for q in range(8): kom(18.42 + q * .127, .3 + .1 * q, 'dt'[q % 2]); pluck(18.42 + q * .127, ('A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4')[q], .3 + .04 * q, .5, .4)
for i, (c, n) in enumerate((('D', J1), ('Bm', J2), ('G', J3))): beat(9 + i, c, 1.08); tune(9 + i, n, .32); pad((9 + i) * BAR, BAR, CH[c][1][:3], .4)
kick(9 * BAR, 1.1)
# 25.9 s: the tables. Everything bounces
for i, c in ((12, 'D'), (13, 'G')):
    beat(i, c, .85, b1=4 if i == 12 else 2, st=False)
    for q in range(16 if i == 12 else 5): pluck(i * BAR + q * B / 4, CH[c][1][(0, 2, 1, 3, 2, 1, 3, 2)[q % 8]][:-1] + '5', .26 + .08 * (q % 4 == 0), .2 + .6 * (q % 2), .3)
tune(12, m((0, .5, 'D5'), (1, .5, 'D5'), (1.5, .5, 'E5'), (2, .5, 'F#5'), (3, .5, 'A5')), .28)
# 28.9 s: lift music again, but it is your own lift
bossa(13.5, 'D', m((0, .75, 'F#5'), (.75, .75, 'A5'), (1.5, .5, 'E5'), (2, 1, 'F#5'), (3, .5, 'D5')), 1.1); bossa(14.5, 'G', m((0, .5, 'B5'), (.5, .5, 'A5')), 1.1, 2); kom(14.5 * BAR, .7)
# 32.4 s: the keys; four tries at a rendang
beat(15, 'Bm', .85); tune(15, J2, .26); pad(15 * BAR, BAR * 1.1, ['B3', 'D4', 'F#4'], .4)
for t, n, k in ((34.96, ('D4', 'F4', 'Ab4'), 'D2'), (35.5, ('E4', 'G4', 'Bb4'), 'E2'), (36.02, ('F4', 'Ab4', 'B4'), 'F2'), (36.52, ('F#4', 'A4', 'D5'), 'D2')): kom(t, .95); kick(t, .8); bass(t, k, .8, .4); [acc(t, x, .7, .24) for x in n]; [kom(t + .18 + q * .09, .4, 't') for q in range(2)]
glock(36.6, 'D6', .26); glock(36.72, 'F#6', .22); glock(36.84, 'A6', .2)
# 36.9 s: the ask
beat(17, 'G', .95); tune(17, J3, .3); pad(17 * BAR, BAR, ['G3', 'D4', 'B4'], .35); beat(18, 'D', .95, b1=3); tune(18, J4[:3], .3); tune(18, m((0, .5, 'D4'), (.5, .5, 'F#4'), (1, .5, 'A4')), .32, 'g')
# 40.8 s: who is it? two low notes, a held breath, and the door
bass(19 * BAR, 'D2', .7, .6); bass(19.27 * BAR, 'C#2', .7, .6); tune(19, m((.5, .3, 'A4'), (.75, .3, 'Bb4')), .2, 'g')
for q in range(8): kom(42.2 + q * .125, .4 + .08 * q, 'dt'[q % 2]); pluck(42.2 + q * .125, ('D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C#5', 'E5')[q], .3 + .03 * q, .4, .5)
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['wh'] * .7 + bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['wh'] * .46 + bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(20)], 'seam', float(np.abs(out[-1] - out[0]).max()))
