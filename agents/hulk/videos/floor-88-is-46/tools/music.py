#!/usr/bin/env python3
"""Original 38.4 s bed, synthesised here with the synths of the-other-14, new tune: lift music, a small bossa in C that gets nervous whenever a number goes missing. 18 bars; the last bar leads back into the first.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.4; BAR = DUR / 18; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(88)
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
CH = {'C': ('C2', 'G2', ['E4', 'G4', 'B4', 'D5']), 'A7': ('A2', 'E2', ['Db4', 'G4', 'B4', 'E5']), 'Dm': ('D2', 'A2', ['F4', 'A4', 'C5', 'E5']), 'G7': ('G2', 'D2', ['F4', 'A4', 'B4', 'E5']), 'F': ('F2', 'C2', ['E4', 'A4', 'C5', 'G5']), 'Fm': ('F2', 'C2', ['Eb4', 'Ab4', 'C5', 'G5']), 'Em': ('E2', 'B2', ['D4', 'G4', 'B4', 'E5']), 'Am': ('A2', 'E2', ['C4', 'G4', 'B4', 'E5']), 'Ab': ('Ab2', 'Eb2', ['C4', 'Eb4', 'G4', 'C5'])}
def rim(t, v): q = np.arange(int(.05 * SR)) / SR; put('perc', t, (np.sin(2 * np.pi * 1720 * q) + .6 * np.sin(2 * np.pi * 2450 * q)) * np.exp(-q * 120) * v, .38)
def vibes(t, n, v, pan=.6): q = np.arange(int(1.6 * SR)) / SR; put('glock', t, tone(hz(n), 1.6, [(1, 1, 2.6, 0), (4, .22, 7, 0), (10, .05, 16, 0)], .003) * (1 + .22 * np.sin(2 * np.pi * 5.6 * q)) * v, pan)
COMP = [0, 1, 2.5, 3.5]   # the off-beat chord of a bossa
def bossa(i, c, w=1., lead=(), rims=(0, 1.5, 3)):
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .95), (1.5, b, .6), (2, b, .8), (3.5, a, .55)): tuba(t + q * B, n, v * w, .3)
    for q in COMP:
        for k, n in enumerate(ch): mar(t + q * B + k * .008, n, (.27 if q else .32) * w, .25 + .16 * k)
    for q in range(8): shaker(t + q * B / 2, (.42 if q % 2 else .24) * w)
    for q in rims: rim(t + q * B, .3 * w)
    kick(t, .75 * w); kick(t + 2 * B, .6 * w); kick(t + 1.5 * B, .35 * w)
    for q, n in lead: vibes(t + q * B, n, .3 * w)
def creep(i, c, w=1., lead=()):   # the same lift, lights flickering: single plucks and a walking bass
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .9), (1, b, .55), (2, a, .7), (3, b, .55)): tuba(t + q * B, n, v * w, .2)
    for q, k in ((.5, 0), (1.5, 1), (2.5, 2), (3, 1), (3.5, 0)): mar(t + q * B, ch[k], .42 * w, .3 + .15 * k)
    for q in range(8): shaker(t + q * B / 2, (.34 if q % 2 else .12) * w)
    rim(t + B, .26 * w); rim(t + 3 * B, .26 * w)
    for q, n in lead: vibes(t + q * B, n, .28 * w)
HOOK = [(0, 'G5'), (.75, 'E5'), (1.5, 'D5'), (2, 'E5'), (3, 'B5')]
BARS = ['C', 'A7', 'Dm', 'G7', 'C', 'Ab', 'Fm', 'Am', 'F', 'G7', 'C', 'Dm', 'Em', 'A7', 'Dm', 'F', 'C', 'G7']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.8, .8, .8, .9, 1., .9, .8, .8, .9, .9, .8, .8, .8, .9, .9, 1.1, 1., .9][i])
bossa(0, 'C', 1.05, HOOK); creep(1, 'A7', 1., [(0, 'Db6'), (1.5, 'B5'), (3, 'G5')])   # floor 88, except it isn't
bossa(2, 'Dm', 1., [(0, 'F5'), (.75, 'A5'), (1.5, 'C6')]); bossa(3, 'G7', 1., [(0, 'B5'), (1.5, 'A5'), (2.5, 'F5')]); bossa(4, 'C', 1.05, [(0, 'E5'), (.5, 'G5'), (1, 'B5'), (2, 'D6'), (3, 'G6')])   # up the shaft in Hong Kong
creep(5, 'Ab', 1.05, [(0, 'G6'), (.5, 'Eb6'), (1, 'C6'), (1.5, 'Ab5'), (2, 'G5'), (2.5, 'Eb5'), (3, 'C5')])   # the buttons fall
creep(6, 'Fm', .9, [(1, 'C5'), (3, 'Ab4')]); creep(7, 'Am', .9, [(0, 'E5'), (1.5, 'C5'), (3, 'B4')])   # unlucky four
creep(8, 'F', .95, [(2, 'A5'), (3, 'C6')]); bossa(9, 'G7', 1., [(0, 'D5'), (.75, 'F5'), (1.5, 'B5'), (2.5, 'D6')])   # the disguise
brass(10 * BAR + 1.6 * B, .7, ['C3', 'G3', 'C4', 'E4'], .55); bossa(10, 'C', 1., [(2, 'E6'), (2.5, 'G6')])   # 3A, ta-da
bossa(11, 'Dm', .95, [(0, 'A5'), (1.5, 'F5')]); bossa(12, 'Em', .95, [(0, 'B5'), (1.5, 'G5')]); bossa(13, 'A7', 1., [(0, 'Db6'), (1.5, 'G5'), (3, 'E5')])   # counting the title
bossa(14, 'Dm', 1.05, [(0, 'F5'), (.5, 'A5'), (1, 'C6'), (1.5, 'E6')]); brass(15 * BAR, .9, ['F2', 'C3', 'A3', 'C4'], .6); bossa(15, 'F', 1.05, [(0, 'G6'), (1, 'E6'), (2, 'C6'), (3, 'A5')])   # high floors, count down
bossa(16, 'C', 1.05, HOOK); bossa(17, 'G7', 1., [(0, 'A5'), (1.5, 'B5'), (2.5, 'D6'), (3.5, 'F6')], (0, 1.5, 3, 3.5))
n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .6 + bus['pad'] * .3 + bus['glock'] * .7 + bus['perc'] * .2 + bus['brass'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + bus['bass'] * .42 + bus['perc'] * .5 + bus['glock'] * .5 + bus['brass'] * .4 + bus['pad'] * .26 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.6) * .8
vo = re.findall(r'"(vo\d\d)": ([\d.]+)', (R / 'tools/build.py').read_text()); d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo: g[int(max(0, float(s) - .1) * SR):int((float(s) + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16')
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(18)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
