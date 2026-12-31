#!/usr/bin/env python3
"""Original 41.8 s bed, synthesised here with the synths of the reels before it, new tune in G minor and B flat major. 21 bars, 120.6 bpm.
Night watch on tiptoe: a scale that climbs one step for every row of lights, and one step too many (0 s), a lift bell that says one thing and a window that says another (3.7 s), a long glissando up a very high wall to a light bulb (6.8 s), a cheerful bit of carpentry, one note for each plank and each stair (11.7 s), the bedroom lullaby and a paper that rolls down it (15.2 s), two polite questions and then nothing, for the cricket (18.4 s), a weightlifter's march that sags (23.9 s), a doorbell for the visitor (26.8 s), a held breath, two knocks and a fanfare on a toy trumpet (30.5 s), the count again from far away (34 s), and once more from one (37.3 s).
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 41.8; BAR = DUR / 21; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1928)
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
mel = lambda t0, st, ns, v=.45, pan=.4: [mar(t0 + k * st, n, v, pan + .03 * (k % 5)) for k, n in enumerate(ns) if n]
Q = json.loads((R / 'assets/lib/cues.js').read_text().split('window.CUES = ')[1].rstrip().rstrip(';')); c = lambda v, i: Q[v][i][1]; e = lambda v: Q[v][-1][2]
BARS = ['Gm', 'Gm', 'Eb', 'Cm', 'F', 'Bb', 'Bb', 'F', 'Eb', 'Cm', 'Gm', None, 'Gm', 'D', 'Bb', 'F', 'D', 'Gm', 'Eb', 'Bb', 'D']
for i, k in enumerate(BARS):
    if k: pad(i * BAR, BAR, CH[k][2][:3], [.7, .7, .7, .8, .9, 1., .8, .8, .7, .7, .6, 0, .9, .9, .8, .8, .5, .9, .9, .8, .8][i])
def cel(t, n, v=.3, pan=.58, d=1.1):  # a celesta: soft hammer, two partials, a little wood
    q = np.arange(int(d * SR)) / SR; f = hz(n); x = np.sin(2 * np.pi * f * q) * np.exp(-q * 4.2) + .3 * np.sin(2 * np.pi * 4 * f * q) * np.exp(-q * 13) + .12 * filt(rng.standard_normal(len(q)), [1500, 4200], 'band') * np.exp(-q * 160)
    put('glock', t, x * np.minimum(1, q / .003) * np.minimum(1, (d - q) / .05) * v, pan)
def piz(t, n, v=.4, pan=.4, d=.42):  # a plucked cello string
    q = np.arange(int(d * SR)) / SR; f = hz(n) * (1 + .006 * np.exp(-q * 40)); x = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h ** 1.25 * np.exp(-q * (6 + 3.2 * h)) for h in range(1, 9)); put('mar', t, x * np.minimum(1, q / .002) * np.minimum(1, (d - q) / .04) * v, pan)
def toy(t, d, n, v=.3, pan=.5):  # a toy trumpet
    q = np.arange(int(d * SR)) / SR; f = hz(n) * (1 + .007 * np.sin(2 * np.pi * 5.5 * q) * np.minimum(1, q / .2)); x = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h ** .8 for h in range(1, 9)); put('brass', t, filt(x, [420, 3400], 'band') * np.minimum(1, q / .015) * np.minimum(1, (d - q) / .05) * v, pan)
whis = lambda t, n, v, pan=.5: toy(t, .12, n, v, pan)
def sneak(t0, t1, cs, w=1., st=.25):  # on tiptoe: a plucked bass on the beat, a tick between, a chord every fourth
    for k in range(int(round((t1 - t0) / st))):
        t = t0 + k * st; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .8 * w, .13); piz(t, up(a if k % 4 == 0 else b, 12), .5 * w, .35)
        else: shaker(t, .5 * w)
        if k % 4 == 3: [piz(t, n, .24 * w, .5 + .12 * q) for q, n in enumerate(ch[1:])]
def jig(t0, t1, cs, w=1., st=.25):  # a carpenter whistling: bass, chord, bass, chord, and a clap
    for k in range(int(round((t1 - t0) / st))):
        t = t0 + k * st; a, b, ch = CH[cs[int(k // 4) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .95 * w, .18); kick(t, .75 * w)
        else: [mar(t, n, .3 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]; clap(t, .28 * w)
        shaker(t + st / 2, .35 * w)
run = lambda t0, n0, ks, st=.05, v=.34, f=None: [(f or mar)(t0 + i * st, up(n0, k), v, .3 + .04 * (i % 10)) for i, k in enumerate(ks)]
bell = lambda t0, n0, ks, st=.06, v=.2: [glock(t0 + i * st, up(n0, k), v) for i, k in enumerate(ks)]
tune = lambda t0, ns, st=.125, v=.3, f=cel: [f(t0 + i * st, n, v) for i, n in enumerate(ns) if n]
MAJ = (0, 4, 7, 12, 16, 19, 24)
G19 = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19, 20, 22, 24, 26, 27, 29, 31]   # nineteen steps up G minor: one for each row

F0, N19 = c('vo01', 4) + .08, c('vo01', 9) - .02
[(cel(.12 + (F0 - .12) * k / 17, up('G4', G19[k]), .22 + .006 * k), piz(.12 + (F0 - .12) * k / 17, up('G3', G19[k]), .3, .35)) for k in range(18)]; sneak(0., 1.25, ['Gm'], .8)   # eighteen
stab(F0 + .02, ['G3', 'Bb3', 'D4', 'G4'], .75); [tuba(1.75 + k * .25, ('G2', 'D2')[k % 2], .7, .12) for k in range(4)]; cel(N19 - .15, up('G5', 17), .3); stab(N19, ['Ab3', 'C4', 'Gb4', 'Ab4'], 1.15); cel(N19 + .02, up('G5', 20), .4); [tuba(N19 + .3 + k * .12, up('Ab2', -k), .6, .1) for k in range(4)]   # and one too many
sneak(3.75, 6.7, ['Eb', 'Cm'], .95); bell(c('vo02', 3) + .02, 'G5', (0,), .1, .3); bell(c('vo02', 3) + .16, 'Eb5', (0,), .1, .26); tune(c('vo02', 4) + .06, ('G4', 'Bb4', 'C5', 'Eb5'), .11, .26); stab(c('vo02', 7), ['F3', 'A3', 'C4', 'Eb4'], 1.05); [toy(c('vo02', 7) + .5 + k * .16, .13, n, .2) for k, n in enumerate(('Eb5', 'D5', 'Db5'))]   # lift and lights
sneak(6.95, 8.7, ['Cm'], .75); tune(7.3, ('C5', None, 'Eb5', None, 'D5', 'C5', None, 'G4', None, 'C5'), .14, .24); UP = c('vo03', 7); HI = c('vo03', 8); ID = c('vo03', 14)
run(HI - .1, 'F3', [q + 12 * o for o in range(4) for q in (0, 2, 4, 5, 7, 9, 10)][:26], (ID - HI) / 26, .26, piz); [cel(HI + .1 + k * .19, up('F5', (0, 4, 7, 10, 12, 16, 19, 22)[k % 8]), .16) for k in range(int((ID - HI - .1) / .19))]; stab(ID, ['Bb3', 'D4', 'F4', 'Bb4'], 1.25); bell(ID + .02, 'Bb5', MAJ, .05, .24)   # up, and up, and a bulb
P0 = c('vo04', 0) + .07; [(piz(P0 + k * .13, up('Bb3', (0, 2, 4, 5, 7, 9)[k]), .6), tuba(P0 + k * .13, up('Bb1', (0, 2, 4, 5, 7, 9)[k]), .6, .1)) for k in range(6)]; stab(c('vo04', 4), ['Bb3', 'D4', 'F4'], 1.); S0 = c('vo04', 6) - .06; run(S0, 'F4', (0, 2, 4, 5, 7, 9), .07, .5, piz); jig(S0 + .5, 15.1, ['Bb', 'F'], .95); tune(S0 + .5, ('F5', 'D5', 'F5', 'G5', None, 'F5', 'D5', 'Bb4', 'C5'), .125, .24, whis); bell(c('vo04', 9) + .18, 'F6', (0, 5, 9, 12), .06, .24)   # planks, stairs, lamp
[cel(15.25 + k * .167, n, .26) for k, n in enumerate(('Bb4', 'D5', 'F5', 'Eb5', 'D5')) if n]; tuba(15.25, 'Bb2', .6, .5); R0 = c('vo05', 1) + .02; run(R0, 'G5', [-q for q in (0, 1, 3, 5, 7, 8, 10, 12, 13, 15, 17, 19)], .083, .36, piz); [tuba(R0 + k * .25, ('G2', 'D2')[k % 2], .7, .12) for k in range(5)]; stab(R0 + 1.02, ['G3', 'Bb3', 'Eb4'], .8); stab(c('vo05', 8) - .34, ['F3', 'A3', 'Eb4'], 1.15); [toy(c('vo05', 8) + .1 + k * .13, .11, n, .18) for k, n in enumerate(('C5', 'A4'))]   # another floor level
sneak(18.45, 20.6, ['Gm'], .8); [stab(p, ns, .8) for p, ns in ((c('vo06', 3), ['G3', 'Bb3', 'D4']), (c('vo06', 5), ['A3', 'C4', 'D4']))]; tune(c('vo06', 6), ('D5', None, 'G5', None, 'Gb5', None, 'A5'), .11, .26); tuba(c('vo06', 6), 'D2', .7, .3); tune(c('vo06', 10), ('D5', None, 'G5', None, 'A5', None, 'C6'), .11, .26); tuba(c('vo06', 10), 'D2', .7, .3)   # may I, and may I: no answer
L0 = c('vo07', 0) - .3; SO = c('vo07', 5) + .02; TOO = c('vo07', 7) + .02; [(tuba(L0 + k * .25, ('G2', 'D2')[k % 2], 1., .2), kick(L0 + k * .25, .9), snare(L0 + .125 + k * .25, .25)) for k in range(int((SO - L0) / .25))]; [brass(L0 + .05 + k * .375, .3, ['G3', 'Bb3', up('D4', k)], .6) for k in range(4)]; stab(SO, ['D3', 'A3', 'Gb4'], 1.3); stab(TOO, ['Db3', 'Ab3', 'F4'], 1.45); [tuba(TOO + .15 + k * .09, up('Db3', -k), .6, .09) for k in range(5)]   # lift, and sag
bell(c('vo08', 0) - .22, 'F6', (0, -4), .26, .3); jig(27.2, c('vo08', 8) - .1, ['Bb', 'F'], .8); tune(27.35, ('D5', 'F5', None, 'Bb5', 'A5', None, 'F5', 'G5', None, 'F5', None, 'D5'), .14, .22); stab(c('vo08', 8), ['F3', 'A3', 'C4', 'F4'], 1.); [bell(p, 'C6', (0, 5), .08, .2) for p in (c('vo08', 8) + .06, c('vo08', 11) - .04)]   # ding dong
K1, K2 = c('vo09', 5), c('vo09', 6); [cel(30.6 + k * .24, ('D5', 'Eb5')[k % 2], .15) for k in range(int((K1 - 30.65) / .24))]; [tuba(30.6 + k * .48, 'D2', .6, .12) for k in range(4)]; OP = e('vo09') + .1; [toy(OP + .3 + t, d, n, .34) for t, d, n in ((0, .1, 'D5'), (.12, .1, 'D5'), (.24, .1, 'D5'), (.36, .3, 'G5'))]; stab(OP + .66, ['G3', 'B3', 'D4', 'G4'], .9)   # a held breath, two knocks, ta-daa
O0 = c('vo10', 0); F19 = c('vo10', 3); run(O0, 'G6', [-q for q in (0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17, 19)], (F19 - O0) / 12, .2, cel); stab(F19, ['Eb3', 'G3', 'Bb3', 'Eb4'], 1.3); tuba(F19, 'Eb2', .9, .5); sneak(F19 + .25, c('vo10', 6) - .05, ['Eb'], .85); [stab(c('vo10', i), ns, .9) for i, ns in ((6, ['D3', 'Gb3', 'C4']), (8, ['D3', 'F3', 'B3']))]; [tuba(c('vo10', 8) + .28 + k * .12, up('D2', -k), .6, .1) for k in range(3)]   # there it is
A0 = c('vo11', 0); C0 = A0 + 1.05; sneak(A0 - .1, C0 - .05, ['Bb'], .85); tune(A0, ('F5', 'D5', 'Bb4', 'D5', 'F5', None, 'Bb5'), .14, .24); [(cel(C0 + 1.15 * k / 17, up('G4', G19[k]), .2 + .006 * k), piz(C0 + 1.15 * k / 17, up('G3', G19[k]), .28, .35)) for k in range(18)]; stab(C0 + 1.17, ['G3', 'Bb3', 'D4', 'G4'], .7); ON = e('vo11') + .06; stab(ON, ['Ab3', 'C4', 'Gb4', 'Ab4'], 1.1); cel(ON + .02, up('G5', 20), .4); run(ON + .5, up('G5', 17), [-q for q in (0, 2, 3, 5, 7, 9, 10, 12)], .042, .26, cel)   # and again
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
