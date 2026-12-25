#!/usr/bin/env python3
"""Original 36.5 s bubblegum-pop bed, synthesised here with the synths of the reels before it, new tune in C. 18 bars at 118 beats a minute.
Stabs land on the heart (2.5 s), the split house (10.6), the zero (13.4), the stamp (18.9) and the bank's yes (26.9). The last bar leads back into the first.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 36.5; BAR = DUR / 18; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(224)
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
CH = {'E': ('E2', 'B2', ['Ab3', 'B3', 'E4', 'Ab4']), 'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'A4']), 'Dm': ('D2', 'A2', ['A3', 'D4', 'F4', 'A4']), 'Bb': ('Bb2', 'F2', ['Bb3', 'D4', 'F4', 'Bb4']), 'Gm': ('G2', 'D2', ['G3', 'Bb3', 'D4', 'G4']), 'A': ('A2', 'E2', ['A3', 'Db4', 'E4', 'A4']), 'F': ('F2', 'C2', ['A3', 'C4', 'F4', 'A4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4']), 'Am': ('A2', 'E2', ['A3', 'C4', 'E4', 'A4']), 'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'G4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4'])}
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
def tiptoe(i, c, w=1., lead=()):  # short bass steps, plucks in the gaps, no drum
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .9), (1, b, .7), (2, a, .85), (3, b, .7)): tuba(t + q * B, n, v * w, .15); shaker(t + q * B, .3 * w)
    for q, k in ((.5, 2), (1.5, 3), (2.5, 2), (3.5, 1)): mar(t + q * B, ch[k], .5 * w, .3 + .12 * k)
    for q, n in lead: glock(t + q * B, n, .22 * w)
def stab(t, notes, v=1.): brass(t, .5, notes, 1.1 * v); tuba(t, notes[0][:-1] + '2', 1. * v, .3); kick(t, .95 * v)
def hook(i, c, lead, w=1.): bounce(i, c, w, lead); t = i * BAR; [mar(t + q * B, n, .34 * w, .7) for q, n in lead]   # the sing-along line, bells and pluck together
def snap(t, v): n = int(.05 * SR); put('perc', t, filt(rng.standard_normal(n), [1800, 5200], 'band') * np.exp(-np.arange(n) / SR * 90) * v * 1.6, .6)
BARS = ['C', 'F', 'G', 'C', 'Am', 'F', 'Dm', 'C', 'Am', 'E', 'F', 'Dm', 'G', 'C', 'Am', 'F', 'C', 'G']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [1., 1.1, 1., 1.1, .9, 1.2, .8, 1.3, .8, .7, 1.1, .8, .8, 1.3, .9, 1.2, 1.2, 1.][i])
hook(0, 'C', [(0, 'G5'), (.75, 'E5'), (1.5, 'G5'), (2, 'A5'), (2.75, 'G5'), (3.5, 'E5')]); stab(2.46, ['C4', 'E4', 'G4'], .7)   # the heart lands on the tag
hook(1, 'F', [(1.5, 'A5'), (2, 'C6'), (2.75, 'A5'), (3.5, 'G5')]); hook(2, 'G', [(0, 'B5'), (.75, 'D6'), (2, 'B5'), (3, 'A5')], .85); hook(3, 'C', [(0, 'G5'), (.75, 'E5'), (1.5, 'G5'), (2, 'C6'), (3, 'E6')], .95)
bounce(4, 'Am', .95, [(.5, 'E6'), (1.5, 'D6'), (2.5, 'C6')]); hook(5, 'F', [(.8, 'A5'), (1.3, 'C6'), (1.8, 'F6'), (2.3, 'A6')], 1.05); stab(10.55, ['F3', 'A3', 'C4'], .7)   # the house splits
tiptoe(6, 'Dm', .95); stab(13.43, ['C4', 'E4', 'G4'], 1.); hook(7, 'C', [(0, 'E6'), (.75, 'G6'), (1.5, 'E6'), (2, 'C7')], 1.1)   # zero
tiptoe(8, 'Am', .95, [(1, 'E6'), (2, 'Eb6')]); tiptoe(9, 'E', .8); stab(18.92, ['E3', 'Ab3', 'D4'], 1.1); [mar(19.4 + q * .16, n, .42, .3 + .08 * q) for q, n in enumerate(('B4', 'Ab4', 'F4', 'E4'))]   # the stamp lands
bounce(10, 'F', .85, [(1, 'A5'), (2, 'C6'), (3, 'A5')]); tiptoe(11, 'Dm', .95); tiptoe(12, 'G', .9, [(1, 'F5'), (3, 'F5')]); [tuba(23.2 + q * .22, n, .9, .2) for q, n in enumerate(('G2', 'E2', 'C2'))]   # somebody sits down
hook(13, 'C', [(1, 'E6'), (1.5, 'G6'), (2, 'C7')], 1.05); stab(26.86, ['C4', 'E4', 'G4'], .9)   # yes
bounce(14, 'Am', .8, [(0, 'C6'), (1, 'B5'), (2, 'A5')]); hook(15, 'F', [(0, 'A5'), (.75, 'C6'), (1.5, 'F6'), (2.75, 'C6')], 1.05); hook(16, 'C', [(0, 'G5'), (.75, 'E5'), (1.5, 'G5'), (2, 'C6'), (2.75, 'E6'), (3.5, 'G6')], 1.1); hook(17, 'G', [(0, 'D6'), (.75, 'B5'), (1.5, 'D6'), (2, 'G5'), (3, 'A5'), (3.5, 'B5')], .95)
for i in range(18):
    for q in (.5, 1.5, 2.5, 3.5): snap(i * BAR + q * B, .16 if i in (6, 8, 9, 11, 12) else .28)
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
