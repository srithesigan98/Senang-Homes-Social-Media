#!/usr/bin/env python3
"""Original 37.67 s bed, synthesised here with the synths of the-other-14: a grumpy two-note car tune in F minor over a sleepy bass, a tiptoe for the late morning, a cheerful advert that trips, two steps for the tandem shuffle, a free run for side by side, a phone that rings and rings. 19 bars; the last bar leads back into the first.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 37.6667; BAR = DUR / 19; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(149)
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
CH = {'Dm': ('D2', 'A2', ['A3', 'D4', 'F4', 'A4']), 'Bb': ('Bb2', 'F2', ['Bb3', 'D4', 'F4', 'Bb4']), 'Gm': ('G2', 'D2', ['G3', 'Bb3', 'D4', 'G4']), 'A': ('A2', 'E2', ['A3', 'Db4', 'E4', 'A4']), 'F': ('F2', 'C2', ['A3', 'C4', 'F4', 'A4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4'])}
RUN = [0, 2, 1, 2, 3, 2, 1, 2]   # little feet: even eighths, in the major part they swing
SWG = [(0, 0), (.75, 2), (1.5, 3), (2, 1), (2.75, 2), (3.5, 3)]
def chase(i, c, w=1., lead=(), full=True):
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .95), (1, b, .6), (2, a, .8), (3, b, .6)): tuba(t + q * B, n, v * w, .24)
    for q, k in enumerate(RUN): mar(t + q * B / 2, ch[k], (.56 if q % 4 == 0 else .36) * w, .28 + .11 * k); shaker(t + q * B / 2, (.45 if q % 2 else .25) * w)
    for q in (0, 2): kick(t + q * B, .85 * w)
    if full:
        for q in (1, 3): clap(t + q * B, .4 * w)
    for q, n in lead: glock(t + q * B, n, .24 * w)
def bounce(i, c, w=1., lead=()):
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .95), (1.5, a, .6), (2.5, b, .75), (3.5, a, .5)): tuba(t + q * B, n, v * w, .3)
    for q, k in SWG: mar(t + q * B, ch[k], (.58 if q in (0, 2) else .42) * w, .3 + .11 * k)
    for q in range(8): shaker(t + q * B / 2, (.5 if q % 2 else .25) * w)
    for q in (0, 1.5, 2): kick(t + q * B, (.55 if q == 1.5 else .85) * w)
    for q in (1, 3): clap(t + q * B, .45 * w)
    for q, n in lead: glock(t + q * B, n, .24 * w)
CH.update({'Am': ('A2', 'E2', ['A3', 'C4', 'E4', 'A4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4']), 'E': ('E2', 'B2', ['Ab3', 'B3', 'E4', 'Ab4']), 'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'G4']), 'D7': ('D2', 'A2', ['A3', 'C4', 'Gb4', 'A4'])})
CH.update({'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'A4']), 'Bm': ('B2', 'Gb2', ['B3', 'D4', 'Gb4', 'B4']), 'Cm': ('C2', 'G2', ['G3', 'C4', 'Eb4', 'G4']), 'Fm': ('F2', 'C2', ['Ab3', 'C4', 'F4', 'Ab4']), 'Eb': ('Eb2', 'Bb2', ['Bb3', 'Eb4', 'G4', 'Bb4']), 'Ab': ('Ab2', 'Eb2', ['Ab3', 'C4', 'Eb4', 'Ab4'])})
BARS = ['Fm', 'Cm', 'Fm', 'G', 'Ab', 'Eb', 'Fm', 'G', 'Cm', 'Ab', 'Eb', 'Bb', 'Fm', 'Cm', 'Ab', 'G', 'Cm', 'Fm', 'G']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [1.05, 1.0, 0.9, 0.95, 1.0, 1.05, 1.0, 1.05, 1.1, 1.05, 1.0, 0.95, 0.95, 0.95, 1.0, 1.05, 1.0, 1.05, 1.0][i])
def sneak(i, c, w=1., lead=()):   # tiptoe: a walking bass, off-beat plucks, brushes
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .85), (1, b, .6), (2, a, .75), (2.75, b, .45), (3.25, a, .55)): tuba(t + q * B, n, v * w, .2)
    for q, k in ((.5, 1), (1.5, 2), (2.5, 3), (3.5, 2)): mar(t + q * B, ch[k], .46 * w, .3 + .12 * k)
    for q in range(8): shaker(t + q * B / 2, (.4 if q % 2 else .18) * w)
    for q in (1, 3): clap(t + q * B, .22 * w)
    for q, n in lead: glock(t + q * B, n, .24 * w)
HOOK = [(0, 'F5'), (.5, 'F5'), (1.5, 'C6'), (2, 'Ab5'), (3, 'F5')]
bounce(0, 'Fm', 1.05, HOOK); chase(1, 'Cm', 1., [(0, 'G5'), (.5, 'G5'), (1.5, 'Eb5')])   # honk, zzz
sneak(2, 'Fm', .9, [(0, 'C6'), (1, 'Ab5'), (2, 'F5')]); sneak(3, 'G', .95, [(0, 'B5'), (1.5, 'D6')])   # late; in the way
bounce(4, 'Ab', 1., [(0, 'C6'), (.5, 'Eb6'), (1, 'Ab6')]); bounce(5, 'Eb', 1.05, [(0, 'G5'), (1, 'Bb5'), (2, 'Eb6')])   # the advert
sneak(6, 'Fm', 1., [(0, 'Ab5'), (1.5, 'F5')]); chase(7, 'G', 1.05, [(0, 'D6'), (.5, 'B5'), (1, 'G5')])   # one behind the other
chase(8, 'Cm', 1.1, [(0, 'C6'), (.5, 'Eb6'), (1, 'G6')]); bounce(9, 'Ab', 1.05, [(0, 'C6'), (.75, 'Eb6'), (1.5, 'Ab6')])   # side by side, off they go
bounce(10, 'Eb', 1., [(0, 'Bb5'), (1, 'G5'), (2, 'Eb5')]); sneak(11, 'Bb', .95, [(0, 'D6'), (1.5, 'F6')])   # same family; a tenant
sneak(12, 'Fm', .95, [(0, 'C6'), (.5, 'C6'), (2, 'Ab5')]); sneak(13, 'Cm', .95, [(0, 'G5'), (1, 'Eb5')])   # ring ring
chase(14, 'Ab', 1., [(0, 'Ab5'), (1, 'C6'), (2, 'Eb6')]); chase(15, 'G', 1.05, [(0, 'D6'), (1, 'B5'), (2, 'D6')])   # look at the bays
bounce(16, 'Cm', 1., [(0, 'C6'), (1, 'G5')]); bounce(17, 'Fm', 1.05, HOOK); chase(18, 'G', 1., [(0, 'G5'), (1, 'B5'), (2, 'D6'), (3, 'B5')])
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
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(19)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
