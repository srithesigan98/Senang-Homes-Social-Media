#!/usr/bin/env python3
"""Original 33 s tune: marimba, piano, plucked bass and brushes in C, 15 bars of four. Two beats last 1.1 s, one hit of the rally, so the ball keeps time.
It stops when the ball is missed, starts again when it lands, climbs with the floors, and its tail wraps to the start.
Usage: music.py <folder with piano samples p-<note>.mp3> <vo start times json> <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 33.0; B = .55; BAR = 4 * B; T0 = .28; N = int(SR * DUR); T = N + SR * 8; rng = np.random.default_rng(3)
NAMES = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}
midi = lambda s: NAMES[s[:-1]] + 12 * (int(s[-1]) + 1); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bank = {}
for f in Path(sys.argv[1]).glob('p-*.mp3'):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2); bank[midi(f.stem[2:])] = a[max(0, np.argmax(np.abs(a).max(1) > .004) - 60):]
bus = {k: np.zeros((T, 2)) for k in ('piano', 'mar', 'bass', 'pad', 'perc')}
def put(b, t, x): p = int(round(t * SR)); x = x[:T - p]; bus[b][p:p + len(x)] += x
pan = lambda x, p: x[:, None] * [np.cos(p * np.pi / 2) * 1.2, np.sin(p * np.pi / 2) * 1.2]
def key(t, n, v, ln=1.6):
    m = midi(n) if isinstance(n, str) else n; k = min(bank, key=lambda q: abs(q - m)); a = bank[k]; r = 2 ** ((m - k) / 12); L = int(min(len(a) / r - 2, ln * SR)); x = np.arange(L) * r; i = x.astype(int); fr = (x - i)[:, None]
    s = (a[i] * (1 - fr) + a[i + 1] * fr) * v; q = int(.25 * SR); s[-q:] *= np.linspace(1, 0, q)[:, None] ** 2; put('piano', t + rng.uniform(0, .006), filt(s, 1800 + 5200 * v))
def mar(t, n, v, p=.5):
    m = midi(n) if isinstance(n, str) else n; fr = hz(m); d = 5.5 + (m - 60) * .16; x = np.arange(int(1.1 * SR)) / SR; s = (np.sin(2 * np.pi * fr * x) * np.exp(-x * d) + .28 * np.sin(2 * np.pi * fr * 3.93 * x) * np.exp(-x * d * 3.2) + .09 * np.sin(2 * np.pi * fr * 9.2 * x) * np.exp(-x * d * 7)) * np.minimum(1, x / .002)
    s[:240] += rng.standard_normal(240) * .05; put('mar', t + rng.uniform(0, .005), pan(s * v, p))
def bass(t, n, v, ln=.5):
    fr = hz(midi(n)); x = np.arange(int((ln + .25) * SR)) / SR; s = sum(np.sin(2 * np.pi * fr * h * x) / h ** 1.5 * np.exp(-x * (2.2 + h * 1.1)) for h in range(1, 7)) * np.minimum(1, x / .004) * np.clip((ln + .25 - x) / .2, 0, 1); put('bass', t, pan(s * v, .5))
def pad(t, ln, ns, v):
    L = int((ln + 1.2) * SR); x = np.arange(L) / SR; e = np.sin(np.minimum(1, x / .8) * np.clip((ln + 1.2 - x) / 1.2, 0, 1) * np.pi / 2) ** 2; o = np.zeros((L, 2))
    for n in ns:
        for c in range(5):
            ph = 2 * np.pi * np.cumsum(hz(midi(n)) * 2 ** (rng.uniform(-8, 8) / 1200) * (1 + .0014 * np.sin(2 * np.pi * rng.uniform(4, 5.4) * x + rng.uniform(0, 6)))) / SR + rng.uniform(0, 6); o += pan(sum(np.sin(h * ph) / h ** 1.5 for h in range(1, 7)), rng.uniform(.2, .8))
    put('pad', t % DUR, filt(o, 1500) * e[:, None] * v / len(ns) / 5)
def brush(t, v, d=.09, p=.6): x = np.arange(int(d * 3 * SR)) / SR; put('perc', t, pan(filt(rng.standard_normal(len(x)), (4200, 11000), 'band') * np.exp(-x / d * 2.6) * np.minimum(1, x / .004) * v, p))
def kick(t, v): x = np.arange(int(.32 * SR)) / SR; put('perc', t, pan(np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-x * 38)) / SR) * np.exp(-x * 11) * np.minimum(1, x / .002) * v, .5))
def snap(t, v): x = np.arange(int(.16 * SR)) / SR; put('perc', t, pan(filt(rng.standard_normal(len(x)), (1500, 3600), 'band') * np.exp(-x * 42) * v, .45))
at = lambda bar, beat=0: T0 + bar * BAR + beat * B
#      bar: bass notes, chord, marimba eighths, weight   (bar 1 is the fall: no music)
CH = {0: ('C2', 'G2', ['E4', 'G4', 'C5'], 'C4 G4 E4 C5 G4 E4 G4 C5', .75), 2: ('A1', 'E2', ['E4', 'G4', 'C5'], 'A3 E4 C4 G4 E4 C4 E4 G4', .5), 3: ('F1', 'C2', ['E4', 'A4', 'C5'], 'F3 C4 A3 E4 C4 A3 C4 E4', .55),
      4: ('C2', 'G2', ['E4', 'G4', 'D5'], 'C4 G4 E4 D5 G4 E4 G4 D5', .7), 5: ('G1', 'D2', ['D4', 'G4', 'B4'], 'G3 D4 B3 G4 D4 B3 D4 G4', .7), 6: ('F1', 'C2', ['F4', 'A4', 'C5'], None, .8), 7: ('G1', 'D2', ['F4', 'G4', 'B4'], None, .95),
      8: ('C2', 'G2', ['E4', 'G4', 'C5'], 'C4 G4 E4 C5 G4 E4 G4 C5', 1), 9: ('A1', 'E2', ['E4', 'G4', 'C5'], 'A3 E4 C4 G4 E4 C4 E4 G4', 1), 10: ('F1', 'C2', ['E4', 'A4', 'C5'], 'F3 C4 A3 E4', .7), 11: ('C2', 'G2', ['E4', 'G4', 'D5'], 'C4 G4 E4 D5 G4 E4 G4 D5', .9),
      12: ('A1', 'E2', ['E4', 'A4', 'C5'], 'A3 E4 C4 A4 E4 C4 E4 A4', .85), 13: ('F1', 'C2', ['E4', 'A4', 'C5'], 'F3 C4 A3 E4 C4 A3 C4 E4', .85), 14: ('G1', 'D2', ['F4', 'G4', 'C5'], 'G3 D4 B3 F4 D4 B3 D4 F4', .7)}
TUNE = {0: [(0, 'E5', 1), (1, 'G5', .5), (1.5, 'A5', 1), (2.5, 'G5', 1)], 4: [(0, 'E5', 1), (1, 'G5', .5), (1.5, 'D5', 1.5)], 5: [(0, 'D5', 1), (1, 'E5', .5), (1.5, 'B4', 1.5)], 8: [(0, 'E5', 1), (1, 'G5', .5), (1.5, 'A5', 1), (2.5, 'G5', 1)], 9: [(0, 'E5', 1), (1, 'D5', .5), (1.5, 'C5', 1.5)],
        11: [(0, 'E5', 1), (1, 'G5', .5), (1.5, 'A5', 1), (2.5, 'C6', 1.3)], 12: [(0, 'A5', 1), (1, 'G5', .5), (1.5, 'E5', 1.5)], 13: [(0, 'C5', 1), (1, 'D5', .5), (1.5, 'E5', 1), (2.5, 'A5', 1)], 14: [(0, 'G5', 2.4)]}
for b, (b1, b2, ch, arp, w) in CH.items():
    bass(at(b), b1, .8 * w, .8); bass(at(b, 1.5), b2, .5 * w, .3); bass(at(b, 2), b1, .6 * w, .6); (w > .6) and bass(at(b, 3.5), b2, .4 * w, .25)
    if arp:
        for i, n in enumerate(arp.split()): mar(at(b, i / 2), n, (.42 if i % 4 == 0 else .3) * (.6 + .4 * w), .32 if i % 2 else .62)
    if w >= .7 and b not in (6, 7):
        for q in (.5, 1.5, 2.5, 3.5): [key(at(b, q), n, .17 * w, .34) for n in ch]
    for q, n, ln in TUNE.get(b, []): key(at(b, q), n, .5 * w + .08, ln * B + .8); mar(at(b, q), n, .2 * w, .5)
    if b not in (0,): pad(at(b) - .15, BAR, ch, .5 * w)
    if w >= .7:
        for q in range(4): brush(at(b, q + .5), .20 * w); brush(at(b, q), .10 * w, .05)
        kick(at(b), .62 * w); kick(at(b, 2), .5 * w); b >= 8 and b != 10 and (snap(at(b, 1), .22 * w), snap(at(b, 3), .24 * w))
SC = [0, 2, 4, 5, 7, 9, 11]                                                           # the floors: one long climb in sixteenths, into the click on the last beat of bar 7
for i in range(30): d = i + 0; m = 53 + 12 * (d // 7) + SC[(d + 3) % 7] - (0 if (d % 7) < 4 else -12) - 5; mar(at(6, i / 4), m, .22 + .012 * i, .35 + .3 * (i % 2)); i % 2 == 0 and key(at(6, i / 4), m, .16 + .010 * i, .5)
for n, v in (('C3', .6), ('G3', .45), ('E4', .45), ('C5', .5), ('E5', .5), ('G5', .45)): key(at(7, 3), n, v, 2.2)
kick(at(7, 3), .8); snap(at(7, 3), .4)
for i in range(16): mar(at(10, 1.6 + i / 8), ['E6', 'F6'][i % 2], .13 * (1 - i / 22), .5 + .3 * np.sin(i))    # a shiver for the ice bath
n = int(1.8 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 3.6)[:, None]; ir[:int(.01 * SR)] = 0; ir = filt(filt(ir, 5600), 260, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
dry = bus['piano'] * 1.0 + bus['mar'] * .62 + bus['pad'] * .75; wet = np.stack([fftconvolve(dry[:, c], ir[:, c])[:T] for c in (0, 1)], 1); mix = dry + wet * .26 + filt(bus['bass'], 900) * .42 + bus['perc'] * .7
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
g = np.ones(N); a, b = int(2.2 * SR), int(4.60 * SR); fd = int(.16 * SR); g[a:a + fd] = np.linspace(1, 0, fd); g[a + fd:b] = 0; g[b:b + 480] = np.linspace(0, 1, 480); out *= g[:, None]          # the missed ball stops the band
out = filt(np.concatenate([out, out]), 35, 'high')[N:]; out /= np.abs(out).max() / .8
vo = json.loads(Path(sys.argv[2]).read_text()); g = np.ones(N)                       # dip under the voice
for s, d in vo: g[int(max(0, s - .12) * SR):int(min(DUR, s + d + .1) * SR)] = .55
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[3], out * g[:, None], SR, subtype='PCM_16'); print('peak', round(float(np.abs(out).max()), 2), 'rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(15)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
