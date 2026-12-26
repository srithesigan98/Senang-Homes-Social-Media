#!/usr/bin/env python3
"""Original 39.6 s bed in D minor and F: 20 bars of four at 121 beats a minute, swung, tails wrap so the film loops.
A low clarinet that walks as if it owned the place, a bass on every beat, finger snaps; a melodica and ukulele when he gets the roof. A clock for the long wait, plucked strings on tiptoe for the paperwork.
All synthesised here. Usage: music.py <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 39.6; BAR = DUR / 20; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(57); R = Path(__file__).resolve().parent.parent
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
CH = {'Dm': ('D2', ['A3', 'D4', 'F4', 'A4']), 'Gm': ('G1', ['Bb3', 'D4', 'G4', 'Bb4']), 'A7': ('A1', ['A3', 'C#4', 'G4', 'A4']), 'F': ('F2', ['A3', 'C4', 'F4', 'A4']), 'Bb': ('Bb1', ['Bb3', 'D4', 'F4', 'Bb4']), 'C': ('C2', ['G3', 'C4', 'E4', 'Bb4']), 'Am': ('A1', ['A3', 'C4', 'E4', 'A4'])}
STEP = {'D2': ('D2', 'F2', 'G2', 'G#2'), 'G1': ('G2', 'F2', 'D2', 'C#2'), 'A1': ('A2', 'G2', 'E2', 'C#2'), 'F2': ('F2', 'A2', 'C3', 'A2'), 'Bb1': ('Bb2', 'A2', 'F2', 'D2'), 'C2': ('C2', 'E2', 'G2', 'E2')}
def strut(i, c, w=1., b0=0, b1=4, st=True):   # one bar of walking like you own the place: bass on every beat, snaps on two and four, a short chord after the beat
    b, ch = CH[c]
    for q in range(b0, b1):
        t = (i + q / 4) * BAR; bass(t, STEP[b][q], .82 * w, .42); (kick(t, .55 * w) if q % 2 == 0 else snap(t, .52 * w)); shaker(t + .64 * B, .3 * w); hat(t, .2 * w)
        if st: strum(t + .64 * B, ch, .24 * w, bool(q % 2), .16)
def sun(i, c, w=1., b0=0, b1=4):   # one bar of roof: open chords, straight-ahead, wide
    b, ch = CH[c]
    for q in range(b0, b1):
        t = (i + q / 4) * BAR; bass(t, STEP[b][0 if q % 2 == 0 else 2], .8 * w, .5); (kick(t, .6 * w) if q % 2 == 0 else snap(t, .5 * w)); strum(t, ch, .32 * w, False, .4); strum(t + .64 * B, ch, .24 * w, True, .26); shaker(t, .26 * w); shaker(t + .64 * B, .42 * w)
def tune(i, ns, v=.3, f=cl, up=0):   # (beat, length, note), swung
    for q, d, n in ns: q_ = int(q) + (.64 if q % 1 else 0); f((i + q_ / 4) * BAR, n[:-1] + str(int(n[-1]) + up), d * .86, v) if f in (cl, mel) else f((i + q_ / 4) * BAR, n, v)
B1 = [(0, .5, 'D4'), (.5, .5, 'F4'), (1, .9, 'G4'), (2, .5, 'G#4'), (2.5, .5, 'G4'), (3, .9, 'F4')]; B2 = [(0, .5, 'D4'), (.5, .5, 'C4'), (1, 1.6, 'D4'), (3, .4, 'A3'), (3.5, .4, 'C4')]
R1 = [(0, 1, 'A4'), (1, .5, 'C5'), (1.5, .5, 'A4'), (2, 1, 'F5'), (3, .5, 'E5'), (3.5, .5, 'C5')]; R2 = [(0, 1, 'D5'), (1, .5, 'C5'), (1.5, .5, 'Bb4'), (2, 1.6, 'A4')]; R3 = [(0, .5, 'Bb4'), (.5, .5, 'D5'), (1, .5, 'F5'), (1.5, .5, 'D5'), (2, .5, 'E5'), (2.5, .5, 'C5'), (3, .9, 'G4')]
# 0 s: he sits on the roof like he owns it
strut(0, 'Dm'); tune(0, B1, .4); strut(1, 'Dm', b1=2); tune(1, B2[:3], .36)
# 2.7 s: two kilos. Small notes for a small dog; the needle wobbles
for q, n in ((1.42, 'D5'), (1.52, 'A4'), (1.62, 'F5'), (1.72, 'D5')): kal(q * BAR, n, .34)
strut(2, 'Gm', .75, b1=3, st=False); [pluck((2 + q * .125) * BAR, n, .3, .5, .3) for q, n in enumerate(('G4', 'Bb4', 'D5', 'Bb4', 'G4'))]; kick(2.42 * BAR, .8)
# 5.3 s: three doors, each a step lower. Then nothing
for i, (q, n, b) in enumerate(((2.8, 'A4', 'A2'), (3.06, 'G4', 'G2'), (3.34, 'F4', 'F2'))): cl(q * BAR, n, .7, .3, -1.); bass(q * BAR, b, .8, .4); snap((q + .125) * BAR, .3)
for q in range(8): pluck((2.75 + q * .125) * BAR, ('A3', 'E4')[q % 2], .22, .4, .2)
cl(3.62 * BAR, 'E4', .9, .28, -1.); bass(3.62 * BAR, 'E2', .7, .4); kick(3.875 * BAR, 1.1); bass(3.875 * BAR, 'A1', 1., .9)
# 8.3 s: ropes. A chord that opens upwards until the park touches down
pad(4.2 * BAR, .92 * BAR, ['C4', 'F4', 'G4', 'C5'], .75); [glock((4.24 + q * .09) * BAR, n, .16 + .012 * q, .3 + .05 * q) for q, n in enumerate(('C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6'))]
for q in range(12): shaker((4.4 + q * .058) * BAR, .12 + .03 * q)
[tom((4.9 + q * .055) * BAR, 220 - 26 * q, .4) for q in range(4)]
# 10.1 s: his roof
kick(5.12 * BAR, 1.2); bass(5.12 * BAR, 'F2', 1., .9); strum(5.12 * BAR, ['A3', 'C4', 'F4', 'A4', 'C5'], .44, False, .9)
for q in range(8): shaker((5.42 + q * .1) * BAR, .22 + .03 * q); pluck((5.42 + q * .1) * BAR, ('F4', 'A4', 'C5', 'F5', 'G4', 'Bb4', 'D5', 'G5')[q], .32 + .015 * q, .3 + .05 * q, .5)
bass(5.5 * BAR, 'F2', .8, .5); bass(5.75 * BAR, 'G2', .8, .5); bass(6 * BAR, 'Bb2', .85, .5); kick(6 * BAR, .8)
# 12.4 s: grass, a hoop, a tunnel
sun(6, 'C', .9, b0=1); sun(7, 'F', 1.05, b1=2); tune(6, [(1, .5, 'G4'), (1.5, .5, 'C5'), (2, .5, 'E5'), (2.5, .5, 'G5'), (3, 1, 'F5')], .3, mel); mel(7 * BAR, 'A5', 1.2, .3); [glock((7 + q * .06) * BAR, n, .2) for q, n in enumerate(('A5', 'C6', 'F6'))]
# 15.1 s: jump, jump, jump, jump, jump
for i in range(5): t = 15.1 + i * .42; bass(t, ('D2', 'D2', 'E2', 'E2', 'F2')[i], .8, .25); pluck(t + .18, ('A4', 'A4', 'Bb4', 'Bb4', 'B4')[i], .42, .55, .3); snap(t + .29, .28); cl(t, ('D4', 'D4', 'E4', 'E4', 'F4')[i], .4, .22, 2.)
# 17.4 s: a human. Kind chords
sun(9, 'Bb', .8, b1=2); sun(9, 'C', .85, b0=2); bass(8.8 * BAR, 'G2', .7, .4); snap(8.9 * BAR, .3); tune(9, R3, .26, mel)
# 19.8 s: Talisa. The tune, properly
kick(10 * BAR, 1.1); sun(10, 'F', 1.05); tune(10, R1, .34, mel); tune(10, R1, .12, kal); pad(10 * BAR, 1.9 * BAR, ['A3', 'C4', 'F4'], .4); sun(11, 'Bb', 1., b1=3); tune(11, R2, .32, mel)
[pluck((11.8 + q * .036) * BAR, n, .34, .6 - .04 * q, .5) for q, n in enumerate(('F5', 'D5', 'C5', 'Bb4', 'G4', 'F4', 'D4'))]
# 24 s: into the pool, long and easy
kick(12.08 * BAR, .9); bass(12.08 * BAR, 'C2', .9, 1.); pad(12.05 * BAR, .75 * BAR, ['G3', 'C4', 'E4', 'Bb4'], .7); [glock((12.12 + q * .085) * BAR, n, .2, .35 + .05 * q) for q, n in enumerate(('C6', 'G5', 'E6', 'C6', 'G6', 'E6'))]; bass(12.5 * BAR, 'E2', .7, .5)
# 25.4 s: waiting. A slow bass, a clock, a beard
for i, c in ((13, 'Dm'), (14, 'Gm')):
    for q in range(4): bass((i + q / 4) * BAR, STEP[CH[c][0]][q], .7, .5)
    for q in range(8 if i == 13 else 7): put('perc', (i + q / 8) * BAR, tone(2100 if q % 2 else 1650, .06, [(1, .5, 70, 0), (2.3, .2, 90, 0)]), .6)
tune(13, [(0, 1.4, 'A4'), (1.5, .5, 'G4'), (2, 1.6, 'F4')], .28); cl(14.02 * BAR, 'G4', 1.5, .28); cl(14.42 * BAR, 'E4', .9, .26); cl(14.68 * BAR, 'D4', 1., .3, -2.); bass(14.68 * BAR, 'D2', .9, .8)
# 29.7 s: the paperwork, on tiptoe
for i, c in ((15, 'Dm'), (16, 'A7')):
    for q in range(8 if i == 15 else 7): t = (i + q / 8) * BAR; pluck(t, CH[c][1][(0, 2, 1, 3, 0, 2, 1, 3)[q]], .34, .4 + .02 * q, .22); (snap(t, .26) if q % 4 == 2 else shaker(t, .22)); (bass(t, STEP[CH[c][0]][q // 2], .7, .3) if q % 2 == 0 else None)
tune(15, B1, .24); kal(15.98 * BAR, 'A5', .4); kal(16.52 * BAR, 'C#6' if False else 'E5', .4); cl(16.1 * BAR, 'E4', .8, .24); cl(16.35 * BAR, 'G4', .8, .24)
# 33.4 s: the ask
kick(16.9 * BAR, 1.); sun(17, 'F'); tune(17, R1, .3, mel); sun(18, 'Bb', 1., b1=2); sun(18, 'C', .95, b0=2, b1=3); tune(18, R3[:6], .28, mel); pad(17 * BAR, 1.6 * BAR, ['A3', 'C4', 'F4'], .28)
# 37 s: a cat, in his seat. Four slow notes. A leap. Round again
for q, n, b in ((18.75, 'D4', 'D2'), (18.95, 'F4', 'F2'), (19.12, 'G4', 'G2'), (19.3, 'G#4', 'G#2')): cl(q * BAR, n, .55, .32); bass(q * BAR, b, .7, .3); snap((q + .08) * BAR, .3)
[pluck((19.5 + q * .032) * BAR, n, .3 + .02 * q, .3 + .05 * q, .4) for q, n in enumerate(('D4', 'F4', 'G4', 'A4', 'C5', 'D5'))]; kick(19.735 * BAR, .9); bass(19.735 * BAR, 'A1', .9, .5); cl(19.87 * BAR, 'C4', .42, .3)
n = int(1.1 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 6)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['wh'] * .7 + bus['mar'] * .5 + bus['glock'] * .7 + bus['perc'] * .22 + bus['pad'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['wh'] * .5 + bus['mar'] * .8 + filt(bus['bass'], 1400) * .62 + bus['perc'] * .5 + bus['glock'] * .55 + bus['pad'] * .5 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.5) * .8
import re; b = (R / 'tools/build.py').read_text(); vo = {k: float(v) for k, v in re.findall(r'"(vo\d\d)": ([\d.]+)', b)}; d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo.items(): g[int(max(0, s - .1) * SR):int((s + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16'); print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(20)], 'seam', float(np.abs(out[-1] - out[0]).max()))
