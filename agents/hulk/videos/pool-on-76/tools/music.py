#!/usr/bin/env python3
"""Original 33.3 s bossa in D: nylon guitar, vibraphone, soft bass, shaker and rim, 16 bars of four at 115 beats a minute. It stops when somebody asks what holds the pool up,
climbs with the floors, thins out for the sky, and its tail wraps to the start. Every sound is made here except the piano samples. Usage: music.py <piano samples p-<note>.mp3> <vo times json> <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR = 48000; DUR = 33.3; BAR = DUR / 16; B = BAR / 4; N = int(round(SR * DUR)); T = N + SR * 8; rng = np.random.default_rng(76)
NAMES = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}
midi = lambda s: NAMES[s[:-1]] + 12 * (int(s[-1]) + 1); hz = lambda n: 440 * 2 ** ((midi(n) - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bank = {}
for f in Path(sys.argv[1]).glob('p-*.mp3'):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2); bank[midi(f.stem[2:])] = a[max(0, np.argmax(np.abs(a).max(1) > .004) - 60):]
bus = {k: np.zeros((T, 2)) for k in ('piano', 'gtr', 'vib', 'bass', 'pad', 'perc')}
def put(b, t, x): p = int(round(t * SR)) % N; x = x[:T - p]; bus[b][p:p + len(x)] += x
pan = lambda x, p: x[:, None] * [np.cos(p * np.pi / 2) * 1.2, np.sin(p * np.pi / 2) * 1.2]
def key(t, n, v, ln=1.6):
    m = midi(n); k = min(bank, key=lambda q: abs(q - m)); a = bank[k]; r = 2 ** ((m - k) / 12); L = int(min(len(a) / r - 2, ln * SR)); x = np.arange(L) * r; i = x.astype(int); fr = (x - i)[:, None]
    s = (a[i] * (1 - fr) + a[i + 1] * fr) * v; q = int(.25 * SR); s[-q:] *= np.linspace(1, 0, q)[:, None] ** 2; put('piano', t, filt(s, 1800 + 5200 * v))
def pluck(t, n, v, ln=.9, p=.4):                                    # a nylon string: a burst of soft noise in a tuned loop
    fr = hz(n); L = int((ln + .12) * SR); d = SR / fr - .5; M = int(d); fz = d - M; ex = np.zeros(L); b = filt(rng.standard_normal(M), 2300 + 1500 * v); ex[:M] = b - np.roll(b, int(M * .23)) * .8
    g = .9965 ** (220 / fr) * .996; a = np.zeros(M + 3); a[0] = 1; h = np.convolve([.5, .5], [1 - fz, fz]) * g; a[M:M + 3] = -h; s = lfilter([1], a, ex); s = filt(s, 85, 'high') * np.clip((ln + .12 - np.arange(L) / SR) / .1, 0, 1); put('gtr', t + rng.uniform(0, .004), pan(s / (np.abs(s).max() + 1e-9) * v, p))
def vib(t, n, v, ln=1.4, p=.6):
    fr = hz(n); x = np.arange(int((ln + .4) * SR)) / SR; s = (np.sin(2 * np.pi * fr * x) * np.exp(-x * 1.7) + .22 * np.sin(2 * np.pi * fr * 4 * x) * np.exp(-x * 7) + .05 * np.sin(2 * np.pi * fr * 10 * x) * np.exp(-x * 22)) * np.minimum(1, x / .003) * (1 + .22 * np.sin(2 * np.pi * 5.1 * x)) * np.clip((ln + .4 - x) / .35, 0, 1); put('vib', t + rng.uniform(0, .006), pan(s * v, p))
def bass(t, n, v, ln=.5):
    fr = hz(n); x = np.arange(int((ln + .2) * SR)) / SR; s = sum(np.sin(2 * np.pi * fr * h * x) / h ** 1.6 * np.exp(-x * (1.8 + h)) for h in range(1, 7)) * np.minimum(1, x / .006) * np.clip((ln + .2 - x) / .18, 0, 1); put('bass', t, pan(s * v, .5))
def pad(t, ln, ns, v):
    L = int((ln + 1.2) * SR); x = np.arange(L) / SR; e = np.sin(np.minimum(1, x / .8) * np.clip((ln + 1.2 - x) / 1.2, 0, 1) * np.pi / 2) ** 2; o = np.zeros((L, 2))
    for n in ns:
        for c in range(5): ph = 2 * np.pi * np.cumsum(hz(n) * 2 ** (rng.uniform(-8, 8) / 1200) * (1 + .0014 * np.sin(2 * np.pi * rng.uniform(4, 5.4) * x + rng.uniform(0, 6)))) / SR + rng.uniform(0, 6); o += pan(sum(np.sin(h * ph) / h ** 1.5 for h in range(1, 7)), rng.uniform(.2, .8))
    put('pad', t, filt(o, 1500) * e[:, None] * v / len(ns) / 5)
def shake(t, v, d=.05): x = np.arange(int(d * 3 * SR)) / SR; put('perc', t, pan(filt(rng.standard_normal(len(x)), (5200, 12000), 'band') * np.exp(-x / d * 2.4) * np.minimum(1, x / .009) * v, .68))
def rim(t, v): x = np.arange(int(.09 * SR)) / SR; put('perc', t, pan((np.sin(2 * np.pi * 1720 * x) + .6 * np.sin(2 * np.pi * 2480 * x)) * np.exp(-x * 75) * v, .34))
def kick(t, v): x = np.arange(int(.28 * SR)) / SR; put('perc', t, pan(np.sin(2 * np.pi * np.cumsum(50 + 50 * np.exp(-x * 40)) / SR) * np.exp(-x * 13) * np.minimum(1, x / .002) * v, .5))
CH = {'D': ('D2', 'A1', 'Fs3 Cs4 E4 A4'), 'Em': ('E2', 'B1', 'G3 D4 Fs4 B4'), 'A': ('A1', 'E2', 'G3 Cs4 Fs4 B4'), 'B7': ('B1', 'Fs2', 'A3 Ds4 Fs4 C5'), 'Bm': ('B1', 'Fs2', 'A3 D4 Fs4 Cs5'), 'G': ('G1', 'D2', 'Fs3 B3 D4 A4')}
SEQ = 'D D Em A D B7 Em A D Bm G A D Bm Em A'.split(); W = [.9, .45, .75, .85, 1, .9, 0, .85, 1, .95, .4, .9, 1, .9, .85, .8]      # weight of each bar; bar 6 is "two towers": only the climb
TUNE = {0: [(0, 'Fs5', 1), (1.5, 'E5', .5), (2, 'Cs5', 1), (3.5, 'E5', .5)], 2: [(0, 'D5', 1.5), (1.5, 'B4', .5), (2.5, 'Fs5', 1.5)], 3: [(.5, 'E5', 1), (2, 'Cs5', 1.5)], 4: [(0, 'Fs5', 1), (1.5, 'E5', .5), (2, 'Cs5', 1), (3.5, 'E5', .5)], 5: [(0, 'Ds5', 1.5), (1.5, 'Fs5', .5), (2.5, 'A5', 1.2)],
        8: [(0, 'Fs5', 1), (1.5, 'E5', .5), (2, 'A5', 1.6)], 9: [(0, 'Fs5', 1), (1.5, 'D5', .5), (2.5, 'Cs5', 1.4)], 10: [(.5, 'B5', 3)], 11: [(0, 'Cs5', 1), (1, 'E5', 1), (2, 'Fs5', 1.6)], 12: [(0, 'Fs5', 1), (1.5, 'E5', .5), (2, 'A5', 1), (3, 'Cs6', 1)], 13: [(0, 'B5', 1.5), (1.5, 'A5', .5), (2.5, 'Fs5', 1.4)],
        14: [(0, 'D5', 1), (1.5, 'E5', .5), (2, 'Fs5', 1.6)], 15: [(0, 'E5', 1.5), (2, 'Cs5', 1.5)]}
for b, (c, w) in enumerate(zip(SEQ, W)):
    at = lambda q: b * BAR + q * B; b1, b2, ch = CH[c]; ch = ch.split()
    if w:
        bass(at(0), b1, .85 * w, .7); w > .5 and (bass(at(1.5), b1, .4 * w, .22), bass(at(2), b2, .7 * w, .7), bass(at(3.5), b2, .36 * w, .22))
        for q in ((0, 1.5, 3) if b % 2 == 0 else (.5, 2, 3.5)) + ((2.5,) if w > .8 and b % 2 == 0 else ()):
            for i, n in enumerate(ch): pluck(at(q) + i * .008, n, (.34 - .03 * i) * (.55 + .45 * w), .85 if q < 3 else .6, .3 + .08 * i)
        for q, n, ln in TUNE.get(b, []): vib(at(q), n, .34 * w + .08, ln * B + .5); w > .6 and key(at(q), n, .16 * w, ln * B + .5)
        if w > .6:
            for e in range(16): shake(at(e / 4), (.17 if e % 4 == 2 else .09 if e % 2 == 0 else .05) * w)
            for q in ((0, 1.5, 3) if b % 2 == 0 else (1, 2.5)): rim(at(q), .10 * w)
            kick(at(0), .5 * w); kick(at(1.5), .22 * w); kick(at(2), .45 * w); kick(at(3.5), .2 * w)
    if b not in (6,): pad(at(0) - .15 if b else 0, BAR, ch, .55 * max(w, .55))
SC = 'E4 Fs4 G4 A4 B4 Cs5 D5 E5 Fs5 G5 A5 B5 Cs6 D6'.split()        # the floors: a climb from the end of the question to the click
t0, t1 = 12.35, 15.09
for i in range(22): u = i / 22; vib(t0 + (t1 - t0) * u ** .86, SC[min(13, int(u * 14))], .14 + .16 * u, .4, .35 + .3 * (i % 2)); i % 4 == 0 and bass(t0 + (t1 - t0) * u ** .86, 'A1', .4 + .3 * u, .3)
for n, v in (('D2', .6), ('A2', .5), ('Fs4', .45), ('Cs5', .42), ('E5', .42), ('A5', .4)): key(t1, n, v, 2.2)
kick(t1, .8); rim(t1, .2)
n = int(1.8 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 3.6)[:, None]; ir[:int(.01 * SR)] = 0; ir = filt(filt(ir, 5600), 260, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
dry = bus['piano'] * .8 + bus['gtr'] * .62 + bus['vib'] * .8 + bus['pad'] * .7; wet = np.stack([fftconvolve(dry[:, c], ir[:, c])[:T] for c in (0, 1)], 1); mix = dry + wet * .24 + filt(bus['bass'], 900) * .46 + bus['perc'] * .7
g = np.ones(N); a, b = int(11.62 * SR), int(12.2 * SR); fd = int(.2 * SR); g[a:a + fd] = np.linspace(1, .0, fd); g[a + fd:b] = .0; g[b:b + 4800] = np.linspace(.0, 1, 4800)      # "So what holds it up?": the band stops
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out *= g[:, None]; out = filt(np.concatenate([out, out]), 35, 'high')[N:]; out /= np.abs(out).max() / .8
vo = json.loads(Path(sys.argv[2]).read_text()); g = np.ones(N)                       # dip under the voice
for s, d in vo: g[int(max(0, s - .12) * SR):int(min(DUR, s + d + .1) * SR)] = .55
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[3], out * g[:, None], SR, subtype='PCM_16'); print('peak', round(float(np.abs(out).max()), 2), 'rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(16)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
