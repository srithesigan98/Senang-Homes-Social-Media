#!/usr/bin/env python3
"""Original 37.2 s bed in F: 18 bars of four at 116 beats a minute, swung, tails wrap so the film loops.
A ukulele, a double bass, finger snaps, and somebody whistling on the landing. A music box for the long night, a little bossa for the pool.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 37.2; BAR = DUR / 18; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(110); R = Path(__file__).resolve().parent.parent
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
CH = {'F': ('F2', ['A3', 'C4', 'F4', 'A4']), 'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'Bb': ('Bb1', ['Bb3', 'D4', 'F4', 'Bb4']), 'C': ('C2', ['G3', 'C4', 'E4', 'Bb4']), 'Am': ('A1', ['A3', 'C4', 'E4', 'A4']), 'Gm': ('G2', ['Bb3', 'D4', 'G4', 'Bb4']), 'A': ('A1', ['A3', 'C#4', 'E4', 'G4'])}
FIF = {'F2': 'C2', 'D2': 'A1', 'Bb1': 'F2', 'C2': 'G2', 'A1': 'E2', 'G2': 'D2'}
def beat(i, c, w=1., b0=0, b1=4, uke=True, half=False):   # one bar: walking bass, ukulele off the beat, finger snaps
    t = i * BAR; b, ch = CH[c]
    for q in range(b0, b1):
        if q % 2 == 0: bass(t + q * B, b if q == 0 else FIF[b], .85 * w, .5); kick(t + q * B, .6 * w)
        elif not half: snap(t + q * B, .5 * w)
        if uke: strum(t + q * B, ch, .3 * w, False, .3); strum(t + (q + .64) * B, ch, .22 * w, True, .22)
        shaker(t + q * B, .26 * w); shaker(t + (q + .64) * B, .4 * w)
def tune(i, ns, v=.3, inst='wh'):   # (beat, length, note), swung
    for q, d, n in ns:
        q_ = int(q) + (.64 if q % 1 else 0)
        whistle(i * BAR + q_ * B, n, d * .92, v) if inst == 'wh' else (kal(i * BAR + q_ * B, n, v), glock(i * BAR + q_ * B, n[:-1] + str(int(n[-1]) + 1), v * .4))
H1 = [(0, 1, 'C5'), (1, .5, 'F5'), (1.5, .5, 'G5'), (2, 1, 'A5'), (3, .5, 'F5'), (3.5, .5, 'A5')]; H2 = [(0, 1.5, 'G5'), (1.5, .5, 'F5'), (2, 1, 'D5'), (3, 1, 'F5')]; H3 = [(0, .5, 'D5'), (.5, .5, 'F5'), (1, 1, 'Bb5'), (2, .5, 'A5'), (2.5, .5, 'G5'), (3, 1, 'E5')]; H4 = [(0, 2, 'F5')]
# 0 s: everybody is home
beat(0, 'F'); tune(0, H1); beat(1, 'Dm'); tune(1, H2); [tom(1 * BAR + (3 + q * .33) * B, 200 - 20 * q, .4) for q in range(3)]
beat(2, 'Bb', b1=2); beat(2, 'C', b0=2); bass(2 * BAR + 2 * B, 'C2', .7, .5); tune(2, H3)
# 6.2 s: home. Then the big block, and the sums get heavier
beat(3, 'F', b1=2); tune(3, H4); tune(3, [(0, .5, 'A4'), (.5, .5, 'C5'), (1, .5, 'F5')], .3, 'k')
for q, n in ((2, 'D2'), (3, 'D2')): bass(3 * BAR + q * B, n, .85, .6); kick(3 * BAR + q * B, .7)
strum(3 * BAR + 2 * B, CH['Dm'][1], .3, False, .7); pluck(3 * BAR + 3.5 * B, 'A3', .4)
for q in range(8):
    n = ('D2', 'Eb2', 'E2', 'F2', 'F#2', 'G2', 'G#2' if False else 'Ab2', 'A2')[q]; bass(4 * BAR + q * B / 2, n, .7 + .03 * q, .3); snap(4 * BAR + (q + .5) * B / 2, .16 + .05 * q); tom(4 * BAR + q * B / 2, 110 + 12 * q, .4)
    whistle(4 * BAR + q * B / 2, ('D5', 'Eb5', 'E5', 'F5', 'F#5', 'G5', 'Ab5', 'A5')[q], .42, .13 + .012 * q)
# 10.3 s: night. A music box, nearly asleep
pad(5 * BAR - .1, BAR * 1.0, ['D3', 'A3', 'F4'], .5)
for q, n in ((0, 'A5'), (.75, 'F5'), (1.5, 'D5'), (2.4, 'A5')): glock(5 * BAR + q * B, n, .26)
kick(5 * BAR + 2.5 * B, .5)
# 12.4 s: the hand. Then the tune, properly, for the name
for q in range(4): snap(6 * BAR + (.6 + q * .33) * B, .2 + .08 * q); bass(6 * BAR + (.6 + q * .33) * B, ('C2', 'D2', 'E2', 'E2')[q], .6, .25)
kick(6.5 * BAR, 1.); t = 6.5; beat(t, 'F', 1.05, b1=4); tune(t, H1, .32); pad(t * BAR, BAR, ['F3', 'C4', 'A4'], .4)
beat(7.5, 'Bb', 1., b1=2); tune(7.5, [(0, .5, 'D5'), (.5, .5, 'F5'), (1, 1, 'Bb5')], .3)
# 15.95 s: one door at a time
for q in range(7): bass((7.75 + q * .125) * BAR, 'F2', .6 + .04 * q, .22); shaker((7.75 + q * .125) * BAR + B * .25, .3 + .05 * q); pluck((7.75 + q * .125) * BAR, ('F3', 'G3', 'A3', 'C4', 'D4', 'F4', 'G4')[q], .4)
strum(8.58 * BAR, ['A3', 'C4', 'F4', 'A4', 'C5'], .42, False, .9); kick(8.58 * BAR, 1.); bass(8.58 * BAR, 'F2', .9, .8)
# 18.6 s: the pool, a little bossa
for i, (c, m) in enumerate((('Bb', [(0, 1.5, 'D5'), (1.5, .5, 'F5'), (2, 1.5, 'A5'), (3.5, .5, 'G5')]), ('Am', [(0, 1, 'E5'), (1, .5, 'G5'), (1.5, .5, 'A5'), (2, 1, 'C6'), (3, 1, 'A5')]))):
    t = (9 + i) * BAR; b, ch = CH[c]
    for q in (0, 1.5, 2, 3.5): bass(t + q * B, b if q < 1.6 else FIF[b], .7, .4)
    for q in (0, .75, 1.5, 2.5, 3.25): strum(t + q * B, ch, .27, q % 1 != 0, .24)
    for q in range(8): shaker(t + q * B / 2, .28 if q % 2 else .42)
    snap(t + 1 * B, .3); snap(t + 2.5 * B, .3); tune(9 + i, m, .27)
# 22.7 s: and the land? A stop, and the answer
beat(11, 'Gm', .9, b1=1); snap(11 * BAR + B, .5); kick(11 * BAR + 1.55 * B, 1.); bass(11 * BAR + 1.55 * B, 'C2', .95, .7); strum(11 * BAR + 1.55 * B, CH['C'][1], .42, False, .8); [tom(11 * BAR + (3 + q * .33) * B, 170 + 20 * q, .4) for q in range(3)]
beat(12, 'F'); tune(12, H1, .28); beat(13, 'Dm'); tune(13, H2, .28)
# 28.9 s: the ask
beat(14, 'Bb', b1=2); beat(14, 'C', b0=2); bass(14 * BAR + 2 * B, 'C2', .7, .5); tune(14, H3, .28); tune(14, H3, .16, 'k'); pad(14 * BAR, BAR, ['Bb3', 'D4', 'F4'], .3)
beat(15, 'F', b1=3); tune(15, H4, .3); tune(15, [(0, .5, 'A4'), (.5, .5, 'C5'), (1, .5, 'F5')], .3, 'k'); kick(15.7 * BAR, .9); strum(15.7 * BAR, CH['F'][1], .4, False, .5)
# 33.1 s: door 111. Two low notes and a held breath
bass(16 * BAR, 'D2', .6, .5); bass(16.5 * BAR, 'C2', .6, .5)
strum(16.88 * BAR, ['Bb3', 'D4', 'F4', 'A4'], .4, False, .9); bass(16.88 * BAR, 'Bb1', .8, .7); kick(16.88 * BAR, .8); glock(16.88 * BAR, 'A5', .24); glock(16.98 * BAR, 'F5', .2)
# 36 s: the door, and the run back to the first bar
for q in range(8): pluck((17.42 + q * .07) * BAR, ('G3', 'Bb3', 'C4', 'E4', 'G4', 'Bb4', 'C5', 'E5')[q], .34 + .03 * q, .3 + .05 * q, .8); snap((17.42 + q * .07) * BAR, .1 + .05 * q)
bass(17.42 * BAR, 'C2', .8, .9); [tom((17.72 + q * .085) * BAR, 220 - 24 * q, .45) for q in range(3)]
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['wh'] * .7 + bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['wh'] * .5 + bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(18)], 'seam', float(np.abs(out[-1] - out[0]).max()))
