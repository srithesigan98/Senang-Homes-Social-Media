#!/usr/bin/env python3
"""Original 28 s bed, synthesised here: the tune of kl-skyline-tug-of-war three semitones up, on soft synths. 14 bars of 2 s, so bar 8 lands on 14.0 s, on "2023".
Bars 1-6 are a tug in F minor, bar 7 holds its breath, bar 8 opens in A flat major. Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 28.0; BAR = DUR / 14; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(9)
NM = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((3 + NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bus = {k: np.zeros((T, 2)) for k in ('mar', 'bass', 'perc', 'brass', 'glock', 'pad')}
def put(b, t, x, pan=.5, hum=.004):
    p = int(((t + rng.uniform(0, hum)) % DUR) * SR); x = x[:T - p]; bus[b][p:p + len(x)] += x[:, None] * [np.cos(pan * np.pi / 2) * 1.41, np.sin(pan * np.pi / 2) * 1.41]
def tone(f, d, parts, att=.0015):
    t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * r * t + p) * np.exp(-t * k) for r, a, k, p in parts) * np.minimum(1, t / att) * np.minimum(1, (d - t) / .03)
def saw(f, q, n): return sum(np.sin(2 * np.pi * f * h * q + h) / h for h in range(1, n) if f * h < 9000)
def mar(t, n, v, pan=.5):  # a soft pluck: two detuned saws, the bright part dies first
    q = np.arange(int(.9 * SR)) / SR; f = hz(n); x = saw(f * 1.003, q, 14) + saw(f * .997, q, 14); lo = filt(x, 900) * np.exp(-q * 5); hi = filt(x, 3800) * np.exp(-q * 16)
    put('mar', t, (lo * .5 + hi * .34) * np.minimum(1, q / .003) * np.minimum(1, (.9 - q) / .05) * v, pan)
def tuba(t, n, v, d=.34):  # round synth bass: the heave
    L = int(d * SR); q = np.arange(L) / SR; f = hz(n); put('bass', t, (np.sin(2 * np.pi * f * q) + .35 * filt(saw(f, q, 9), 500)) * np.minimum(1, q / .012) * np.exp(-q * 2.4) * np.minimum(1, (d - q) / .06) * v)
def pad(t, d, notes, v):  # a slow warm chord under everything
    q = np.arange(int((d + .5) * SR)) / SR; e = np.minimum(1, q / .35) * np.minimum(1, (d + .5 - q) / .5)
    for i, n in enumerate(notes):
        for c in (-1, 1): put('pad', t, filt(saw(hz(n) * 2 ** (c * 7 / 1200), q, 12), 1100 + 500 * v) * e * v / len(notes), .5 + c * .35)
def brass(t, d, notes, v):
    L = int(d * SR); q = np.arange(L) / SR; e = np.minimum(1, q / .03) * (.55 + .45 * np.exp(-q * 7)) * np.minimum(1, (d - q) / .08)
    for i, n in enumerate(notes):
        for c in (-1, 1): f = hz(n) * 2 ** (c * 5 / 1200); put('brass', t, filt(sum(np.sin(2 * np.pi * f * h * q + h * i) / h ** 1.15 for h in range(1, 10)), 2100) * e * v / len(notes), .5 + c * .3)
def glock(t, n, v, pan=.6): put('glock', t, tone(hz(n), 2., [(1, 1, 3., 0), (2.76, .35, 6, 0), (5.4, .16, 11, 0)]) * v, pan)
def clap(t, v):
    n = int(.17 * SR); x = filt(rng.standard_normal(n), [900, 3400], 'band') * np.exp(-np.arange(n) / SR * 40)
    for o in (.011, .019): x[int(o * SR):] += x[:-int(o * SR)] * .6
    put('perc', t, x * v * 1.3, .45)
def shaker(t, v): n = int(.07 * SR); put('perc', t, filt(rng.standard_normal(n), 5400, 'high') * np.sin(np.linspace(0, np.pi, n)) ** 1.5 * v * .45, .63)
def kick(t, v): q = np.arange(int(.3 * SR)) / SR; put('perc', t, np.sin(2 * np.pi * (50 * q + 5.5 * (1 - np.exp(-q * 28)))) * np.exp(-q * 12) * np.minimum(1, q / .002) * v)
CH = {'Dm': ('D2', 'A2', ['A3', 'D4', 'F4', 'A4']), 'Gm': ('G2', 'D2', ['Bb3', 'D4', 'G4', 'Bb4']), 'A': ('A2', 'E2', ['A3', 'Db4', 'E4', 'A4']), 'F': ('F2', 'C2', ['A3', 'C4', 'F4', 'A4']), 'Bb': ('Bb2', 'F2', ['Bb3', 'D4', 'F4', 'Bb4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4'])}
RIFF = [(0, 0), (.75, 1), (1.5, 2), (2, 3), (2.75, 2), (3.5, 1)]
def groove(i, c, w=1., lead=(), full=True):
    t = i * BAR; a, b, ch = CH[c]
    tuba(t, a, .9 * w); tuba(t + 2 * B, b, .75 * w)
    for q, k in RIFF: mar(t + q * B, ch[k], (.6 if q in (0, 2) else .42) * w, .34 + .08 * k)
    for q in range(8): shaker(t + q * B / 2, (.5 if q % 2 else .28) * w)
    for q in (0, 2): kick(t + q * B, .8 * w)
    if full:
        for q in (1, 3): clap(t + q * B, .45 * w)
    for q, n in lead: glock(t + q * B, n, .24 * w)
for i, c in enumerate(['Dm', 'A', 'Dm', 'Dm', 'Dm', 'Gm', 'A', 'F', 'Bb', 'F', 'Bb', 'A', 'F', 'A']): pad(i * BAR, BAR, CH[c][2][:3], [.7, .7, .55, .8, .8, .85, .5, 1.1, 1.1, 1., .9, .7, 1., .9][i])
groove(0, 'Dm', 1., [(0, 'D6'), (1.5, 'A5')]); groove(1, 'A', .95)
for q, k in ((0, 0), (2, 2)): mar((8 + q) * B, CH['Dm'][2][k], .5)   # bar 3: 25 to 1. One heave, then one small voice
tuba(8 * B, 'D2', .9, .5); tuba(10 * B, 'A2', .5); glock(11 * B, 'D6', .3)
for q in range(8): mar(3 * BAR + q * B / 2, ['D4', 'F4', 'A4', 'D5', 'E4', 'G4', 'A4', 'Db5'][q], .3 + .03 * q, .3 + .05 * q); shaker(3 * BAR + q * B / 2, .3 + .04 * q)   # bar 4: the book fills up
tuba(3 * BAR, 'D2', .7); tuba(3 * BAR + 2 * B, 'A2', .7)
groove(4, 'Dm', .85); groove(5, 'Gm', .95)
for q in range(12): mar(6 * BAR + q * B / 3, 'A4' if q % 3 else 'A3', .16 + .02 * q, .3 + .035 * q)   # bar 7: nobody moves
tuba(6 * BAR, 'A2', .8, 1.4)
for q in range(4): clap(6 * BAR + (3 + q / 4) * B, .14 + .09 * q)
brass(7 * BAR, 1.3, ['F3', 'A3', 'C4', 'F4'], 1.); brass(7 * BAR + 3 * B, .4, ['G3', 'C4', 'E4'], .8); groove(7, 'F', 1.1, [(0, 'F6'), (0, 'C6'), (1, 'A5'), (2, 'C6'), (3, 'F6')])
brass(8 * BAR, .5, ['Bb3', 'D4', 'F4'], .8); brass(8 * BAR + 2 * B, .5, ['Bb3', 'D4', 'G4'], .8); groove(8, 'Bb', 1.05, [(0, 'D6'), (2, 'F6')])
groove(9, 'F', 1.05, [(0, 'C6'), (1.5, 'A5'), (2.5, 'F5')])
for q, n in enumerate(['Bb4', 'D5', 'F5', 'A5', 'F5', 'D5', 'C5', 'A4']): mar(10 * BAR + q * B / 2, n, .36, .4)   # bar 11: a nice view
tuba(10 * BAR, 'Bb2', .6, .9); glock(10 * BAR + 2 * B, 'F6', .26)
for q in range(8): tuba(11 * BAR + q * B / 2, ['A2', 'A2', 'Bb2', 'Bb2', 'B2', 'B2', 'C3', 'Db3'][q], .38 + .05 * q, .2)   # bar 12: something is coming up
groove(12, 'F', 1., [(0, 'C6'), (1.5, 'A5'), (2.5, 'F5')]); groove(13, 'A', 1., [(0, 'E6'), (2, 'Db6')])
for q in range(3): clap((55 + q / 3) * B, .2 + .1 * q)
n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .6 + bus['pad'] * .3 + bus['glock'] * .7 + bus['perc'] * .2 + bus['brass'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + bus['bass'] * .42 + bus['perc'] * .5 + bus['glock'] * .5 + bus['brass'] * .4 + bus['pad'] * .26 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.6) * .8
vo = re.findall(r'"(vo\d\d)": ([\d.]+)', (R / 'tools/build.py').read_text().split('COUNT')[0]); d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo: g[int(max(0, float(s) - .1) * SR):int((float(s) + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16')
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(14)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
