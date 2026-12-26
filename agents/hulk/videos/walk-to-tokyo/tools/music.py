#!/usr/bin/env python3
"""Original 40.7 s bed in G: 20 bars of four at 118 beats a minute, swung, tails wrap so the film loops.
A melodica that likes walking, a ukulele, a double bass, finger snaps. A brush shuffle for the train, long chords for the plane, four plucked bars for Tokyo, a clock for the timed walk.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 40.7; BAR = DUR / 20; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(420); R = Path(__file__).resolve().parent.parent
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
def mel(t, n, beats, v):   # a melodica: a small reed, a little breath, a late vibrato
    f = hz(n); d = beats * B; q = np.arange(int((d + .1) * SR)) / SR; vib = 1 + .006 * np.sin(2 * np.pi * 5.1 * q) * np.clip((q - .2) / .25, 0, 1); ph = 2 * np.pi * np.cumsum(f * vib * (1 - .02 * np.exp(-q * 45))) / SR
    x = sum(np.sin(h * ph) * a for h, a in ((1, 1), (2, .42), (3, .55), (4, .2), (5, .26), (7, .1))) + filt(rng.standard_normal(len(q)), [1500, 5000], 'band') * .05
    put('wh', t, filt(x, 3400) * np.minimum(1, q / .022) * np.clip((d + .08 - q) / .08, 0, 1) * (1 - .25 * np.clip(q / max(d, .01), 0, 1)) * v * .62, .56, .005)
def koto(t, n, v, pan=.45): pluck(t, n, v, pan, 1.6, .9975); pluck(t + .012, n[:-1] + str(int(n[-1]) + 1), v * .25, pan, .7, .99)
CH = {'G': ('G2', ['B3', 'D4', 'G4', 'B4']), 'Em': ('E2', ['B3', 'E4', 'G4', 'B4']), 'C': ('C2', ['G3', 'C4', 'E4', 'C5']), 'D': ('D2', ['A3', 'D4', 'F#4', 'C5']), 'Am': ('A1', ['A3', 'C4', 'E4', 'A4']), 'B': ('B1', ['A3', 'B3', 'D#4', 'F#4'])}
FIF = {'G2': 'D2', 'E2': 'B1', 'C2': 'G2', 'D2': 'A1', 'A1': 'E2', 'B1': 'F#2'}
def beat(i, c, w=1., b0=0, b1=4, uke=True):   # one bar: walking bass, ukulele off the beat, finger snaps
    t = i * BAR; b, ch = CH[c]
    for q in range(b0, b1):
        if q % 2 == 0: bass(t + q * B, b if q == 0 else FIF[b], .85 * w, .5); kick(t + q * B, .6 * w)
        else: snap(t + q * B, .5 * w)
        if uke: strum(t + q * B, ch, .3 * w, False, .3); strum(t + (q + .64) * B, ch, .22 * w, True, .22)
        shaker(t + q * B, .26 * w); shaker(t + (q + .64) * B, .4 * w)
def tune(i, ns, v=.3, inst='m'):   # (beat, length, note), swung
    for q, d, n in ns:
        q_ = int(q) + (.64 if q % 1 else 0)
        mel(i * BAR + q_ * B, n, d * .9, v) if inst == 'm' else (kal(i * BAR + q_ * B, n, v), glock(i * BAR + q_ * B, n[:-1] + str(int(n[-1]) + 1), v * .4))
W1 = [(0, .5, 'D5'), (.5, .5, 'B4'), (1, .5, 'D5'), (1.5, .5, 'E5'), (2, 1, 'G5'), (3, 1, 'E5')]; W2 = [(0, .5, 'D5'), (.5, .5, 'B4'), (1, 1, 'G4'), (2, .5, 'A4'), (2.5, .5, 'B4'), (3, 1, 'E4')]
W3 = [(0, .5, 'E5'), (.5, .5, 'C5'), (1, .5, 'E5'), (1.5, .5, 'G5'), (2, .5, 'F#5'), (2.5, .5, 'E5'), (3, 1, 'D5')]; W4 = [(0, 1, 'B4'), (1, 1, 'G4'), (2, 1.6, 'G5')]
# 0 s: the front door, and off we go
beat(0, 'G'); tune(0, W1, .32); beat(1, 'Em', b1=3); tune(1, W2[:5], .3); [tom(1 * BAR + (3 + q * .33) * B, 200 - 22 * q, .4) for q in range(3)]
# 4 s: 420 metres, one step at a time, going up
for q in range(4): b_ = ('C2', 'D2', 'E2', 'F#2')[q]; bass(2 * BAR + q * B, b_, .8, .4); kick(2 * BAR + q * B, .5); snap(2 * BAR + (q + .64) * B, .3 + .05 * q); strum(2 * BAR + q * B, CH[('C', 'D', 'Em', 'D')[q]][1], .3, False, .3); shaker(2 * BAR + (q + .64) * B, .4)
tune(2, [(q * .5, .5, n) for q, n in enumerate(('G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5'))], .28, 'k')
# 6.1 s: bridges, a walkway, the station
beat(3, 'G'); tune(3, W1, .28); beat(4, 'C', b1=2); beat(4, 'D', b0=2, b1=3); bass(4 * BAR + 2 * B, 'D2', .7, .5); tune(4, W3, .28); strum(4.62 * BAR, ['A3', 'D4', 'F#4', 'A4', 'D5'], .4, False, .8); kick(4.62 * BAR, 1.)
# 10.2 s: wheels (it rolls), wings (it lifts)
beat(5, 'Em', .9, b1=3); tune(5, W2, .24); [bass((5.75 + q * .0625) * BAR, ('E2', 'F#2', 'G2', 'A2')[q], .6, .18) for q in range(4)]
beat(6, 'C', .9, b1=1); [glock((6.28 + q * .034) * BAR, n, .2 + .01 * q, .3 + .05 * q) for q, n in enumerate(('G4', 'C5', 'D5', 'E5', 'G5', 'C6', 'D6', 'E6'))]; pad(6.25 * BAR, .5 * BAR, ['C4', 'E4', 'G4'], .4); kick(6.64 * BAR, .9); beat(6, 'D', .8, b0=3)
beat(7, 'G', .95); tune(7, [(0, .5, 'B4'), (.5, .5, 'D5'), (1, 1, 'G5'), (2, .5, 'F#5'), (2.5, .5, 'E5'), (3, 1, 'D5')], .27)
# 16.3 s: the train. Brushes, a chugging bass, a sleepy tune
for i, c in ((8, 'G'), (9, 'C')):
    b, ch = CH[c]
    for q in range(8 if i == 8 else 4):
        t = i * BAR + q * B / 2; bass(t, b if q % 4 < 2 else FIF[b], .6, .2); shaker(t, .5 if q % 2 else .3); shaker(t + B * .25, .24); hat(t + B / 4, .16)
        if q % 2: snap(t, .34); strum(t, ch, .22, True, .18)
tune(8, [(0, 1.5, 'D5'), (1.5, .5, 'E5'), (2, 1.8, 'B4')], .2, 'k'); tune(9, [(0, 1, 'E5'), (1, .8, 'C5')], .2, 'k')
# 19.35 s: up
kick(9.51 * BAR, 1.); bass(9.51 * BAR, 'C2', .9, 1.); pad(9.5 * BAR, .8 * BAR, ['G3', 'C4', 'E4', 'G4'], .75); pad(10.25 * BAR, .5 * BAR, ['A3', 'D4', 'F#4', 'A4'], .75); [glock((9.52 + q * .05) * BAR, n, .24, .3 + .04 * q) for q, n in enumerate(('C5', 'E5', 'G5', 'B5', 'C6', 'E6', 'G6'))]
for q, d, n in ((0, 1.4, 'G5'), (1.5, .5, 'E5'), (2, 1.4, 'A5')): mel((9.75 + q / 4) * BAR, n, d, .3)
for q in range(6): shaker((10.2 + q * .1) * BAR, .2 + .06 * q)
[tom((10.62 + q * .05) * BAR, 230 - 26 * q, .42) for q in range(3)]
# 22 s: Tokyo, on plucked strings, five notes only. Then everybody looks down
kick(10.8 * BAR, 1.); [koto((10.8 + q * .036) * BAR, n, .4, .25 + .08 * q) for q, n in enumerate(('E4', 'G4', 'A4', 'B4', 'D5', 'E5'))]
for q, n in ((0, 'E5'), (.5, 'D5'), (.75, 'B4'), (1, 'A4')): koto((11 + q / 4) * BAR, n, .42)
bass(11 * BAR, 'E2', .7, .6); koto(11.29 * BAR, 'E3', .5, .5); koto(11.44 * BAR, 'B2', .5, .5); tom(11.29 * BAR, 90, .4); koto(11.6 * BAR, 'Bb3' if False else 'A3', .3, .6)
# 24.4 s: the towers. The tune, properly
kick(11.98 * BAR, 1.); beat(12, 'G', 1.05); tune(12, W1, .33); pad(12 * BAR, BAR, ['G3', 'D4', 'B4'], .4)
for q in range(8): n = ('C2', 'C2', 'D2', 'D2', 'E2', 'E2', 'F#2', 'F#2')[q]; bass((13 + q / 8) * BAR, n, .62 + .03 * q, .22); shaker((13 + q / 8) * BAR + B * .25, .3 + .05 * q); snap((13 + q / 8) * BAR, .16 + .04 * q); pluck((13 + q / 8) * BAR, ('G3', 'C4', 'A3', 'D4', 'B3', 'E4', 'C4', 'F#4')[q], .4)
tune(13, W3, .27); beat(14, 'G', b1=1); strum(14 * BAR, ['B3', 'D4', 'G4', 'B4', 'D5'], .42, False, .7); kick(14.42 * BAR, 1.1); bass(14.42 * BAR, 'G2', 1., .9); strum(14.42 * BAR, CH['G'][1], .44, False, .9); [tom((14.62 + q * .06) * BAR, 180 + 18 * q, .36) for q in range(3)]
# 30 s: time the walk yourself. A clock, and patience
beat(14, 'D', .8, b0=3); beat(15, 'Em', .85); tune(15, W2, .22)
for i in (15, 16):
    for q in range(8): put('perc', (i + q / 8) * BAR, tone(2100 if q % 2 else 1650, .06, [(1, .5, 70, 0), (2.3, .2, 90, 0)]), .6)
beat(16, 'C', .9, b1=2); beat(16, 'D', .9, b0=2); bass(16 * BAR + 2 * B, 'D2', .7, .5); tune(16, W3, .24)
# 34.6 s: the ask
beat(17, 'G'); tune(17, W1, .28); tune(17, W1, .14, 'k'); beat(18, 'C', b1=2); beat(18, 'G', b0=2, b1=3); tune(18, W4, .28); kick(18.12 * BAR, .8); pad(17 * BAR, 1.6 * BAR, ['G3', 'B3', 'D4'], .28)
# 38 s: passport, suitcase ... shoes? A stop, two low plucks, and round again
for q, n in ((18.8, 'D4'), (19.07, 'E4')): pluck(q * BAR, n, .4, .4); snap(q * BAR, .34); bass(q * BAR, 'D2', .5, .4)
koto(19.67 * BAR, "F3", .5, .5); koto(19.72 * BAR, "E3", .45, .5); tom(19.67 * BAR, 84, .4)
for q in range(6): pluck((19.7 + q * .048) * BAR, ('A3', 'C4', 'D4', 'F#4', 'A4', 'C5')[q], .34 + .03 * q, .3 + .06 * q, .7); snap((19.7 + q * .048) * BAR, .12 + .05 * q)
bass(19.7 * BAR, 'D2', .8, .6)
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['wh'] * .7 + bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['wh'] * .5 + bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(20)], 'seam', float(np.abs(out[-1] - out[0]).max()))
