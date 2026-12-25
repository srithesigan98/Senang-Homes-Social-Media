#!/usr/bin/env python3
"""Original 42 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in C. 21 bars of 2 s.
A clock while the 14 days run out (4-8 s), a full stop when the card dies (12.8 s), three knocks at the door (18 s), a brass hit for the warrant and for the lock that breaks (29.5 s), five small notes for the five payments (35 s). The last bar leads into the first.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 42.0; BAR = DUR / 21; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(71)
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
CH = {'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'A4']), 'Dm': ('D2', 'A2', ['A3', 'D4', 'F4', 'A4']), 'Bb': ('Bb2', 'F2', ['Bb3', 'D4', 'F4', 'Bb4']), 'Gm': ('G2', 'D2', ['G3', 'Bb3', 'D4', 'G4']), 'A': ('A2', 'E2', ['A3', 'Db4', 'E4', 'A4']), 'F': ('F2', 'C2', ['A3', 'C4', 'F4', 'A4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4']), 'Am': ('A2', 'E2', ['A3', 'C4', 'E4', 'A4']), 'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'G4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4'])}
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
BARS = ['C', 'G', 'Am', 'Am', 'F', 'G', 'Dm', 'F', 'Dm', 'Am', 'Am', 'F', 'G', 'Dm', 'G', 'C', 'Am', 'F', 'G', 'C', 'G']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.9, 1., .9, 1.1, .9, .95, 1., .9, 1., .8, 1.1, 1., 1., 1., 1.1, 1.2, 1., 1., .9, 1.1, .95][i])
bounce(0, 'C', .95, [(0, 'G5'), (.75, 'E5'), (1.5, 'C6'), (2.75, 'G5')]); chase(1, 'G', 1.05, [(0, 'D6'), (.5, 'B5'), (1, 'G5')])   # the TV leaves
for i in (2, 3):   # a clock over a slow bass while the 14 days run out
    tuba(i * BAR, 'A2', .85, .5); tuba(i * BAR + 2 * B, 'E2', .7, .5); kick(i * BAR, .7); kick(i * BAR + 2 * B, .5)
    for q in range(8): mar(i * BAR + q * B / 2, ['A4', 'E4'][q % 2], .4 if q % 2 == 0 else .26, .35 + .3 * (q % 2)); shaker(i * BAR + q * B / 2, .3)
glock(2 * BAR + 1.8 * B, 'A5', .2); glock(2 * BAR + 2.6 * B, 'C6', .2); brass(3 * BAR + 2.56 * B, .7, ['G3', 'C4', 'E4'], 1.1); clap(3 * BAR + 3 * B, .3)   # plus ten percent
chase(4, 'F', .85, [(2.5, 'A5')], False); bounce(5, 'G', 1., [(0, 'D6'), (.75, 'B5'), (1.5, 'D6'), (2.75, 'G5')])
tuba(6 * BAR, 'D2', .9); kick(6 * BAR, .8); [mar(6 * BAR + q * B / 2, n, .42, .4) for q, n in enumerate(('D4', 'F4', 'A4'))]; tuba(6 * BAR + 1.6 * B, 'Ab2', .9, .7); kick(6 * BAR + 1.6 * B, .8); shaker(6 * BAR + 2.5 * B, .3); clap(6 * BAR + 3 * B, .3); mar(6 * BAR + 3.5 * B, 'C4', .4, .4)   # the card dies: everything stops
bounce(7, 'F', 1., [(.5, 'C6'), (1.25, 'A5'), (2, 'F6')]); chase(8, 'Dm', .9, [(.9, 'D6'), (2.5, 'A5')])
for q, v in ((.05, .5), (.45, .5), (.85, .5)): mar(9 * BAR + q * B, 'A3', v, .5); tuba(9 * BAR + q * B, 'A2', v, .16)   # knock, knock, knock
brass(9 * BAR + 2.6 * B, .8, ['A3', 'C4', 'E4'], 1.1); kick(9 * BAR + 2.6 * B, .8); tuba(9 * BAR + 2.6 * B, 'A2', .9, .6)
chase(10, 'Am', 1.05, [(1.9, 'E6'), (2.5, 'C6'), (3.1, 'A5')]); bounce(11, 'F', .95, [(3, 'C6')]); chase(12, 'G', 1.05, [(q / 2 + .8, n) for q, n in enumerate(('G5', 'B5', 'D6', 'E6', 'G6'))])   # the lorry fills up
chase(13, 'Dm', .85, [(2.4, 'F5'), (2.75, 'A5'), (3.1, 'D6')], False); tuba(14 * BAR, 'G2', .95); kick(14 * BAR, .9); clap(14 * BAR + B, .3); brass(14 * BAR + 2.96 * B, 1., ['G3', 'C4', 'E4', 'G4'], 1.2); kick(14 * BAR + 2.96 * B, .8)   # sold; and the lock breaks
bounce(15, 'C', 1.1, [(0, 'E6'), (.75, 'G6'), (1.5, 'C7'), (2.75, 'G6')]); bounce(16, 'Am', 1., [(1, 'C6'), (2.4, 'E6')]); chase(17, 'F', .9, [(1.9 + q * .4, n) for q, n in enumerate(('C5', 'F5', 'A5', 'C6', 'F6'))], False)   # five small payments
bounce(18, 'G', .95, [(.7, 'D6'), (2.6, 'B5')]); bounce(19, 'C', 1.1, [(0, 'E6'), (.75, 'G6'), (1.5, 'E6'), (2.75, 'C6')]); bounce(20, 'G', .95, [(0, 'D6'), (1.5, 'B5'), (2.75, 'D6')])
for q in range(3): clap((83 + q / 3) * B, .2 + .1 * q)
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
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(21)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
