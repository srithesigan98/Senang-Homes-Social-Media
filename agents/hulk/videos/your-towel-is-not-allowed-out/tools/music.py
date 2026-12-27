#!/usr/bin/env python3
"""Original 36 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in G major. 18 bars of 2 s.
Tiptoe over the railing, a whistle (1.1 s), a tumble (2 s), four camera flashes for the line-up (4.8 to 6 s), two alarms at the line (8.1 and 9.8 s), a seesaw when the goose lands on the pole (10.6 s), a fine (12 s), all dry and happy inside (15 s), the building's own rule (16.5 s), two doors, a beach party on the roof (19.6 s) that slows down with the sunset (21.7 s), a stamp (24.8 s), the question (29.2 s), then the towel tiptoes out again. The last bar runs back into the first.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 36.0; BAR = DUR / 18; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(181)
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
CH = {'Eb': ('Eb2', 'Bb2', ['G3', 'Bb3', 'Eb4', 'G4']), 'Cm': ('C2', 'G2', ['G3', 'C4', 'Eb4', 'G4']), 'E': ('E2', 'B2', ['Ab3', 'B3', 'E4', 'Ab4']), 'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'A4']), 'Dm': ('D2', 'A2', ['A3', 'D4', 'F4', 'A4']), 'Bb': ('Bb2', 'F2', ['Bb3', 'D4', 'F4', 'Bb4']), 'Gm': ('G2', 'D2', ['G3', 'Bb3', 'D4', 'G4']), 'A': ('A2', 'E2', ['A3', 'Db4', 'E4', 'A4']), 'F': ('F2', 'C2', ['A3', 'C4', 'F4', 'A4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4']), 'Am': ('A2', 'E2', ['A3', 'C4', 'E4', 'A4']), 'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'G4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4'])}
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
BARS = ['G', 'C', 'Em', 'G', 'Am', 'D', 'C', 'G', 'Em', 'D', 'G', 'Am', 'C', 'G', 'Em', 'C', 'G', 'D']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.8, .8, .9, .8, .9, .9, .9, 1., .9, .9, 1.2, .9, .9, 1., .9, 1.1, 1., .8][i])
sneak = lambda t0, ns, st=.25, v=.2: [glock(t0 + k * st, n, v, .3 + .05 * k) for k, n in enumerate(ns) if n]
slide = lambda t0, ns, v=.42: [mar(t0 + k * .06, n, v, .3 + .05 * k) for k, n in enumerate(ns)]
tiptoe(0, 'G', 1., [(0, 'D5'), (.5, 'E5'), (1, 'G5'), (1.5, 'B5')]); stab(1.14, ['D3', 'Ab3', 'C4'], .9); slide(1.86, ('D5', 'B4', 'Ab4', 'F4', 'D4')); tiptoe(1, 'C', .9, [(.6, 'E5'), (2, 'G5'), (3, 'A5')])   # out, the whistle, the tumble, the book
tiptoe(2, 'Em', .8, [(0, 'B5'), (.4, 'B5')]); [stab(x, ch, .75 + .07 * k) for k, (x, ch) in enumerate(((4.82, ['E3', 'G3', 'B3']), (5.26, ['Gb3', 'A3', 'C4']), (5.63, ['G3', 'B3', 'D4']), (6., ['A3', 'C4', 'E4'])))]   # the line-up
chase(3, 'G', .9, [(1.6, 'D6'), (2.2, 'B5'), (3, 'G5')]); chase(4, 'Am', .9, [(1, 'C6'), (1.5, 'A5')], full=False); stab(8.1, ['A2', 'Eb3', 'A3'], .8); stab(9.77, ['A2', 'Eb3', 'A3'], .9)   # over the railing, the pole, two alarms
tiptoe(5, 'D', .95); slide(10.62, ('D4', 'F4', 'A4', 'C5', 'D5'), .36); sneak(11.1, ('D6', 'C6', 'A5'), .28); stab(11.98, ['D3', 'Gb3', 'C4'], 1.); bounce(6, 'C', .9, [(1.6, 'E6'), (2.4, 'G6'), (3.2, 'E6')])   # the seesaw, the fine, back inside
bounce(7, 'G', 1.05, [(.4, 'D6'), (1.4, 'G6'), (2.1, 'B6'), (2.8, 'G6')]); tiptoe(8, 'Em', .95, [(2.2, 'G5'), (3, 'Gb5')]); stab(16.58, ['E3', 'Bb3', 'E4'], .95)   # all fine inside, the building's own rule
tiptoe(9, 'D', .95, [(0, 'A5'), (.75, 'Gb5'), (1.5, 'A5'), (2.2, 'C6')]); stab(19.32, ['D3', 'Gb3', 'A3', 'D4'], .9); bounce(10, 'G', 1.2, [(0, 'G6'), (.5, 'B6'), (1, 'D6'), (1.75, 'E6'), (2.5, 'G6'), (3, 'B6')])   # two doors, the party
tiptoe(11, 'Am', .8, [(0, 'C6'), (.9, 'A5')]); [mar(21.6 + k * .2 + .015 * k * k, n, .4, .7 - .05 * k) for k, n in enumerate(('E5', 'C5', 'A4', 'E4'))]; tiptoe(12, 'C', .95, [(0, 'E5'), (.7, 'G5')]); stab(24.84, ['C3', 'G3', 'C4', 'E4'], 1.); stab(25.58, ['C3', 'Gb3', 'C4'], .8)   # sunset, the gate, the stamp, not after
bounce(13, 'G', .95, [(.8, 'B5'), (1.5, 'D6'), (2.5, 'G5')]); tiptoe(14, 'Em', .95, [(0, 'E6'), (.8, 'G6'), (3, 'B5')]); stab(29.2, ['E3', 'B3', 'E4', 'G4'], .75)   # the show unit, the question
bounce(15, 'C', 1.05, [(1.6, 'E6'), (2.4, 'G6')]); bounce(16, 'G', 1.05, [(0, 'D6'), (.75, 'B5'), (1.5, 'G6'), (2.5, 'E6')]); tiptoe(17, 'D', .95, [(0, 'A5'), (.6, 'B5'), (1.2, 'C6')]); slide(34.98, ('D4', 'Gb4', 'A4', 'C5', 'D5', 'Gb5', 'A5'), .38)   # follow, and out it goes again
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
