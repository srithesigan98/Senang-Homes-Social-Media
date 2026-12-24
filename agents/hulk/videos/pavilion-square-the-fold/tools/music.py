#!/usr/bin/env python3
"""Original 33.2 s bed: marimba, plucked bass, shaker and a small glockenspiel in F. 16 bars, tails wrap so the film loops.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 33.2; BAR = DUR / 16; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(4); R = Path(__file__).resolve().parent.parent
NM = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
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
CH = {'F': ('F2', ['A3', 'C4', 'F4', 'A4']), 'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'Bb': ('Bb1', ['Bb3', 'D4', 'F4', 'A4']), 'C': ('C2', ['G3', 'C4', 'E4', 'Bb4']), 'Gm': ('G2', ['Bb3', 'D4', 'G4', 'A4']), 'Db': ('Db2', ['Ab3', 'Db4', 'F4', 'C5'])}
RIFF = [(0, 0), (.75, 2), (1.5, 1), (2, 3), (2.75, 2), (3.5, 1)]   # beat, chord tone: a light, hopping figure
def groove(i, c, w=1., lead=None, drums=True):
    t = i * BAR; b, ch = CH[c]
    for q, k in RIFF: mar(t + q * B, ch[k], (.62 if q in (0, 2) else .46) * w, .36 + .07 * k)
    for q, o in ((0, 0), (1.5, 0), (2.5, 7), (3.5, 0)): bass(t + q * B, b if not o else b, (.85 if q == 0 else .6) * w)
    if drums:
        for q in range(8): shaker(t + q * B / 2, (.55 if q % 2 else .3) * w)
        for q in (1, 3): snap(t + q * B, .5 * w)
        for q in (0, 2.5): kick(t + q * B, .8 * w)
    for q, n in lead or []: glock(t + q * B, n, .26 * w)
groove(0, 'F', .95, [(0, 'C6'), (1.5, 'A5'), (2.5, 'F5')]); groove(1, 'Dm', .9); groove(2, 'Bb', .95, [(0, 'D6'), (1.5, 'Bb5'), (2.5, 'F5')]); groove(3, 'C', 1.); groove(4, 'F', 1.05, [(1.4, 'F6'), (1.4, 'C6'), (1.4, 'A5')])
# bars 5-6: the strange part. The floor drops out: one low note, a high held breath, a few odd plucks
t = 5 * BAR; bass(t, 'Db2', .9, 2.2); pad(t, 2 * BAR - .3, ['Db3', 'Ab3', 'F4', 'C5'], .5)
for q, n in ((.5, 'Ab4'), (1.25, 'F4'), (2, 'C5')): mar(t + q * B, n, .5)
for q in range(8): mar(6 * BAR + q * B / 2, ['Db4', 'F4', 'Ab4', 'C5', 'Eb5', 'F5', 'Ab5', 'C6'][q], .28 + .035 * q, .3 + .05 * q)   # climbing with the floors
bass(6 * BAR, 'Db2', .6, 2.)
# bars 7-8: folding. Plucks only, one per crease
for i, c in ((7, 'Gm'), (8, 'C')):
    b, ch = CH[c]
    for q, k in ((0, 0), (1, 2), (2, 1), (3, 3)): mar((i * 4 + q) * B, ch[k], .52, .35 + .1 * k); shaker((i * 4 + q + .5) * B, .35)
    bass(i * BAR, b, .7); bass((i * 4 + 2) * B, b, .5)
# bar 9: the view opens
t = 9 * BAR; pad(t - .1, BAR, ['Bb2', 'F3', 'D4', 'A4', 'C5'], .85); bass(t, 'Bb1', .9, 2.)
for q, n in ((0, 'D6'), (1, 'F6'), (2, 'A5'), (3, 'C6')): glock(t + q * B, n, .3)
for q in range(8): mar(t + q * B / 2, ['Bb3', 'D4', 'F4', 'A4', 'C5', 'A4', 'F4', 'D4'][q], .36)
groove(10, 'F', 1., [(0, 'C6'), (1.5, 'A5'), (2.5, 'F5')]); groove(11, 'Dm', .95); groove(12, 'Bb', 1., [(0, 'D6'), (1.5, 'Bb5'), (2.5, 'F5')]); groove(13, 'C', 1.)
groove(14, 'Bb', 1.05, [(0, 'F6'), (2, 'D6')]); groove(15, 'C', 1.05, [(0, 'E6'), (1, 'G5'), (2, 'C6'), (3, 'E6')])
for q in range(4): snap((62 + q / 2) * B, .28 + .1 * q)   # pickup into bar one: the loop
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(16)], 'seam', float(np.abs(out[-1] - out[0]).max()))
