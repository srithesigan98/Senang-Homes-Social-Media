#!/usr/bin/env python3
"""Original 38.4 s bed: a surf tune in E minor at 150 beats a minute, 24 bars of four, tails wrap so the film loops.
Lift music while everybody waits on the valve, sleigh bells and an organ for Sweden, a very polite harp for the lobby, and nothing at all for the rubbish room.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 38.4; BAR = DUR / 24; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(8); R = Path(__file__).resolve().parent.parent
NM = {'C#': 1, 'D#': 3, 'F#': 6, 'G#': 8} | dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bus = {k: np.zeros((T, 2)) for k in ('mar', 'bass', 'perc', 'glock', 'pad', 'surf')}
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
def tick(t, v, lo=False):   # the clock: a dry wood tick, and a lower tock
    n = int(.05 * SR); q = np.arange(n) / SR; f = 1500 if lo else 2350; put('perc', t, (np.sin(2 * np.pi * f * q) * np.exp(-q * 150) + .5 * np.sin(2 * np.pi * f * 1.62 * q) * np.exp(-q * 210)) * v, .4 if lo else .6)
def twang(t, n, v, pan=.42, d=.6, drive=2.2):   # a bright steel string through a small, hot amplifier
    f = hz(n); L = int(round(SR / f)); x = rng.standard_normal(L); x = x - .55 * np.roll(x, L // 5); x -= x.mean(); m = int(d * SR); y = np.zeros(m); y[:min(L, m)] = x[:m]
    for i in range(L, m, L): e = min(i + L, m); p = y[i - L:i]; y[i:e] = (.9965 * (.72 * p + .28 * np.roll(p, 1)))[:e - i]
    y /= np.abs(y).max() + 1e-9; q = np.arange(m) / SR; y = np.tanh(filt(y, 4600) * drive) * (1 + .18 * np.sin(2 * np.pi * 6.4 * q)) * np.minimum(1, (d - q) / .05); put('surf', t, y * v * .55, pan, .003)
def trem(t, n, beats, v, pan=.42):   # picked twice as fast as anybody needs to
    k = int(round(beats * 4)); [twang(t + i * B / 4, n, v * (1 if i % 2 == 0 else .72), pan, .3) for i in range(k)]
def hat(t, v): n = int(.05 * SR); put('perc', t, filt(rng.standard_normal(n), 7000, 'high') * np.exp(-np.arange(n) / SR * 90) * v * .6, .66)
def tom(t, f, v): q = np.arange(int(.32 * SR)) / SR; put('perc', t, (np.sin(2 * np.pi * (f * q + 9 * (1 - np.exp(-q * 22)) * f / 160)) * np.exp(-q * 11) + filt(rng.standard_normal(len(q)), 1800) * np.exp(-q * 60) * .3) * v, .5 + (f - 120) / 400)
def organ(t, ns, d, v): q = np.arange(int(d * SR)) / SR; put('pad', t, sum(np.sin(2 * np.pi * hz(n) * h * q + 3 * i) * a for i, n in enumerate(ns) for h, a in ((1, 1), (2, .6), (3, .25), (4, .2))) * (1 + .14 * np.sin(2 * np.pi * 6.6 * q)) * np.minimum(1, q / .012) * np.minimum(1, (d - q) / .03) * v / len(ns), .45)
CH = {'Em': ('E2', ['G3', 'B3', 'E4']), 'G': ('G2', ['G3', 'B3', 'D4']), 'A': ('A2', ['A3', 'C#4', 'E4']), 'C': ('C2', ['G3', 'C4', 'E4']), 'D': ('D2', ['A3', 'D4', 'F#4']), 'B': ('B1', ['F#3', 'B3', 'D#4']), 'Am': ('A2', ['A3', 'C4', 'E4'])}
FIF = {'E2': 'B1', 'G2': 'D2', 'A2': 'E2', 'C2': 'G2', 'D2': 'A2', 'B1': 'F#2'}
def beat(i, c, w=1., half=False, chop=True, b0=0, b1=4):   # one bar of surf: walking bass, back beat, chopped chords
    t = i * BAR; b, ch = CH[c]
    for q in range(b0, b1):
        if not half or q % 2 == 0: bass(t + q * B, b if q % 2 == 0 else FIF[b], .85 * w, .5)
        hat(t + q * B, .5 * w); hat(t + (q + .5) * B, .8 * w)
        if q in ((2,) if half else (1, 3)): snap(t + q * B, .62 * w)
        if q in ((0,) if half else (0, 2)): kick(t + q * B, .95 * w)
        if q == 1 and not half: snap(t + (q + .5) * B, .4 * w)
        if chop and q in (1, 3): [twang(t + q * B + k * .008, n, .3 * w, .72, .16, 1.4) for k, n in enumerate(ch)]
    if b0 == 0 and b1 == 4 and not half: kick(t + 2.5 * B, .6 * w)
def line(i, ns, v=.62, tr=False, up=0):   # (beat, length, note)
    for q, d, n in ns:
        n = n[:-1] + str(int(n[-1]) + up); trem(i * BAR + q * B, n, d, v) if tr else twang(i * BAR + q * B, n, v, .4, max(.2, d * B * 1.05))
R1 = [(0, .5, 'E3'), (.5, .5, 'E3'), (1, .5, 'G3'), (1.5, .5, 'A3'), (2, 1, 'B3'), (3, .5, 'A3'), (3.5, .5, 'G3')]; R2 = [(0, .5, 'E3'), (.5, .5, 'E3'), (1, .5, 'D4'), (1.5, .5, 'B3'), (2, .5, 'A3'), (2.5, .5, 'G3'), (3, 1, 'F#3')]
M1 = [(0, 1, 'E4'), (1, .5, 'G4'), (1.5, .5, 'A4'), (2, 1.5, 'B4'), (3.5, .5, 'A4')]; M2 = [(0, 1, 'C5'), (1, 1, 'B4'), (2, 1, 'A4'), (3, 1, 'G4')]; M3 = [(0, 1, 'A4'), (1, .5, 'B4'), (1.5, .5, 'A4'), (2, 1, 'F#4'), (3, 1, 'D4')]; M4 = [(0, 1, 'B4'), (1, 1, 'A4'), (2, 1, 'F#4'), (3, 1, 'D#4')]
# bars 0 and 1: the dare. A push on 3.5 s, and everybody stops playing
beat(0, 'Em'); line(0, R1); beat(1, 'Em'); line(1, R2); kick(0, .5)
for q, n in ((0, 'E3'), (.5, 'E3')): twang(2 * BAR + q * B, n, .6, .4, .3)
kick(2 * BAR, 1.); snap(2 * BAR + .5 * B, .6)
# bars 3 and 4: lift music. The valve is closed
for i, (lo, ch, m) in enumerate((('C2', ['E4', 'G4', 'B4'], [(0, 'E5'), (.75, 'G5'), (1.5, 'B5'), (3, 'A5')]), ('D2', ['F#4', 'A4', 'C5'], [(0, 'G5'), (.75, 'E5'), (1.5, 'F#5'), (3, 'D5')]))):
    t = (3 + i) * BAR + (.1 if i == 0 else 0); t0 = (3 + i) * BAR; bass(t, lo, .7, .5); bass(t0 + 1.5 * B, FIF[lo], .5, .3); bass(t0 + 2 * B, lo, .6, .5)
    for q in (0, 1.5, 2.5): strum(max(t, t0 + q * B), ch, .26, False, .3)
    for q, n in m: glock(max(t, t0 + q * B), n, .3); kal(max(t, t0 + q * B), n[:-1] + '4', .3)
    for q in range(8): shaker(t0 + q * B / 2, .2 if q % 2 else .32)
# bar 5 (8.0 s): the fans run up
for i, n in enumerate(('E3', 'F3', 'F#3', 'G3')): trem(5 * BAR + i * B * .9, n, 1, .3 + .1 * i)
[snap(5 * BAR + q * B / 4, .1 + .032 * q) for q in range(14)]; [tom(5 * BAR + (2.5 + q * .25) * B, 210 - 22 * q, .5) for q in range(4)]
# bars 6 and 7: flat out under the road
beat(6, 'Em', 1.1); line(6, M1, .6, True); beat(7, 'C', 1.1, b1=2); line(7, [(0, 1, 'C5'), (1, 1, 'B4')], .6, True)
# 12.0 s: plop, plop, plop; a box, a truck, gone
bass(7 * BAR + 2 * B, 'B1', .8, .5); kick(7 * BAR + 2 * B, .9)
for q in (0, 1, 2, 3): bass(8 * BAR + q * B, ('E2', 'B1', 'E2', 'G2')[q], .75, .3); hat(8 * BAR + (q + .5) * B, .6)
line(8, [(1.5, .5, 'E3'), (2, .5, 'G3'), (2.5, .5, 'A3'), (3, .5, 'B3')], .5); snap(8 * BAR + B, .5); snap(8 * BAR + 3 * B, .5)
line(8, [(3.5, .5, 'D4')], .6); [tom(8 * BAR + (3.5 + q * .25) * B, 190 - 40 * q, .6) for q in range(2)]; kick(9 * BAR, .8); twang(9 * BAR, 'E3', .7, .4, .5); twang(9 * BAR, 'B3', .5, .45, .5)
# 15.0 s: Sweden, 1961. An organ in two, and a polite glockenspiel
for i, (c, m) in enumerate((('G', [(0, 'B5'), (1, 'D6'), (2, 'G6'), (3, 'D6')]), ('D', [(0, 'A5'), (1, 'D6'), (2, 'F#6'), (3, 'D6')]))):
    t = (9.5 + i) * BAR
    for q in range(4):
        if q % 2 == 0: bass(t + q * B, CH[c][0] if q == 0 else FIF[CH[c][0]], .7, .3)
        else: organ(t + q * B, CH[c][1], .16, .42)
        glock(t + q * B, m[q][1], .3)
t = 11.5 * BAR; bass(t - .0, 'G2', .7, .4); organ(t, CH['G'][1], .3, .4); glock(t, 'G6', .34)
# 18.8 s to 23.2 s: homes, counted, over a low string; then the bins
for i in range(9): n = ['E3', 'E3', 'G3', 'G3', 'A3', 'A3', 'B3', 'B3', 'D4'][i]; [twang((11.75 + i * .25) * BAR + q * B / 2, n, .26 + .03 * i, .4, .22) for q in range(2)]; bass((11.75 + i * .25) * BAR, 'E2' if i < 5 else 'C2', .6, .4); hat((11.75 + i * .25) * BAR + B / 2, .4 + .04 * i)
for q in range(4): kick((12 + q * .5) * BAR, .7)
[tom(13.75 * BAR + q * B / 2, 200 - 16 * q, .5 + .04 * q) for q in range(6)]; [snap(13.75 * BAR + q * B / 2, .3) for q in range(6)]
# bar 14.75 (23.6 s): the name. The tune, wide open
i0 = 14.75; beat(i0, 'Em', 1.05); line(i0, M1, .66, True); pad(i0 * BAR, BAR, ['E3', 'B3', 'G4'], .34); beat(i0 + 1, 'C', 1.05, b1=2); line(i0 + 1, [(0, 1, 'C5'), (1, 1, 'B4')], .62, True); pad((i0 + 1) * BAR, BAR * .5, ['E3', 'G3', 'C4'], .34); kick(16.4 * BAR, .7)
# 27.2 s: the lobby, on its best behaviour
for i, (c, m) in enumerate((('G', ('D4', 'G4', 'B4', 'D5')), ('C', ('E4', 'G4', 'C5', 'E5')))):
    for q in range(4 if i == 0 else 1): pluck((17 + i) * BAR + q * B, m[q], .5, .3 + .1 * q, .9); bass((17 + i) * BAR + q * B, CH[c][0], .3, .3) if q % 2 == 0 else None
pad(17 * BAR, 1.9, ['G3', 'B3', 'D4', 'G4'], .5)
# 29.4 s: no music for the rubbish room. Two low notes, and flies
bass(18.62 * BAR, 'E2', .7, .4); bass(18.87 * BAR, 'D#2', .7, .5)
# 30.4 s to 36 s: the answer, and the ask
for i, (c, m, tr) in enumerate((('G', [(0, 1, 'D4'), (1, .5, 'G4'), (1.5, .5, 'A4'), (2, 2, 'B4')], True), ('C', M2, False), ('Am', M3, False), ('B', M4, True))): b = 19 + i; beat(b, c, .92, b1=4 if i < 3 else 2); line(b, m if i < 3 else m[:2], .5, tr); pad(b * BAR, BAR, CH[c][1], .26)
kick(22.5 * BAR, .8); twang(22.5 * BAR, 'E3', .6, .4, .5)
# 36.4 s: one hi-hat while the hand comes down; the run into the first bar
for q in range(5): hat((22.75 + q * .125) * BAR, .34 + .04 * q)
for q, n in enumerate(('B2', 'D3', 'D#3', 'E3', 'F#3', 'G3', 'A3', 'B3')): twang((23.33 + q * .0835) * BAR, n, .36 + .04 * q, .4, .2)
[snap((23.5 + q * .0625) * BAR, .2 + .05 * q) for q in range(8)]
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['surf'] * .55 + bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['surf'] * .78 + bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(24)], 'seam', float(np.abs(out[-1] - out[0]).max()))
