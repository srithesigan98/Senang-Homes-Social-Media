#!/usr/bin/env python3
"""Original 48.5 s bed, synthesised here with our own synths: a polite bossa of the kind lifts play. A two-note lift bell is the motif. It goes sour when the lift says too heavy, waves off the gate, the roof and the garden, falls in love for four beats, tiptoes down a minor corridor, opens up for the tower, stops for the ding, and comes round to the lobby again. 24 bars; the last bar leads back into the first.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 48.5; BAR = DUR / 24; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(425)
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
def ep(t, notes, v, d=.9):  # electric piano: a sine with a bell on top, gently wobbling
    q = np.arange(int(d * SR)) / SR; w = 1 + .16 * np.sin(2 * np.pi * 5.2 * q)
    for i, n in enumerate(notes):
        f = hz(n); put('mar', t + i * .006, (np.sin(2 * np.pi * f * q + .9 * np.exp(-q * 7) * np.sin(2 * np.pi * f * q)) + .22 * np.sin(2 * np.pi * f * 4 * q) * np.exp(-q * 18)) * np.exp(-q * 3.2) * w * np.minimum(1, q / .004) * np.minimum(1, (d - q) / .08) * v * .62, .3 + .13 * i)
def rim(t, v): n = int(.05 * SR); q = np.arange(n) / SR; put('perc', t, (np.sin(2 * np.pi * 1720 * q) + .5 * filt(rng.standard_normal(n), [1500, 5000], 'band')) * np.exp(-q * 110) * v, .4)
CH = {'C': ('C2', 'G2', ['E4', 'G4', 'B4', 'D5']), 'A7': ('A2', 'E2', ['Db4', 'G4', 'Bb4', 'E5']), 'Dm': ('D2', 'A2', ['F4', 'A4', 'C5', 'E5']), 'G7': ('G2', 'D2', ['F4', 'A4', 'B4', 'E5']), 'F': ('F2', 'C2', ['E4', 'A4', 'C5', 'G4']), 'Fm': ('F2', 'C2', ['Eb4', 'Ab4', 'C5', 'G4']), 'Em': ('E2', 'B2', ['D4', 'G4', 'B4', 'Gb4']), 'Am': ('A2', 'E2', ['C4', 'E4', 'G4', 'B4']), 'E7': ('E2', 'B2', ['D4', 'Ab4', 'B4', 'E4']), 'Bb': ('Bb2', 'F2', ['D4', 'F4', 'A4', 'C5'])}
CLAVE = (0, .75, 1.5, 2.5, 3.25)
def bossa(i, c, w=1., lead=(), full=True):  # dotted bass, chords off the beat, rim on the clave
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .9), (1.5, b, .62), (2, b, .72), (3.5, a, .55)): tuba(t + q * B, n, v * w, .36)
    for q, v in ((.5, .5), (1.5, .34), (2.5, .46), (3, .3)): ep(t + q * B, ch, v * w, .55)
    for q in range(8): shaker(t + q * B / 2, (.42 if q % 2 else .22) * w)
    for q in (0, 1.5, 2, 3.5): kick(t + q * B, (.62 if q in (0, 2) else .34) * w)
    if full:
        for q in CLAVE: rim(t + q * B, .2 * w)
    for q, n in lead: glock(t + q * B, n, .24 * w)
def tip(i, c, w=1., lead=()):  # tiptoe: bass alone on the beat, one chord, brushes
    t = i * BAR; a, b, ch = CH[c]
    for q, n, v in ((0, a, .8), (1, b, .5), (2, a, .7), (3, b, .5)): tuba(t + q * B, n, v * w, .16)
    ep(t + 2.5 * B, ch, .3 * w, .4)
    for q in range(4): shaker(t + (q + .5) * B, .34 * w)
    for q, n in lead: glock(t + q * B, n, .22 * w)
BARS = ['C', 'A7', 'Dm', 'G7', 'Bb', 'C', 'A7', 'F', 'Dm', 'G7', 'Em', 'A7', 'F', 'Am', 'E7', 'Am', 'F', 'G7', 'C', 'C', 'F', 'Dm', 'G7', 'G7']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [1, 1, 1, .9, .5, .9, .9, 1, 1, 1, .8, .8, 1.3, .6, .6, .7, 1.2, 1.1, .5, 1, 1, 1, 1.1, 1][i])
bossa(0, 'C', 1.05, [(0, 'E6'), (1, 'C6'), (2.5, 'G5'), (3, 'B5')]); bossa(1, 'A7', 1., [(0, 'Db6'), (1.5, 'A5')])   # the lobby
bossa(2, 'Dm', 1., [(0, 'F6'), (.75, 'E6'), (1.5, 'D6'), (2.5, 'A5')])   # laundry
tip(3, 'G7', 1., [(0, 'D5'), (.5, 'F5'), (1, 'A5'), (1.5, 'B5')])   # squeezing in
tuba(4 * BAR, 'Bb2', .7); ep(4 * BAR, ['D4', 'Eb4', 'A4'], .42, 1.1); tuba(4 * BAR + 2 * B, 'E2', .55); glock(4 * BAR + 3 * B, 'Eb5', .16)   # too heavy: the tune goes sour
bossa(5, 'C', .95, [(0, 'E6'), (1, 'C6')], False); bossa(6, 'A7', 1., [(0, 'E5'), (.5, 'G5'), (1, 'Bb5'), (2.5, 'Db6')])   # the list, the gate
bossa(7, 'F', 1.05, [(0, 'A5'), (.75, 'C6'), (1.5, 'E6'), (2.5, 'A6')]); tip(8, 'Dm', 1., [(0, 'D6'), (2, 'A5')])   # the roof flies off, slippers
bossa(9, 'G7', 1., [(0, 'B5'), (.5, 'D6'), (1, 'F6'), (2, 'D6'), (3, 'B5')])   # the snails
tip(10, 'Em', .95, [(0, 'G5'), (1.5, 'B5')]); tuba(11 * BAR, 'A2', .6); ep(11 * BAR, CH['A7'][2], .4, 1.); tip(11, 'A7', .7, [(2, 'E5')])   # the last box
for q, n in ((0, 'C6'), (.75, 'E6'), (1.5, 'G6'), (2.5, 'E6'), (3.25, 'C6')): glock(12 * BAR + q * B, n, .24)
bossa(12, 'F', .9, (), False)   # one heart
tip(13, 'Am', .95, [(0, 'E5'), (3, 'E5')]); tip(14, 'E7', 1., [(q * .5, n) for q, n in enumerate(('E5', 'F5', 'Ab5', 'F5', 'E5', 'D5', 'E5', 'Ab5'))]); tip(15, 'Am', 1., [(0, 'A5'), (1.5, 'C6')])   # twelve doors
bossa(16, 'F', 1.1, [(0, 'A5'), (.5, 'C6'), (1, 'E6'), (1.5, 'G6'), (2.5, 'C6')]); bossa(17, 'G7', 1.05, [(0, 'D6'), (1.5, 'F6'), (2.5, 'B5')])   # the tower, the lift
for q, n in ((0, 'E5'), (.5, 'G5'), (1, 'B5')): glock(18 * BAR + q * B, n, .2)
tuba(18 * BAR, 'C2', .7); ep(18 * BAR, CH['C'][2], .45, 1.4)   # yes, and a hush for the ding
bossa(19, 'C', .85, [(0, 'E6'), (1, 'C6')], False)   # the cat
bossa(20, 'F', 1., [(0, 'A5'), (1.5, 'C6'), (2.5, 'E6')]); bossa(21, 'Dm', 1.05, [(0, 'D6'), (.5, 'D6'), (1, 'F6'), (2.5, 'A6')])   # the site, the comment
bossa(22, 'G7', 1.05, [(0, 'B5'), (1, 'D6'), (2, 'F6')]); bossa(23, 'G7', 1., [(0, 'D6'), (1, 'B5'), (2, 'G5'), (3, 'B5'), (3.5, 'D6')])   # follow, and back down to the lobby
n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .6 + bus['pad'] * .3 + bus['glock'] * .7 + bus['perc'] * .2 + bus['brass'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + bus['bass'] * .42 + bus['perc'] * .5 + bus['glock'] * .5 + bus['brass'] * .4 + bus['pad'] * .26 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.6) * .8
d = json.loads((R / 'assets/vo/durations.json').read_text()); sys.path.insert(0, str(R / 'tools')); sys.dont_write_bytecode = True; import film; vo, s = [], .1
for k in sorted(d): vo.append((k, s)); s += d[k] + film.GAP.get(k, .3)
g = np.ones(N)
for k, s in vo: g[int(max(0, float(s) - .1) * SR):int((float(s) + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16')
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(24)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
