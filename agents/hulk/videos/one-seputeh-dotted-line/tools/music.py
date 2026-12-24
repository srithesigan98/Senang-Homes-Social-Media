#!/usr/bin/env python3
"""Original 34.9 s bed: plucked nylon strings, marimba, plucked bass, shaker and finger snaps in G. 16 bars, tails wrap so the film loops.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 34.9; BAR = DUR / 16; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(8); R = Path(__file__).resolve().parent.parent
NM = {'C#': 1, 'D#': 3, 'F#': 6} | dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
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
CH = {'G': ('G2', ['G3', 'B3', 'D4', 'G4', 'B4']), 'Em': ('E2', ['G3', 'B3', 'E4', 'G4', 'D5']), 'C': ('C2', ['G3', 'C4', 'E4', 'G4', 'B4']), 'D': ('D2', ['F#3', 'A3', 'D4', 'F#4', 'C5']), 'Am': ('A2', ['A3', 'C4', 'E4', 'G4', 'C5'])}
def groove(i, c, w=1., lead=None, drums=True):   # strums on 1, the and of 2, 3 and the and of 4; bass walks root, fifth
    t = i * BAR; b, ch = CH[c]; fifth = {'G2': 'D2', 'E2': 'B2', 'C2': 'G2', 'D2': 'A2', 'A2': 'E2'}[b]
    for q, u in ((0, 0), (1, 1), (1.5, 1), (2.5, 0), (3, 1), (3.5, 1)): strum(t + q * B, ch, (.34 if u else .46) * w, bool(u))
    for q, n in ((0, b), (1.5, b), (2, fifth), (3.5, b)): bass(t + q * B, n, (.9 if q == 0 else .62) * w)
    if drums:
        for q in range(8): shaker(t + q * B / 2, (.5 if q % 2 else .26) * w)
        for q in (1, 3): snap(t + q * B, .55 * w)
        for q in (0, 2, 2.5): kick(t + q * B, (.8 if q != 2.5 else .45) * w)
    for q, n in lead or []: mar(t + q * B, n, .62 * w, .62)
L1 = [(0, 'D5'), (.5, 'E5'), (1, 'G5'), (2, 'B5'), (3, 'A5')]; L2 = [(0, 'G5'), (1, 'E5'), (2.5, 'D5'), (3, 'E5')]
groove(0, 'G', 1., L1); groove(1, 'Em', .95, L2); groove(2, 'C', .92); groove(3, 'D', .95, [(0, 'A5'), (1.5, 'F#5'), (3, 'D5')]); groove(4, 'G', .95); groove(5, 'Em', .9, [(0, 'B5'), (1, 'G5'), (2, 'E5')])
# bar 6: the tug of war. Two notes pull back and forth, nothing else moves
for q in range(8): n = ('D4', 'D#4', 'D4', 'C#4')[q % 4]; pluck((24 + q / 2) * B, n, .5, .25 if q % 2 else .75, .3); bass((24 + q / 2) * B, 'D2', .34 if q % 2 else .5, .25)
# bar 7: the door opens
t = 7 * BAR; pad(t - .12, BAR, ['C3', 'G3', 'E4', 'B4', 'D5'], .85); bass(t, 'C2', .9, 2.)
for q, n in enumerate(['C4', 'E4', 'G4', 'B4', 'D5', 'E5', 'G5', 'B5']): pluck(t + q * B / 2, n, .42, .25 + .07 * q, 1.4)
groove(8, 'G', 1.05, L1); groove(9, 'Em', 1., L2)
# bar 10: held breath while the halves slide home
t = 10 * BAR; pad(t, BAR - .2, ['C3', 'G3', 'E4', 'B4'], .55); bass(t, 'C2', .8, 1.8); strum(t + 1.4 * B, CH['C'][1], .5)
for q in (2, 2.5, 3, 3.5): shaker(t + q * B, .45); mar(t + q * B, ('E5', 'G5', 'A5', 'B5')[int(q * 2 - 4)], .4)
groove(11, 'D', .95); groove(12, 'G', 1.05, L1); groove(13, 'Em', 1., [(0, 'G5'), (1.5, 'E5'), (3, 'D5')]); groove(14, 'C', 1.05, [(0, 'E5'), (1, 'G5'), (2, 'B5'), (3, 'G5')]); groove(15, 'D', 1.05, [(0, 'A5'), (1, 'F#5'), (2, 'A5'), (3, 'C6')])
for q in range(4): snap((62 + q / 2) * B, .26 + .1 * q)   # pickup into bar one: the loop
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
for v in ('vo07', 'vo11'):   # and steps right back for the word that matters: "dual-key"
    for w in json.loads((R / f'assets/vo/{v}.words.json').read_text()):
        if 'dual' in w['text']: g[int((vo[v] + w['start'] - .08) * SR):int((vo[v] + w['end'] + .05) * SR)] = .22
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(16)], 'seam', float(np.abs(out[-1] - out[0]).max()))
