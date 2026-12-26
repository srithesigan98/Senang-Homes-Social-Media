#!/usr/bin/env python3
"""Original 43.2 s bed: 22 bars of four at 122 beats a minute, tails wrap so the film loops.
A koto and a bamboo knock at the hot spring (the old "in" scale: E F A B C), a walking bass and a melodica for Kuala Lumpur, glassy notes for the ice, slow drums for the sauna, a clock for the wait.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 43.2; BAR = DUR / 22; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(38); R = Path(__file__).resolve().parent.parent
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
def cl(t, n, beats, v, slide=0., pan=.5):   # a low clarinet: odd harmonics, a scoop into the note, a little swagger at the end of it
    f = hz(n); d = beats * B; q = np.arange(int((d + .1) * SR)) / SR; k = q / max(d, .01); vib = 1 + .008 * np.sin(2 * np.pi * 4.8 * q) * np.clip((q - .22) / .2, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib * (1 - .07 * np.exp(-q * 30)) * 2 ** (slide * np.clip((k - .5) / .5, 0, 1) / 12)) / SR
    x = sum(np.sin(h * ph) * a for h, a in ((1, 1), (2, .08), (3, .5), (4, .06), (5, .3), (7, .17), (9, .08))) + filt(rng.standard_normal(len(q)), [900, 3600], 'band') * .035
    put('wh', t, filt(x, 2600) * np.minimum(1, q / .018) * np.clip((d + .07 - q) / .07, 0, 1) * (1 - .3 * np.clip(k, 0, 1)) * v * .66, pan, .004)
CH = {'Am': ('A1', ['A3', 'C4', 'E4', 'A4']), 'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'E7': ('E2', ['G#3', 'D4', 'E4', 'B4']), 'F': ('F2', ['A3', 'C4', 'F4', 'A4']), 'G': ('G1', ['B3', 'D4', 'G4', 'B4']), 'C': ('C2', ['G3', 'C4', 'E4', 'G4'])}
STEP = {'A1': ('A2', 'G2', 'E2', 'G2'), 'D2': ('D2', 'F2', 'A2', 'F2'), 'E2': ('E2', 'D2', 'B1', 'G#1'), 'F2': ('F2', 'A2', 'C3', 'A2'), 'G1': ('G2', 'D2', 'B1', 'D2'), 'C2': ('C2', 'E2', 'G2', 'E2')}
at = lambda b: (int(b) + (.62 if abs(b % 1 - .5) < .01 else b % 1)) * B   # beats, swung
def walk(b0, b1, chords, w=1., st=True):   # bass on every beat, snaps on two and four
    for b in range(b0, b1):
        c = chords[((b - b0) // 4) % len(chords)]; r, ch = CH[c]; q = (b - b0) % 4; t = at(b); bass(t, STEP[r][q], .8 * w, .42); (kick(t, .55 * w) if q % 2 == 0 else snap(t, .5 * w)); shaker(at(b + .5), .32 * w); hat(t, .18 * w)
        if st: strum(at(b + .5), ch, .24 * w, bool(q % 2), .16)
def tune(b, ns, v=.3, f=mel):
    for q, d, n in ns: f(at(b + q), n, d * .86, v) if f in (cl, mel) else f(at(b + q), n, v)
def tonk(t, v): put('perc', t, tone(620, .22, [(1, 1, 26, 0), (2.42, .5, 38, 0), (4.1, .2, 60, 0)]) * v, .38)   # the bamboo that tips over
SPA = [(0, 'E4'), (1, 'F4'), (1.5, 'E4'), (2, 'B4'), (3, 'A4'), (4, 'C5'), (4.5, 'B4'), (5, 'A4'), (6, 'F4'), (7, 'E4')]
K1 = [(0, .5, 'A4'), (.5, .5, 'C5'), (1, 1, 'D5'), (2, .5, 'E5'), (2.5, .5, 'D5'), (3, 1, 'C5')]; K2 = [(0, .5, 'A4'), (.5, .5, 'G4'), (1, 1.6, 'A4'), (3, .5, 'E4'), (3.5, .5, 'G4')]; K3 = [(0, 1, 'F5'), (1, .5, 'E5'), (1.5, .5, 'C5'), (2, 1, 'D5'), (3, .5, 'B4'), (3.5, .5, 'G4')]; K4 = [(0, 1.5, 'C5'), (1.5, .5, 'D5'), (2, 1.8, 'E5')]
# 0 s: the hot spring. He quits
[koto(at(q), n, .5, .4 + .03 * (q % 4)) for q, n in SPA[:5]]; pad(0, 5.6, ['A3', 'E4', 'B4'], .42); tonk(at(0), .5); bass(0, 'A1', .7, 1.2); kick(1.62, .8); [koto(1.95 + i * .035, n, .34, .3 + .06 * i) for i, n in enumerate(('E4', 'F4', 'A4', 'B4', 'C5', 'E5'))]
# 2.5 s: the job
[koto(at(5.4 + q), n, .42) for q, n in ((0, 'A3'), (1.6, 'E4'), (2.6, 'F4'), (3.6, 'E4'))]; tonk(at(6), .5); bass(at(6), 'A1', .7, 1.); bass(at(8), 'F2', .7, 1.); tonk(at(9.5), .4); [kal(4.82 + i * .062, n, .24, .3 + .04 * i) for i, n in enumerate(('E4', 'F4', 'A4', 'B4', 'C5', 'E5', 'F5', 'A5', 'B5', 'C6', 'E6'))]; bass(at(11), 'E2', .7, .6)
# 6 s: Kuala Lumpur, on foot
walk(12, 18, ['Am', 'F'], 1.); tune(12, K1, .36); tune(12, K1, .12, kal); tune(16, [(0, .5, 'F5'), (.5, .5, 'E5'), (1, 1, 'C5')], .34); [tom((14.8 + q * .5) * B, 130 + 22 * q, .3) for q in range(5)]
# 9.1 s: the plans, on tiptoe
for q in range(5): t = at(18.5 + q * .5); pluck(t, ('A3', 'E4', 'C4', 'E4', 'B3')[q], .36, .4 + .03 * q, .22); (snap(t, .24) if q % 2 else bass(t, ('A2', 'G2', 'E2')[q // 2], .7, .3))
kick(10.7, 1.); pad(10.62, 1.5, ['A3', 'C4', 'E4', 'B4'], .85); [glock(10.72 + i * .09, n, .17, .3 + .05 * i) for i, n in enumerate(('E5', 'A5', 'B5', 'C6', 'E6'))]; bass(10.7, 'F2', .9, 1.)
# 12 s: thirty eight degrees
pad(12.05, 3.0, ['F3', 'C4', 'E4', 'A4'], .9); [koto(at(24.6 + q), n, .4) for q, n in ((0, 'E4'), (1, 'A4'), (1.5, 'B4'), (2.5, 'C5'), (4, 'B4'), (4.5, 'A4'), (5.4, 'E4'))]; bass(12.05, 'F2', .8, 1.4); bass(13.5, 'D2', .8, 1.2); bass(14.6, 'E2', .7, .8); tonk(13.32, .4)
# 15.3 s: three degrees
[glock(15.4 + i * .17, n, .2, .3 + .1 * (i % 5)) for i, n in enumerate(('B5', 'C6', 'B5', 'F6'))]; bass(15.4, 'E2', .6, .4); kick(16.4, 1.1); [pluck(16.42 + i * .045, n, .34, .5, .3) for i, n in enumerate(('E5', 'F5', 'A5', 'B5', 'C6'))]
[pluck(17.22 + i * .13, n, .24, .45, .16) for i, n in enumerate(('E4', 'F4') * 4)]; [glock(18.18 + i * .15, n, .24, .35 + .1 * i) for i, n in enumerate(('B5', 'C6', 'E6', 'F6'))]; bass(17.6, 'E2', .8, .6)
# 19 s: ninety, then salt
for i in range(4): tom(19.05 + i * .36, 96, .55); shaker(19.23 + i * .36, .26)
cl(19.1, 'E3', 2.6, .3, 3.); bass(19.05, 'E2', .8, 1.2)
for i in range(9): shaker(20.6 + i * .105, .26 + .02 * i)
cl(20.52, 'A3', .8, .26); cl(20.92, 'B3', .8, .26); bass(20.5, 'A1', .7, .5); bass(21., 'B1', .7, .5)
# 21.6 s: soup
for i, (n, b) in enumerate((('C5', 'C2'), ('B4', 'B1'), ('A4', 'A1'))): pluck(21.65 + i * .24, n, .44, .5, .3); bass(21.65 + i * .24, b, .7, .25)
kick(22.38, 1.1); strum(22.38, ['A3', 'C4', 'E4', 'A4', 'E5'], .42, False, .5); bass(22.38, 'A1', .9, .5)
# 23 s: Beverly. The tune, properly
kick(at(47), 1.1); walk(47, 57, ['F', 'C', 'G'], 1.05); tune(47, K3, .36); tune(47, K3, .13, kal); tune(51, K4, .34); tune(55, [(0, .5, 'D5'), (.5, .5, 'E5'), (1, .9, 'G5')], .34); pad(at(47), 3.6, ['A3', 'C4', 'F4'], .36)
# 28.1 s: the wait. A clock, a slow bass; then a bucket
for q in range(15): put('perc', at(57.2) + q * B / 2, tone(2100 if q % 2 else 1650, .06, [(1, .5, 70, 0), (2.3, .2, 90, 0)]), .6)
[bass(at(57.2) + q * B, n, .7, .5) for q, n in enumerate(('A2', 'G2', 'F2', 'E2', 'D2', 'E2'))]; cl(28.25, 'E4', 2.2, .26); cl(29.4, 'D4', 1., .26); cl(30.0, 'C4', 1.6, .28, -2.)
[pluck(31.0 + i * .045, n, .32, .5, .3) for i, n in enumerate(('A4', 'G4', 'E4', 'D4', 'C4'))]; kick(31.3, 1.2); bass(31.3, 'A1', 1., .7); [glock(31.55 + i * .08, n, .16, .4 + .05 * i) for i, n in enumerate(('E6', 'C6', 'A5', 'E5'))]
# 31.9 s: fifteen months
for q in range(8): t = at(65 + q * .5); pluck(t, CH['Am' if q < 4 else 'Dm'][1][(0, 2, 1, 3)[q % 4]], .36, .4 + .02 * q, .24); (snap(t, .28) if q % 2 else bass(t, ('A2', 'C3', 'D2', 'F2')[q // 2], .75, .35))
[kal(33.62 + i * .075, n, .27, .3 + .03 * i) for i, n in enumerate(('A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F6', 'G6', 'A6'))]; walk(69, 73, ['F'], .8); kal(35.3, 'E6', .4)
# 35.9 s: the ask
kick(at(73), 1.); walk(73, 81, ['F', 'C'], 1.); tune(73, K3, .32); tune(77, K4, .32); pad(at(73), 3.4, ['A3', 'C4', 'F4'], .28)
# 39.8 s: back at the hot spring, eleven of them, looking about
pad(39.8, 3.3, ['A3', 'E4', 'B4'], .5); tonk(39.85, .45); [koto(at(81.2 + q), n, .44) for q, n in ((0, 'E4'), (.8, 'F4'), (1.3, 'E4'), (2, 'B4'), (3, 'A4'), (4.2, 'F4'))]; bass(39.8, 'A1', .7, 1.2); bass(at(84), 'F2', .7, 1.); tonk(at(83.4), .35); bass(42.0, 'E2', .7, .6); [koto(42.68 + i * .04, n, .3 + .02 * i, .3 + .06 * i) for i, n in enumerate(('A3', 'B3', 'C4', 'E4', 'F4', 'A4', 'B4', 'C5'))]
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['wh'] * .7 + bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['wh'] * .5 + bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(22)], 'seam', float(np.abs(out[-1] - out[0]).max()))
