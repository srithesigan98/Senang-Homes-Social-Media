#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best and the reels after it, a joget for Hari Raya in F, tiptoe in G minor. 19 bars of 2 s, 120 bpm.
Tiptoe under two big lenses, a joget for every Raya (2 s), three hiding places and three chords when she finds him (6.8, 7.8, 9.9 s), a music box for the packet (11.7 s), confetti, a brass sigh for ten ringgit (16 s), a march up ten floors, five thousand packets as one long run (21.1 s), one down, a boogie through 4,850 years (27.4 s), space, a flying saucer (31.9 s), a thud, the joget again and back on tiptoe.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.0; BAR = DUR / 19; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1218)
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
CH.update({'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'A4']), 'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'G4']), 'A': ('A2', 'E2', ['A3', 'Db4', 'E4', 'A4']), 'Bm': ('B1', 'Gb2', ['B3', 'D4', 'Gb4', 'B4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4'])})
ST = list(NM); up = lambda n, k: (lambda m: ST[m % 12] + str(m // 12))(NM[n[:-1]] + 12 * int(n[-1]) + k)   # k semitones up
def boogie(a, b, root, w=1.):  # eight to the bar: a walking bass, chords on the off-beat
    for k in range(int(round((b - a) / .125))):
        t = a + k * .125; r = up(root, (0, 4, 7, 9, 10, 9, 7, 4)[k // 2 % 8] + 12 * (k % 2))
        tuba(t, r, (.95 if k % 2 == 0 else .5) * w, .12); shaker(t, (.7 if k % 2 else .3) * w)
        if k % 4 == 0: kick(t, 1. * w)
        if k % 4 == 2: clap(t, .5 * w); [mar(t, up(root, 24 + q), .34 * w, .3 + .15 * i) for i, q in enumerate((4, 7, 10))]
def lull(t0, ns, st, v=.26, bass=()):  # a music box over two long notes
    box(t0, ns, st, v); [tuba(t0 + t, n, .42, .3) for t, n in bass]
def nursery(t0, t1, k, w=1.):  # oom-pah and a skipping tune, k semitones up
    tune = ['Gb4', 'A4', 'D5', 'A4', 'B4', 'A4', 'Gb4', 'E4']
    for q in range(int(round((t1 - t0) / .25))):
        t = t0 + q * .25; mar(t, up(tune[q % 8], k), .5 * w, .3 + .05 * (q % 8)); glock(t, up(tune[q % 8], k + 12), .1 * w)
        if q % 2 == 0: tuba(t, up('D2' if q % 4 == 0 else 'A2', k), .9 * w, .18); kick(t, .6 * w)
        else: [mar(t, up(n, k), .22 * w, .6) for n in ('A3', 'D4')]; snare(t, .22 * w)
BARS = ['Gm', 'F', 'Gm', 'Gm', 'Dm', 'A', 'F', 'Bb', 'Gm', 'C', 'C', 'C', 'F', 'F', 'Gm', 'Eb', 'Gm', 'F', 'C']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.6, .8, .7, .8, 1.2, 1.2, .8, .7, .8, .7, .7, .7, .8, .9, .7, .8, .8, .8, .6][i])
mel = lambda t0, st, ns, v=.45, pan=.4: [mar(t0 + k * st, n, v, pan + .03 * (k % 5)) for k, n in enumerate(ns) if n]
def stroll(t0, t1, cs, w=1.):  # soft off-beat chords over a walking bass
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .9 * w, .2); shaker(t, .3 * w)
        else: [mar(t, n, .3 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]; shaker(t, .55 * w)
def samba(t0, t1, cs, w=1.):  # a suitcase on wheels: sixteenth shaker, bass on one and the push
    for k in range(int(round((t1 - t0) / .125))):
        t = t0 + k * .125; a, b, ch = CH[cs[int(k // 16) % len(cs)]]; q = k % 16; shaker(t, (.75 if k % 4 == 0 else .35) * w)
        if q in (0, 6, 8, 14): tuba(t, a if q in (0, 14) else b, .95 * w, .18); kick(t, .75 * w)
        if q in (2, 5, 8, 11, 14): [mar(t, n, .34 * w, .3 + .13 * i) for i, n in enumerate(ch[1:])]
        if q in (4, 12): clap(t, .42 * w)
creep = lambda t0, n, w=1.: [(tuba(t0 + k * .25, ('G2', 'D2', 'Gb2', 'D2')[k % 4], .7 * w, .11), shaker(t0 + k * .25, .25 * w), mar(t0 + .125 + k * .25, ('D5', 'Db5', 'C5', 'Bb4', 'A4', 'Bb4', 'C5', 'Db5')[k % 8], .42 * w, .4)) for k in range(n)]
def joget(t0, t1, cs, w=1., tune=()):  # a Raya dance: three against two, hand drums, an accordion's off-beats
    for q in range(int(round((t1 - t0) / .125))):
        t = t0 + q * .125; a, b, ch = CH[cs[int(q // 16) % len(cs)]]; h = q % 8; shaker(t, (.6 if h % 2 == 0 else .3) * w)
        if h in (0, 3, 6): tuba(t, a if h == 0 else b, .95 * w, .17); kick(t, (.9 if h == 0 else .55) * w)
        if h in (2, 5): snare(t, .3 * w); [brass(t, .12, [n], .26 * w) for n in ch[1:]]
        if h in (4, 7): clap(t, .3 * w)
    for t, n in tune: mar(t0 + t, n, .58 * w, .42); glock(t0 + t, up(n, 12), .1 * w)
seq = lambda st, ns: [(k * st, n) for k, n in enumerate(ns) if n]
creep(0., 7, 1.1); stab(.02, ['Gm'[0] + '3', 'Bb3', 'D4'], 1.); [glock(.35 + k * .11, up('D6', -k), .16, .3 + .05 * k) for k in range(10)]; slide(1.72, ('D4', 'F4', 'A4', 'C5', 'F5'), .4)   # nothing but glasses
joget(2., 5., ['F', 'Bb', 'C'], 1.05, seq(.125, ('A4', None, 'C5', 'F5', None, 'E5', 'F5', None, 'G5', None, 'F5', 'D5', None, 'C5', 'D5', None, 'E5', None, 'G5', 'C5', None, 'Bb4', 'A4')))   # every Raya
creep(5.1, 4, 1.); slide(5.95, ('G4', 'A4', 'Bb4', 'C5'), .4)
[(creep(t0, n, 1.05), stab(t1, ch, 1.15), glock(t1 + .05, g_, .25)) for t0, n, t1, ch, g_ in ((6.08, 3, 6.82, ['Gb2', 'C3', 'Eb3', 'A3'], 'A5'), (7.2, 2, 7.76, ['G2', 'Db3', 'E3', 'Bb3'], 'Bb5'), (8.15, 6, 9.85, ['Ab2', 'D3', 'F3', 'B3'], 'B5'))]   # found, found, found
[(stab(t, ns, .95), snare(t, .4)) for t, ns in ((10.66, ['A2', 'E3', 'Db4']), (10.83, ['A2', 'E3', 'E4']), (11., ['A2', 'Db3', 'A4']))]; slide(11.35, ('E4', 'A4', 'Db5', 'E5'), .4)   # the evidence
stroll(11.7, 13.2, ['F'], .9); lull(11.75, ('C5', 'F5', 'A5', 'C6', 'A5', 'F5', 'C6', 'F6'), .19, .3, ((0., 'F2'), (.75, 'C2')))   # a green packet
stab(13.42, ['F3', 'C4', 'A4'], .9); joget(13.75, 15., ['Bb'], 1.05, seq(.125, ('F5', None, 'D5', 'F5', 'Bb5', None, 'A5', 'F5', None, 'G5'))); [glock(14.2 + k * .06, up('F6', (0, 4, 7, 12, 9, 5)[k % 6]), .14) for k in range(10)]   # for your deposit!
creep(15.05, 3, .8); [glock(15.35 + k * .1, up('C6', k * 2), .18) for k in range(5)]; [(brass(t, dd, [n, up(n, -5)], .85), tuba(t, up(n, -24), .7, .25)) for t, dd, n in ((15.98, .24, 'D4'), (16.26, .24, 'Db4'), (16.54, .24, 'C4'), (16.82, .45, 'B3'))]   # ten ringgit
march(17.3, 20.3, ['C', 'F'], .85, ((.0 + 17.55, 'E4'), (17.8, 'G4'), (18.05, 'C5'), (18.55, 'A4'), (18.8, 'G4'))); stab(19.92, ['G2', 'D3', 'B3', 'F4'], 1.1); [tuba(20.4 + k * .2, n, .7, .14) for k, n in enumerate(('G2', 'A2', 'B2'))]   # ten slices
disco(21.12, 22.62, ['C'], 1.); [mar(21.15 + k * .0625, up('C4', (0, 4, 7, 12)[k % 4] + 2 * (k // 4)), .28 + .008 * k, .2 + .025 * k) for k in range(24)]; stab(22.66, ['C3', 'G3', 'E4', 'C5'], 1.25); box(22.85, ('E6', 'G6', 'C6'), .11, .2)   # five thousand
tuba(23.55, 'C2', .9, .3); glock(23.62, 'G6', .3); stab(23.64, ['C3', 'G3'], .7); [glock(24.35 + k * .1, up('E6', -(k % 3) * 4 - k // 3), .17, .25 + .04 * k) for k in range(12)]; [mar(24.35 + k * .25, n, .4) for k, n in enumerate(('A4', 'G4', 'E4', 'D4', 'C4', 'A3'))]; stroll(25.85, 27.35, ['F'], .7); mel(25.95, .25, ('C5', 'A4', 'F4', 'G4', 'A4'), .4)   # one down
boogie(27.4, 29.4, 'G1', 1.05); [mar(27.45 + k * .0625, up('G3', (0, 2, 4, 7, 9)[k % 5] + 12 * (k // 5 % 3)), .24 + .006 * k, .2 + .02 * k) for k in range(30)]; stab(29.45, ['Eb3', 'Bb3', 'G4'], 1.1)   # Raya after Raya after Raya
lull(29.6, ('G5', 'Bb5', 'D6', 'G6', None, 'F6', 'D6', 'Bb5'), .24, .3, ((0., 'Eb2'), (1., 'Bb1'))); [glock(31.05 + k * .05, up('Eb6', (0, 7, 4, 12, 9, 16)[k]), .17) for k in range(6)]   # 6877
[mar(31.85 + k * .07, up('D5', (0, 6)[k % 2]), .3, .3 + .06 * k) for k in range(7)]; creep(32.4, 6, 1.05); stab(33.3, ['Gb2', 'C3', 'Eb3', 'A3'], 1.); [glock(33.95 + k * .06, up('G6', -k * 2), .17) for k in range(7)]; tuba(34.3, 'G1', 1.1, .4); kick(34.3, 1.1)   # the second one
joget(34.5, 37., ['F', 'C'], 1., seq(.125, ('A4', None, 'C5', 'F5', None, 'E5', 'F5', None, 'G5', None, 'F5', 'D5', None, 'C5', 'G4', None, 'E5', None, 'G5'))); [mar(36.9 + k * .055, up('D4', k), .3 + .01 * k, .25 + .025 * k) for k in range(18)]   # and into her glasses again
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
