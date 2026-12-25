#!/usr/bin/env python3
"""Original 38.1 s bed: a waltz in G for plucked strings, tuba, kalimba and a small drum. 24 bars of three, tails wrap so the film loops.
Every neighbour is a layer: the drum leaves with the drill, the tune with the karaoke, the tuba with the furniture. What is left is a music box. It stops for "listen".
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 38.1; BAR = DUR / 24; B = BAR / 3; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(8); R = Path(__file__).resolve().parent.parent
NM = {'C#': 1, 'D#': 3, 'F#': 6, 'G#': 8} | dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bus = {k: np.zeros((T, 2)) for k in ('mar', 'bass', 'perc', 'glock', 'pad')}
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
CH = {'G': ('G2', ['G3', 'B3', 'D4', 'G4']), 'Em': ('E2', ['G3', 'B3', 'E4', 'G4']), 'C': ('C2', ['G3', 'C4', 'E4', 'G4']), 'D': ('D2', ['F#3', 'A3', 'D4', 'F#4']), 'Am': ('A2', ['A3', 'C4', 'E4', 'A4']), 'Bm': ('B2', ['F#3', 'B3', 'D4', 'F#4'])}
FIF = {'G2': 'D2', 'E2': 'B2', 'C2': 'G2', 'D2': 'A2', 'A2': 'E2', 'B2': 'F#2'}
def tuba(t, n, v, d=.42): f = hz(n); q = np.arange(int(d * SR)) / SR; x = sum(np.sin(2 * np.pi * f * h * q * (1 + .004 * np.exp(-q * 30))) / h ** 1.25 for h in range(1, 8)); put('bass', t, filt(x, 900) * np.minimum(1, q / .018) * np.minimum(1, (d - q) / .09) * v * .6)
def oom(i, c, w=1., low='tuba', drum=True, pah=True, alt=False):   # one bar of three: low note, two light chords
    t = i * BAR; b, ch = CH[c]; n = FIF[b] if alt else b
    if low: (tuba if low == 'tuba' else bass)(t, n, .8 * w)
    if pah:
        for q in (1, 2): strum(t + q * B, ch, .3 * w, q == 2, .34)
    if drum:
        kick(t, .8 * w); snap(t + B, .36 * w); snap(t + 2 * B, .3 * w)
        for q in range(6): shaker(t + q * B / 2, (.34 if q % 2 else .18) * w)
def box(i, ns, v=.5, pan=.55):   # the music box
    for q, n in ns: kal(i * BAR + q * B, n, v, pan); glock(i * BAR + q * B, n, v * .16)
T1 = [(0, 'D5'), (1, 'G5'), (2, 'B5')]; T2 = [(0, 'A5'), (1.5, 'G5'), (2, 'E5')]; T3 = [(0, 'C6'), (1, 'B5'), (2, 'G5')]; T4 = [(0, 'A5'), (1, 'F#5'), (2, 'D5')]; T5 = [(0, 'B5'), (.5, 'C6'), (1, 'D6'), (2, 'B5')]; T6 = [(0, 'E6'), (1, 'D6'), (2, 'B5')]; T7 = [(0, 'A5'), (.5, 'B5'), (1, 'C6'), (2, 'A5')]; T8 = [(0, 'G5'), (1, 'D5'), (2, 'G5')]
# bars 0 to 4: everyone at once, then one fewer, then one fewer
oom(0, 'G', 1.); oom(1, 'G', 1., alt=True)
for q, n in ((0, 'G4'), (1, 'B4'), (2, 'D5')): pluck(q * B, n, .5, .7, .4)
oom(2, 'C', .95, drum=False); oom(3, 'Am', .9, drum=False, pah=True)
t = 3.4 * BAR
for i, (q, n) in enumerate(((0, 'E2'), (1, 'E2'), (2, 'D#2'), (3, 'D2'))): tuba(t + q * B, n, .7 - .08 * i, .3)
# bars 5 and 6: night, and a boy with marbles
box(5, [(0, 'B4'), (2, 'G4')], .34); box(6, [(0, 'A4'), (1.5, 'F#4')], .3); pad(5 * BAR, 2 * BAR, ['E3', 'B3', 'G4'], .3)
# bar 7: morning, on tiptoe. bar 8: the floor is yours
box(7, [(0, 'D4'), (.5, 'E4'), (1, 'F#4'), (1.5, 'A4'), (2, 'B4'), (2.5, 'D5')], .4); bass(7 * BAR, 'D2', .55, .9)
for q in range(6): shaker(7 * BAR + q * B / 2, .1 + .04 * q)
oom(8, 'G', 1., 'pluck'); box(8, T1, .56); oom(9, 'Em', .95, 'pluck'); box(9, T2, .52); pad(8 * BAR, 3 * BAR, ['G3', 'D4', 'B4'], .3)
t = 10 * BAR; bass(t, 'D2', .8, .7); strum(t + B, CH['D'][1], .3); [kick(t + (1 + q / 4) * B, .24 + .08 * q) for q in range(8)]; [kal(t + (1 + q / 4) * B, n, .22 + .03 * q) for q, n in enumerate(('D4', 'E4', 'F#4', 'A4', 'B4', 'C5', 'D5', 'F#5'))]
# bars 11 to 14: somebody built it. The full band, and the tune in tune
for i, c, m, al in ((11, 'G', T5, 0), (12, 'C', T6, 0), (13, 'Am', T7, 0), (14, 'D', T4, 0)): oom(i, c, 1.08, alt=al); box(i, m, .62); [pluck(i * BAR + q * B, n[:-1] + str(int(n[-1]) - 1), .3, .3, .5) for q, n in m]; pad(i * BAR, BAR, CH[c][1][:3], .34)
kick(11 * BAR, 1.); glock(11 * BAR, 'G6', .3)
# bars 15 to 17: the name, soft as cotton
for i, c, m in ((15, 'G', [(0, 'B5'), (2, 'D6')]), (16, 'Em', [(0, 'B5'), (1, 'A5'), (2, 'G5')])): oom(i, c, .8, 'pluck', False); box(i, m, .5); pad(i * BAR, BAR, CH[c][1][:3], .4)
oom(17, 'C', .85, 'tuba', False); box(17, [(0, 'E5'), (1, 'G5')], .5)
# bars 18 and 19: the facts. Then the players hold their breath
oom(18, 'Am', 1., alt=False); box(18, T7, .56); oom(19, 'D', 1., drum=False); box(19, [(0, 'A5'), (1, 'F#5')], .5)
# bar 20 is empty on purpose. bars 21 and 22: the ask
oom(21, 'G', 1.); box(21, T1, .58); oom(22, 'C', 1.); box(22, T3, .56)
# bar 23: the neighbours come back
oom(23, 'D', .95); box(23, T4, .4)
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(24)], 'seam', float(np.abs(out[-1] - out[0]).max()))
