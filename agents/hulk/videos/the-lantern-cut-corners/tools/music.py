#!/usr/bin/env python3
"""Original 32.9 s bed: upright bass, nylon guitar, marimba, kalimba, finger snaps, in G. 14 bars, tails wrap so the film loops; the whole band opens up when the lantern lights.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 32.9; BAR = DUR / 14; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(33); R = Path(__file__).resolve().parent.parent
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
CH = {'G': ('G2', ['G3', 'B3', 'D4', 'G4', 'B4']), 'Em': ('E2', ['G3', 'B3', 'E4', 'G4', 'B4']), 'C': ('C2', ['G3', 'C4', 'E4', 'G4', 'C5']), 'D': ('D2', ['F#3', 'A3', 'D4', 'F#4', 'A4']), 'Am': ('A2', ['E3', 'A3', 'C4', 'E4', 'A4'])}
FIF = {'G2': 'D2', 'E2': 'B2', 'C2': 'G2', 'D2': 'A2', 'A2': 'E2'}
def rim(t, v): n = int(.06 * SR); q = np.arange(n) / SR; put('perc', t, (np.sin(2 * np.pi * 1780 * q) * np.exp(-q * 95) + .4 * filt(rng.standard_normal(n), 2600, 'high') * np.exp(-q * 160)) * v, .38)
def groove(i, c, w=1., lead=None, drums=True, chop=(.5, 1.5, 2.5, 3.5)):   # upright bass walks, a nylon guitar answers off the beat, mallets on top
    t = i * BAR; b, ch = CH[c]
    for q in chop: strum(t + q * B, ch[:4], .32 * w, False, .26)
    for q, n in ((0, b), (1, FIF[b]), (2, b), (3, FIF[b]), (3.5, b)): bass(t + q * B, n, (.92 if q in (0, 2) else .6) * w, .42)
    if drums:
        for q in range(8): shaker(t + q * B / 2, (.42 if q % 2 else .2) * w)
        for q in (1, 3): snap(t + q * B, .46 * w); rim(t + q * B, .26 * w)
        for q in (0, 2, 2.5): kick(t + q * B, (.8 if q != 2.5 else .4) * w)
    for q, n in lead or []: mar(t + q * B, n, .62 * w)
M1 = [(0, 'D5'), (.5, 'E5'), (1, 'G5'), (1.5, 'E5'), (2.5, 'D5'), (3, 'B4')]; M2 = [(0, 'G5'), (.5, 'A5'), (1, 'B5'), (2, 'A5'), (2.5, 'G5'), (3, 'E5')]; M3 = [(0, 'E5'), (1, 'D5'), (1.5, 'B4'), (2, 'D5'), (3, 'G5')]; M4 = [(0, 'A5'), (.5, 'G5'), (1.5, 'E5'), (2, 'D5'), (3, 'E5'), (3.5, 'F#5')]
# bar 0: tiptoe, one low note a beat, and room for the scissors
for q, n in ((0, 'G2'), (1, 'D3'), (2, 'G2'), (3, 'F#2')): bass(q * B, n, .85, .34)
for q, n in ((.5, 'G3'), (1.5, 'B3'), (2.5, 'D4'), (3.5, 'F#4')): pluck(q * B, n, .55, .35 + .08 * q, .3)
for q in range(8): shaker(q * B / 2, .2)
# bar 1: it has eight. The band is in
groove(1, 'G', 1.05, [(0, 'G5'), (.5, 'B5'), (1, 'D6'), (2, 'B5'), (3, 'G5')]); groove(2, 'Em', .95, M1); groove(3, 'C', .95, M3)
# bars 4 and 5: the breeze. Drums stop, a held chord and a run of kalimba that drifts from left to right
for b, c in ((4, 'G'), (5, 'D')):
    t = b * BAR; pad(t - .1, BAR, CH[c][1][:4], .8); bass(t, CH[c][0], .8, 1.8)
    for q in range(16): kal(t + q * B / 4, (['G4', 'B4', 'D5', 'G5', 'A5', 'G5', 'D5', 'B4'] if c == 'G' else ['F#4', 'A4', 'D5', 'E5', 'F#5', 'E5', 'D5', 'A4'])[q % 8], .3 + .05 * np.sin(q), .15 + .7 * ((b - 4) * 16 + q) / 32)
    if b == 5: [shaker(t + q * B / 2, .26) for q in range(8)]
# bar 6: number nine opens his gate
groove(6, 'Em', .8, [(0, 'E5'), (1, 'G5'), (1.5, 'E5'), (2.5, 'B4'), (3, 'D5')], True, (1.5, 3.5))
# bars 7 and 8: level by level. The same figure climbs, the kick is on every beat
for b, c in ((7, 'C'), (8, 'D')):
    groove(b, c, .95 if b == 7 else 1.05); t = b * BAR
    for q in range(8): kal(t + q * B / 2, ['E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'F#4', 'A4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6'][(b - 7) * 8 + q], .4 + .02 * q, .3 + .05 * q)
    for q in (1, 3): kick(t + q * B, .5)
# bar 9: the pieces come back. Almost nothing, and a rising question
t = 9 * BAR; bass(t, 'A2', .8, 1.)
for q, n in ((.5, 'A3'), (1, 'C4'), (1.5, 'E4'), (2, 'A4'), (2.5, 'C5'), (3, 'D5'), (3.25, 'E5'), (3.5, 'F#5'), (3.75, 'A5')): pluck(t + q * B, n, .42 + .03 * q, .2 + .16 * q, .4)
for q in (2, 2.5, 3, 3.25, 3.5, 3.75): shaker(t + q * B, .2 + .06 * q)
# the light comes on at 23.76: everything opens on that moment, then the band walks home
L = 23.78; pad(L - .05, BAR * 1.6, ['G3', 'D4', 'B4', 'D5'], 1.15); bass(L, 'G2', 1., 2.); kick(L, .9)
for q, n in enumerate(('G4', 'B4', 'D5', 'G5', 'B5', 'D6')): glock(L + q * .045, n, .3 - .02 * q, .3 + .08 * q)
for q, n in ((1.25, 'D5'), (2, 'E5'), (2.75, 'G5'), (3.25, 'A5')): kal(10 * BAR + q * B + .3, n, .42)
groove(11, 'C', .85, M3); groove(12, 'D', .9, M4); groove(13, 'G', .95, [(0, 'G5'), (1, 'D5'), (2, 'E5')], True, (.5, 1.5))
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(14)], 'seam', float(np.abs(out[-1] - out[0]).max()))
