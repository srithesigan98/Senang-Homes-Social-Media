#!/usr/bin/env python3
"""Original 36 s bed, synthesised here with the synths of who-builds-best (part 1), new tune: a cheerful sale that ices over, glass bells in A minor, back to C when it melts. 18 bars of 2 s.
The hits sit on the picture: the freeze 0.76 s, the flag 3.0 s, ENTERED 12.2 s, the ice breaks 22.8 s, the coins 25.7 s, the dome 30.1 s.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 36.0; NB = 18; BAR = DUR / NB; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(251)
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
CH = {'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'G4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4']), 'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'A4']), 'Am': ('A2', 'E2', ['A3', 'C4', 'E4', 'A4']), 'F': ('F2', 'C2', ['A3', 'C4', 'F4', 'A4']), 'E': ('E2', 'B2', ['Ab3', 'B3', 'E4', 'Ab4']), 'Dm': ('D2', 'A2', ['A3', 'D4', 'F4', 'A4'])}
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
hit = lambda t, ch, v=1., d=1.: (brass(t, d, CH[ch][2], v), kick(t, .9), tuba(t, CH[ch][0], .9, .4))
def drum(t, v, f=74): q = np.arange(int(.5 * SR)) / SR; put('perc', t, (np.sin(2 * np.pi * (f * q + 3.2 * (1 - np.exp(-q * 22)))) * np.exp(-q * 8) + filt(rng.standard_normal(len(q)), 1200) * np.exp(-q * 60) * .5) * v, .4)
def cym(t, v, d=.5): q = np.arange(int(d * SR)) / SR; put('perc', t, filt(rng.standard_normal(len(q)), 4200, 'high') * np.exp(-q * 9 / d * .5) * np.minimum(1, q / .002) * v * .5, .6)
def wood(t, v, f=900): q = np.arange(int(.09 * SR)) / SR; put('perc', t, np.sin(2 * np.pi * f * q) * np.exp(-q * 55) * v, .58)
def under(i, c, w=1., pat=RUN):  # only plucks and a pulse
    for q, k in enumerate(pat): mar(i * BAR + q * B / 2, CH[c][2][k], (.42 if q % 4 == 0 else .3) * w, .28 + .11 * k)
    for q in (0, 2): tuba(i * BAR + q * B, CH[c][0], .6 * w)
def frost(i, c, mel=(), w=1.):  # glass bells over a slow low pluck
    for q, k in ((0, 0), (1.5, 2), (3, 1)): mar(i * BAR + q * B, CH[c][2][k], .42 * w, .3 + .1 * k)
    for q in (0, 2): tuba(i * BAR + q * B, CH[c][0], .7 * w)
    for q in range(8): shaker(i * BAR + q * B / 2, .22 * w)
    for q, n in mel: glock(i * BAR + q * B, n, .3 * w)
mar(0, 'G5', .5, .5); mar(.25, 'C6', .5, .5); mar(.5, 'E6', .55, .5); tuba(0, 'C2', .8); hit(.76, 'Am', 1.1, 1.1); drum(.76, 1.3, 50); [glock(.85 + k * .09, n, .26) for k, n in enumerate(('E7', 'D7', 'C7', 'A6', 'E6'))]
frost(1, 'Am', [(1, 'E6'), (3, 'C6')], .9); hit(3.0, 'E', .8, .5); pad(1, 3, CH['Am'][2][:3], .8)
for i, c, l in ((2, 'Am', [(0, 'A5'), (1, 'C6'), (2, 'E6')]), (3, 'F', [(0, 'F6'), (1.5, 'E6'), (3, 'C6')])): chase(i, c, .72, l, False)
frost(4, 'Dm', [(1, 'D6'), (2, 'F6'), (3, 'A6')]); frost(5, 'E', [(0, 'B5'), (1.5, 'D6'), (3, 'Ab5')]); [wood(8.5 + k * .4, .4, 820 if k % 2 else 1040) for k in range(8)]; hit(12.26, 'E', 1., .5); drum(12.26, 1.1, 60)
frost(6, 'Am', [(1.5, 'E6'), (3, 'C6')], .9); frost(7, 'F', [(0, 'A5'), (1.5, 'C6')], .9); pad(12.5, 5.5, CH['Am'][2][:3], .8); [glock(16.82 + k * .2, n, .3) for k, n in enumerate(('A5', 'B5', 'C6', 'D6', 'E6', 'Ab6'))]; frost(8, 'E', (), .8)
for i, c, l in ((9, 'C', [(1.5, 'E6'), (3, 'G6')]), (10, 'F', [(0, 'A5'), (1.5, 'C6'), (3, 'F6')])): under(i, c, .95); glock(i * BAR + .5, l[0][1], .26); pad(i * BAR, BAR, CH[c][2][:3], .7)
under(11, 'G', .7); hit(22.79, 'C', 1.2, 1.1); drum(22.79, 1.3, 62); [glock(22.85 + k * .08, n, .3) for k, n in enumerate(('C6', 'E6', 'G6', 'C7'))]
frost(12, 'Dm', [(1, 'F6'), (2, 'E6')], .8)
for i, c, l in ((13, 'G', [(0, 'D6'), (1, 'G6'), (2, 'B6')]), (14, 'C', [(0, 'E6'), (1.5, 'G6'), (3, 'C7')]), (15, 'F', [(0, 'A6'), (1.5, 'F6'), (3, 'C6')]), (16, 'G', [(0, 'D6'), (2, 'G6')]), (17, 'C', [(0, 'G6'), (.75, 'E6'), (1.5, 'D6'), (2.5, 'E6'), (3.5, 'G5')])): bounce(i, c, .92, l); pad(i * BAR, BAR, CH[c][2][:3], .8)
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
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(NB)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
