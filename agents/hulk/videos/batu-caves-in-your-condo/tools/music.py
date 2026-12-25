#!/usr/bin/env python3
"""Original 43.2 s bed in D major at 133 beats a minute, 24 bars of four, tails wrap so the film loops: ukulele, kalimba, marimba and hand clicks.
Seventeen steps are seventeen notes. The two Thaipusam scenes have no drums, only a low hum and small bells; it borrows no devotional music.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 43.2; BAR = DUR / 24; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(17); R = Path(__file__).resolve().parent.parent
NM = {'C#': 1, 'D#': 3, 'F#': 6, 'G#': 8} | dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bus = {k: np.zeros((T, 2)) for k in ('mar', 'bass', 'perc', 'glock', 'pad')}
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
def tick(t, v, lo=False):   # the clock: a dry wood tick, and a lower tock
    n = int(.05 * SR); q = np.arange(n) / SR; f = 1500 if lo else 2350; put('perc', t, (np.sin(2 * np.pi * f * q) * np.exp(-q * 150) + .5 * np.sin(2 * np.pi * f * 1.62 * q) * np.exp(-q * 210)) * v, .4 if lo else .6)
def hat(t, v): n = int(.05 * SR); put('perc', t, filt(rng.standard_normal(n), 7000, 'high') * np.exp(-np.arange(n) / SR * 90) * v * .6, .66)
def tom(t, f, v): q = np.arange(int(.32 * SR)) / SR; put('perc', t, np.sin(2 * np.pi * (f * q + 9 * (1 - np.exp(-q * 22)) * f / 160)) * np.exp(-q * 11) * v, .5 + (f - 120) / 400)
CH = {'D': ('D2', ['A3', 'D4', 'F#4']), 'G': ('G2', ['G3', 'B3', 'D4']), 'A': ('A2', ['A3', 'C#4', 'E4']), 'Bm': ('B1', ['F#3', 'B3', 'D4']), 'Em': ('E2', ['G3', 'B3', 'E4'])}
FIF = {'D2': 'A2', 'G2': 'D2', 'A2': 'E2', 'B1': 'F#2', 'E2': 'B1'}
def beat(i, c, w=1., q0=0, q1=4):   # one bar: bass on one and three, a ukulele off the beat, clicks on two and four
    b, ch = CH[c]
    for q in range(q0, q1):
        t = (i * 4 + q) * B
        if q % 2 == 0: bass(t, b if q == 0 else FIF[b], .8 * w, .5); kick(t, .75 * w)
        else: snap(t, .42 * w)
        strum(t + B / 2, ch, .3 * w, q % 2 == 1, .28); shaker(t, .3 * w); shaker(t + B / 2, .46 * w)
def line(i, ns, v=.55, f=kal):
    for q, n in ns: f(i * BAR + q * B, n, v)
M1 = [(0, 'D5'), (.5, 'F#5'), (1, 'A5'), (2, 'F#5'), (2.5, 'E5'), (3, 'D5')]; M2 = [(0, 'B4'), (.5, 'D5'), (1, 'G5'), (2, 'F#5'), (3, 'E5')]; M3 = [(0, 'C#5'), (.5, 'E5'), (1, 'A5'), (2, 'G5'), (2.5, 'E5'), (3, 'C#5')]
STEPS = ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'C#6', 'D6', 'E6', 'F#6']   # seventeen steps, seventeen notes
# 0 s: the dare
beat(0, 'D'); line(0, M1); beat(1, 'G', q1=2); line(1, M2[:3])
# 2.7 s: the hill. The notes climb while the counter runs
for q in range(2, 4): bass((4 + q) * B, 'A2', .7, .4); shaker((4 + q) * B, .4)
beat(2, 'D', .8); [kal(4.34 + k * .0925, n, .26 + .02 * k) for k, n in enumerate(STEPS)]; beat(3, 'A', .9, q1=2); kick(5.86, .9); glock(5.86, 'D6', .35); glock(5.96, 'A6', .25)
# 6.6 s: Thaipusam. No drums: a low hum, and one bell for each pair of lamps
pad(3.62 * BAR, 3.7, ['D3', 'A3', 'D4', 'F#4'], .75); [glock(7.0 + k * .17, n, .2) for k, n in enumerate(('D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6'))]; [bass(6.7 + k * 1.8, 'D2', .55, 1.4) for k in range(2)]
# 10.8 s: the law, on tiptoe
for q in range(5): bass((24 + q) * B, ('D2', 'A2')[q % 2], .7, .25); tick((24 + q) * B, .3, q % 2 == 1); tick((24.5 + q) * B, .2)
for t, n in ((11.2, 'A4'), (11.5, 'B4'), (11.8, 'C#5')): mar(t, n, .5)
kick(12.05, .9); bass(12.05, 'D2', .8, .5); [tom(13.4 + k * .11, 120 + 14 * k, .3) for k in range(5)]; kick(13.95, 1.1); tom(13.95, 90, .8); beat(8, 'D', .8, q1=2)
# 15.5 s: seventeen steps
[mar(15.72 + k * .093, n, .5 + .012 * k, .3 + .025 * k) for k, n in enumerate(STEPS)]; [kick(8.5 * BAR + q * B, .5) for q in range(1, 5)]; beat(9, 'G', q0=2); line(9, [(2.6, 'D6'), (3.1, 'A5'), (3.4, 'D6')])
# 18.7 s: sixteen floors, one chord note a floor
[(mar(18.7 + k * .104, n, .5, .7), bass(18.7 + k * .104, 'D2', .35, .1) if k % 4 == 0 else None) for k, n in enumerate(('D4', 'F#4', 'A4', 'D5', 'G4', 'B4', 'D5', 'G5', 'A4', 'C#5', 'E5', 'A5', 'D5', 'F#5', 'A5', 'D6'))]
kick(20.64, 1.); beat(11, 'D', q0=2); glock(20.64, 'D6', .36); [kal(21.04 + k * .11, n, .4) for k, n in enumerate(('A5', 'F#5', 'D5'))]
# 22 s: the staircase; at 24.24 the lift gives up, and so does the band for a moment
beat(12, 'Bm', .8, q0=1); line(12, [(1, 'D5'), (2, 'C#5'), (3, 'B4')]); beat(13, 'G', .8, q1=2); [mar(24.24 + k * .13, n, .5) for k, n in enumerate(('F#4', 'F4', 'E4', 'D#4'))]; bass(24.24, 'D2', .8, .8); [tick(24.8 + k * .22, .3, k % 2 == 1) for k in range(5)]
# 26 s: two checks
beat(14, 'G', .7, q0=2); beat(15, 'D', .8); line(15, M1, .4); [mar(28.62 + k * .085, n, .4) for k, n in enumerate(('A5', 'G5', 'F#5', 'E5', 'D5', 'C#5', 'B4', 'A4'))]; kick(29.3, .9); glock(29.5, 'A5', .3); glock(29.6, 'D6', .34)
beat(17, 'A', .8, q1=2); [tom(30.87 + k * .083, 190 - 24 * k, .5) for k in range(4)]; glock(31.24, 'A5', .3); glock(31.34, 'D6', .34)
# 31.7 s: the train
for k in range(9): shaker(31.95 + k * .24 + (k % 2) * .06, .5); tick(31.95 + k * .24 + (k % 2) * .06, .22, True)
beat(18, 'G', .9); line(18, M2, .45); beat(19, 'A', .9, q1=2); line(19, M3[:3], .5); kick(34.76, .8); glock(34.76, 'A5', .3)
# 35.3 s: the ask
beat(20, 'D', 1.05); line(20, M1, .55); beat(21, 'G', 1.); line(21, M2, .5); [mar(35.82 + k * .09, n, .5) for k, n in enumerate(('D5', 'F#5', 'A5', 'D6'))]
# 39 s: Thaipusam again, the same hum and bells; then a run into the first bar
pad(39.0, 2.7, ['D3', 'A3', 'D4', 'F#4'], .8); bass(39.1, 'D2', .55, 1.4); [glock(39.4 + k * .3, n, .22) for k, n in enumerate(('D5', 'F#5', 'A5', 'D6', 'A5', 'B5', 'D6'))]
[kal(42.3 + k * .1125, n, .3 + .03 * k) for k, n in enumerate(('A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'))]; [snap(42.75 + k * .1125, .2 + .06 * k) for k in range(4)]
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(24)], 'seam', float(np.abs(out[-1] - out[0]).max()))
