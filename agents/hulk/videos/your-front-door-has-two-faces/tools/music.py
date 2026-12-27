#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in F major. 19 bars of 2 s, 120 bpm: the picture dances on the same beat.
Four coats of paint, one chord higher each time (0 to 1.7 s), a whistle and a thump (2.3 s), a school march with a snare (3.2 to 7.4 s), chalk on tiptoe (7.5 to 12.4 s), the ride up the building, one key higher per floor (12.5 to 17.5 s), a chord that matches (18.1 s), a rattle, a crash and a birthday tune that stops on "you" (21.7 s), a shy music box, one second of disco for the second face, disco for good on "inside" (25.7 to 27.4 s), a harpsichord for the fancy door, a fanfare for the letter (31.5 s), the music box, tiptoe with a paint roller, and a run back into the first bar.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.0; BAR = DUR / 19; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1111)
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
def disco(a, b, cs, w=1.):  # four on the floor from a to b, cut dead at b: octave bass, off-beat chords, claps
    for k in range(int(round((b - a) * 4)) + 1):
        t = a + k * .25
        if t > b - .06: break
        lo, hi, ch = CH[cs[int((t - a) / BAR) % len(cs)]]; h = round(t * 4) % 2
        tuba(t, lo if not h else lo[:-1] + str(int(lo[-1]) + 1), .9 * w, .2); shaker(t, (.8 if h else .35) * w)
        if not h: kick(t, 1. * w)
        else: [mar(t, n, .3 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]
        if round(t * 4) % 4 == 2: clap(t, .5 * w)
box = lambda t0, ns, st=.25, v=.24: [glock(t0 + k * st, n, v, .35 + .05 * (k % 6)) for k, n in enumerate(ns) if n]   # a music box
slide = lambda t0, ns, v=.42: [mar(t0 + k * .06, n, v, .3 + .05 * k) for k, n in enumerate(ns)]
def snare(t, v): n = int(.13 * SR); q = np.arange(n) / SR; put('perc', t, (filt(rng.standard_normal(n), [1400, 7500], 'band') * np.exp(-q * 34) + .5 * np.sin(2 * np.pi * 190 * q) * np.exp(-q * 40)) * v, .52)
def march(t0, t1, cs, w=1., lead=()):  # left, right, a roll into every second bar
    for k in range(int(round((t1 - t0) * 2))):
        t = t0 + k * .5; a, b, ch = CH[cs[int(k // 4) % len(cs)]]
        tuba(t, a if k % 2 == 0 else b, .95 * w, .2); kick(t, .7 * w); [mar(t + .25, n, .36 * w, .3 + .12 * q) for q, n in enumerate(ch[1:])]; snare(t + .25, .4 * w); snare(t + .375, .22 * w)
        if k % 4 == 3: [snare(t + .25 + q * .0625, .16 * w + .05 * q) for q in range(4)]
    for t, n in lead: brass(t, .2, [n], .55 * w); glock(t, n[:-1] + str(int(n[-1]) + 1), .16 * w)
def harp(t, n, v, pan=.5):  # a thin plucked string for the fancy door
    q = np.arange(int(.6 * SR)) / SR; put('mar', t, filt(saw(hz(n), q, 22), 700, 'high') * np.exp(-q * 9) * np.minimum(1, q / .001) * v, pan)
BARS = ['F', 'C', 'F', 'Bb', 'Dm', 'Gm', 'C', 'Dm', 'F', 'Bb', 'Gm', 'F', 'F', 'Bb', 'C', 'F', 'F', 'Dm', 'C']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.9, .7, .8, .8, .9, .9, .8, .8, .7, .9, .7, .8, 1.1, 1., .8, .8, .6, .6, .8][i])
for t, c in ((0, 'F'), (.375, 'Gm'), (.875, 'Bb'), (1.375, 'C')): disco(t, t + .375, [c], 1.1); [mar(t + .05 * k, n[:-1] + str(int(n[-1]) + 1), .4, .3 + .1 * k) for k, n in enumerate(CH[c][2])]   # four coats
stab(2.29, ['E2', 'Bb2', 'E3'], 1.1); [brass(2.52 + k * .17, .17 if k < 2 else .4, [n], .6) for k, n in enumerate(('Db4', 'C4', 'B3'))]   # the uniform, a sad trombone
march(3.25, 7.25, ['F', 'Bb'], 1., [(3.25, 'C4'), (3.5, 'F4'), (3.75, 'A4'), (4., 'C5'), (4.5, 'A4'), (4.75, 'C5'), (5.25, 'Bb4'), (5.5, 'D5')]); slide(5.66, ('F4', 'A4', 'C5', 'Eb5', 'Ab5'), .5); stab(6.4, ['F3', 'C4', 'F4'], .8); [brass(6.75 + k * .125, .12, [n], .5) for k, n in enumerate(('C4', 'F4', 'A4'))]; brass(7.125, .3, ['C5', 'A4'], .6)   # assembly
tiptoe(4, 'Dm', .8, [(1.1, 'A5'), (2., 'D6'), (3.4, 'F5')]); tiptoe(5, 'Gm', .8, [(.3, 'Bb5'), (1.6, 'D6'), (2.9, 'G5')]); box(12., ('C6', 'E6', 'G6'), .14, .24)   # chalk
for t0, d, r0, b in ((12.5, 2.2, ['F2', 'C2'], ('F4', 'A4', 'C5')), (14.7, .8, ['G2', 'D2'], ('G4', 'B4', 'D5')), (15.5, .85, ['A2', 'E2'], ('A4', 'Db5', 'E5')), (16.38, 1.15, ['Bb2', 'F2'], ('Bb4', 'D5', 'F5'))):   # one key higher per floor
    for k in range(int(d / .25)): t = t0 + k * .25; tuba(t, r0[k // 2 % 2], .85 if k % 2 == 0 else .3, .18); mar(t + .125, b[k % 3], .42, .35 + .1 * (k % 3)); shaker(t, .5); (k % 2 == 0) and kick(t, .75); (k % 4 == 2) and clap(t, .4)
[slide(t, ns, .4) for t, ns in ((14.58, ('D4', 'G4', 'B4', 'D5')), (15.4, ('E4', 'A4', 'Db5', 'E5')), (16.28, ('F4', 'Bb4', 'D5', 'F5')))]
[mar(16.95 + k * .125, n, .5, .3 + .04 * k) for k, n in enumerate(('A5', 'Bb5', 'A5', 'Gb5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4'))]; stab(18.12, ['F3', 'A3', 'C4', 'F4'], 1.); box(18.4, ('A5', 'C6', 'F6'), .12, .22)   # the pipe snakes down, and matches
[(tuba(19. + k * .25, 'Ab2' if k % 2 else 'G2', .6, .12), shaker(19.125 + k * .25, .5)) for k in range(5)]; stab(20.42, ['E2', 'Bb2', 'Eb3'], 1.1)   # rattle, crash
[(brass(20.86 + t, d, [n], .7), tuba(20.86 + t, b, .7, .16), kick(20.86 + t, .7)) for t, d, n, b in ((0, .12, 'F4', 'F2'), (.16, .12, 'A4', 'A2'), (.32, .12, 'C5', 'C3'), (.48, .28, 'F5', 'F2'))]; stab(21.7, ['Db3', 'G3', 'Bb3'], .8); [mar(21.95 + k * .16, n, .4) for k, n in enumerate(('E4', 'Eb4', 'D4'))]   # surprise. you.
box(22.8, ('C6', None, 'A5', 'F5', None, 'G5', 'A5'), .22, .24); disco(24.65, 25.2, ['F'], 1.); stab(25.22, ['E3', 'Bb3'], .4); disco(25.75, 27.45, ['F', 'Bb'], 1.2); [mar(25.75 + k * .125, n, .42, .7 - .03 * k) for k, n in enumerate(('C5', 'F5', 'A5', 'F5', 'C5', 'F5', 'C6', 'A5', 'D5', 'F5', 'Bb5', 'F5', 'D6'))]   # the other face
for k, (a, b, c) in enumerate((('F3', 'A4', 'C5'), ('A3', 'C5', 'F5'), ('C4', 'Bb4', 'E5'), ('F3', 'A4', 'F5'))): t = 27.5 + k * .375; harp(t, a, .34, .4); harp(t + .125, b, .3, .55); harp(t + .25, c, .3, .65)
brass(28.94, .5, ['F3', 'A3', 'C4', 'F4'], 1.); kick(28.94, .9); [harp(29.1 + k * .09, n, .26, .3 + .05 * k) for k, n in enumerate(('F4', 'A4', 'C5', 'F5', 'A5', 'C6'))]   # the curtain opens
tiptoe(15, 'Gm', .6, [(.2, 'D6'), (1.2, 'Bb5')]); [mar(30.85 + k * .1, n, .36) for k, n in enumerate(('C4', 'D4', 'E4', 'F4', 'G4', 'A4'))]; stab(31.48, ['F3', 'A3', 'C4', 'F4'], 1.); box(31.6, ('F6', 'A6', 'C7'), .1, .24)   # the letter
box(32.5, ('A5', None, 'C6', 'F6', None, 'E6', 'C6', None, 'D6', 'A5', None, 'G5'), .25, .24); [(tuba(32.5 + k * .5, n, .5, .2)) for k, n in enumerate(('F2', 'C2', 'D2', 'A2', 'Bb2', 'C2'))]
[(tuba(35.5 + k * .25, n, .6, .1), shaker(35.625 + k * .25, .4)) for k, n in enumerate(('D2', 'E2', 'F2', 'G2', 'Ab2', 'A2'))]; [mar(37. + k * .083, n, .34 + .02 * k, .3 + .05 * k) for k, n in enumerate(('C4', 'D4', 'E4', 'G4', 'A4', 'Bb4', 'C5'))]; disco(37.62, 38., ['C'], 1.1)   # the painter tiptoes in, lifts the roller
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
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(19)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
