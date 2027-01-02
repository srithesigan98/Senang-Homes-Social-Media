#!/usr/bin/env python3
"""Original 48 s bed, synthesised here with the synths of the reels before it, new tune in D major and B minor. 24 bars, 120 bpm.
A papaya's holiday: a lazy beach strum and a sheet of glass bells for the wall (0 s), a run with one higher note for each of fourteen kilometres and a string that snaps (4.5 s), a music box that adds a note for every few lots, then an old gramophone waltz for 1924 (9.5 s), a toy fanfare for a paper castle (14.7 s), a polite bow for the title and a farmyard boogie for the plan (17.3 s), a heavy engine in B minor that is told to stop (21.2 s), a waiter's tango (27.6 s), two questions on tiptoe and a drawer that slides and slides (32.2 s), a castle gate in open fifths with one right note and one wrong one (37 s), the strum again at sunset (40.2 s), and one short night on a music box that runs up into the first bar (44.2 s).
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 48.0; BAR = DUR / 24; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1924)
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
def snare(t, v): n = int(.13 * SR); q = np.arange(n) / SR; put('perc', t, (filt(rng.standard_normal(n), [1400, 7500], 'band') * np.exp(-q * 34) + .5 * np.sin(2 * np.pi * 190 * q) * np.exp(-q * 40)) * v, .52)
ST = list(NM); up = lambda n, k: (lambda m: ST[m % 12] + str(m // 12))(NM[n[:-1]] + 12 * int(n[-1]) + k)   # k semitones up
CH = {'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'B4']), 'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'Gb4']), 'A': ('A2', 'E2', ['A3', 'Db4', 'E4', 'G4']), 'Bm': ('B1', 'Gb2', ['B3', 'D4', 'Gb4', 'B4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4']), 'F#': ('Gb2', 'Db2', ['Bb3', 'Db4', 'Gb4', 'Bb4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4']), 'Gm': ('G2', 'D2', ['G3', 'Bb3', 'D4', 'F4'])}
def stab(t, notes, v=1.): brass(t, .5, notes, 1.1 * v); tuba(t, notes[0][:-1] + '2', 1. * v, .3); kick(t, .95 * v)
box = lambda t0, ns, st=.25, v=.24: [glock(t0 + k * st, n, v, .35 + .05 * (k % 6)) for k, n in enumerate(ns) if n]   # a music box
def cel(t, n, v=.3, pan=.58, d=1.1):  # a celesta: soft hammer, two partials, a little wood
    q = np.arange(int(d * SR)) / SR; f = hz(n); x = np.sin(2 * np.pi * f * q) * np.exp(-q * 4.2) + .3 * np.sin(2 * np.pi * 4 * f * q) * np.exp(-q * 13) + .12 * filt(rng.standard_normal(len(q)), [1500, 4200], 'band') * np.exp(-q * 160)
    put('glock', t, x * np.minimum(1, q / .003) * np.minimum(1, (d - q) / .05) * v, pan)
def piz(t, n, v=.4, pan=.4, d=.42):  # a plucked cello string
    q = np.arange(int(d * SR)) / SR; f = hz(n) * (1 + .006 * np.exp(-q * 40)); x = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h ** 1.25 * np.exp(-q * (6 + 3.2 * h)) for h in range(1, 9)); put('mar', t, x * np.minimum(1, q / .002) * np.minimum(1, (d - q) / .04) * v, pan)
def toy(t, d, n, v=.3, pan=.5):  # a toy trumpet
    q = np.arange(int(d * SR)) / SR; f = hz(n) * (1 + .007 * np.sin(2 * np.pi * 5.5 * q) * np.minimum(1, q / .2)); x = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h ** .8 for h in range(1, 9)); put('brass', t, filt(x, [420, 3400], 'band') * np.minimum(1, q / .015) * np.minimum(1, (d - q) / .05) * v, pan)
def march(t0, t1, cs, w=1., lead=()):  # left, right, a roll into every second bar
    for k in range(int(round((t1 - t0) * 2))):
        t = t0 + k * .5; a, b, ch = CH[cs[int(k // 4) % len(cs)]]
        tuba(t, a if k % 2 == 0 else b, .95 * w, .2); kick(t, .7 * w); [mar(t + .25, n, .36 * w, .3 + .12 * q) for q, n in enumerate(ch[1:])]; snare(t + .25, .4 * w); snare(t + .375, .22 * w)
        if k % 4 == 3: [snare(t + .25 + q * .0625, .16 * w + .05 * q) for q in range(4)]
    for t, n in lead: brass(t, .2, [n], .55 * w); glock(t, n[:-1] + str(int(n[-1]) + 1), .16 * w)
def boogie(a, b, root, w=1.):  # eight to the bar: a walking bass, chords on the off-beat
    for k in range(int(round((b - a) / .125))):
        t = a + k * .125; r = up(root, (0, 4, 7, 9, 10, 9, 7, 4)[k // 2 % 8] + 12 * (k % 2))
        tuba(t, r, (.95 if k % 2 == 0 else .5) * w, .12); shaker(t, (.7 if k % 2 else .3) * w)
        if k % 4 == 0: kick(t, 1. * w)
        if k % 4 == 2: clap(t, .5 * w); [mar(t, up(root, 24 + q), .34 * w, .3 + .15 * i) for i, q in enumerate((4, 7, 10))]
def sneak(t0, t1, cs, w=1., st=.25):  # on tiptoe: a plucked bass on the beat, a tick between, a chord every fourth
    for k in range(int(round((t1 - t0) / st))):
        t = t0 + k * st; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .8 * w, .13); piz(t, up(a if k % 4 == 0 else b, 12), .5 * w, .35)
        else: shaker(t, .5 * w)
        if k % 4 == 3: [piz(t, n, .24 * w, .5 + .12 * q) for q, n in enumerate(ch[1:])]
run = lambda t0, n0, ks, st=.05, v=.34, f=None: [(f or mar)(t0 + i * st, up(n0, k), v, .3 + .04 * (i % 10)) for i, k in enumerate(ks)]
bell = lambda t0, n0, ks, st=.06, v=.2: [glock(t0 + i * st, up(n0, k), v) for i, k in enumerate(ks)]
tune = lambda t0, ns, st=.125, v=.3, f=cel: [f(t0 + i * st, n, v) for i, n in enumerate(ns) if n]
whis = lambda t, n, v, pan=.5: toy(t, .12, n, v, pan)
MAJ = (0, 4, 7, 11, 14, 16, 19, 23, 26)
uke = lambda t, ns, v=.4: [piz(t + i * .014, up(n, 12), v, .3 + .1 * i, .5) for i, n in enumerate(ns)]   # a strum
def beach(t0, t1, cs, w=1.):  # a slow bossa: bass on one and just before three, the strum behind the beat
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; p = k % 8; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if p in (0, 3, 4, 7): tuba(t, a if p in (0, 7) else b, (.95 if p in (0, 4) else .55) * w, .26)
        if p in (1, 3, 6): uke(t, ch, .3 * w)
        if p in (0, 3, 6): clap(t + .01, .16 * w)
        shaker(t, .34 * w); shaker(t + .125, .2 * w)
def glass(t, n, v=.2, d=1.6, pan=.5):  # a wet finger on a wine glass
    q = np.arange(int(d * SR)) / SR; f = hz(n) * (1 + .003 * np.sin(2 * np.pi * 4.6 * q)); ph = 2 * np.pi * np.cumsum(f) / SR; put('pad', t, (np.sin(ph) + .22 * np.sin(2 * ph) + .1 * np.sin(3.01 * ph)) * np.minimum(1, q / .22) * np.minimum(1, (d - q) / .6) * v, pan)
def waltz(t0, t1, w=1.):  # a gramophone: everything through a small horn, a little out of tune, with dust
    L = int((t1 - t0) * SR); x = np.zeros(L + SR); st = .17
    def old(t, n, d, v):
        q = np.arange(int(d * SR)) / SR; f = hz(n) * (1 + .009 * np.sin(2 * np.pi * 2.3 * (q + t))); y = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h for h in range(1, 7)) * np.exp(-q * 5) * np.minimum(1, q / .004) * np.minimum(1, (d - q) / .03) * v; p = int(t * SR); x[p:p + len(y)] += y[:max(0, len(x) - p)]
    for k in range(int((t1 - t0) / st)):
        if k % 3 == 0: old(k * st, ('D3', 'A2')[k // 3 % 2], .3, .8)
        else: [old(k * st, n, .16, .3) for n in (('Gb4', 'A4'), ('G4', 'Db5'))[k // 3 % 2]]
        old(k * st, ('Gb5', 'A5', 'D6', 'Db6', 'A5', 'G5')[k % 6], .25, .42)
    x[:L] += rng.standard_normal(L) * .05 + (rng.random(L) < .0005) * rng.uniform(-1, 1, L) * 1.4; x = filt(x[:L], [480, 2600], 'band'); x *= np.minimum(1, np.minimum(np.arange(L), L - np.arange(L)) / (.02 * SR)); put('mar', t0, x * .9 * w, .5, 0)
def tango(t0, t1, cs, w=1.):  # one, and-two, three, four
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; p = k % 4; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if p in (0, 2, 3): tuba(t + (.0 if p != 2 else -.06), a if p == 0 else b, (1. if p == 0 else .6) * w, .16)
        if p in (0, 2): [piz(t, n, .34 * w, .35 + .1 * q) for q, n in enumerate(ch[:3])]
        if p == 3: snare(t, .2 * w); snare(t + .125, .14 * w)
        if p == 0: kick(t, .6 * w)
Q = json.loads((R / 'assets/lib/cues.js').read_text().split('window.CUES = ')[1].rstrip().rstrip(';')); c = lambda v, i: Q[v][i][1]; e = lambda v: Q[v][-1][2]
BARS = ['D', 'G', 'A', 'D', 'D', 'G', 'A', 'D', 'G', 'D', 'Bm', 'Bm', 'Em', 'F#', 'Bm', 'Em', 'D', 'G', 'D', 'Em', 'G', 'A', 'Bm', 'A']
for i, k in enumerate(BARS): pad(i * BAR, BAR, CH[k][2][:3], [.8, .8, .5, .5, .6, .7, .3, .8, .7, .7, .8, .8, .5, .3, .7, .7, .5, .6, .7, .7, 1., 1., .8, .9][i])

CR, PA = c('vo01', 4), c('vo01', 14); beach(0., 4.2, ['D', 'G'], 1.); run(CR - .1, 'D6', MAJ, .07, .17, glock); [glass(CR - .1 + .05 * i, n, .09, 1.9, .3 + .2 * i) for i, n in enumerate(('D5', 'Gb5', 'A5'))]; tune(c('vo01', 8), ('A4', 'B4', 'D5', None, 'Gb5', None, 'E5', 'D5'), .125, .24, whis); run(PA - .1, 'A5', (0, -2, -4, -5, -7), .05, .3, piz)   # holiday
ON, LG = c('vo02', 7), c('vo02', 14); sneak(4.4, ON - .1, ['G'], .8); bell(c('vo02', 1), 'D6', (0, 7, 12), .07, .18); stab(c('vo02', 5), ['G3', 'B3', 'D4'], .7); G14 = (0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23)
for k in range(14): t = ON + (LG - ON) * k / 14; cel(t, up('A4', G14[k]), .24 + .006 * k); piz(t, up('A3', G14[k]), .34, .35); tuba(t, ('A2', 'E2')[k % 2], .8, .1); kick(t, .55); shaker(t + (LG - ON) / 28, .5)
stab(LG, ['A3', 'Db4', 'G4'], 1.1); [toy(LG + .2 + k * .13, .11, n, .2) for k, n in enumerate(('E5', 'Eb5', 'D5'))]   # fourteen, and the tape is out
LO, PR, OL = c('vo03', 1) + .1, c('vo03', 11), c('vo03', 13) - .04; P5 = (0, 2, 4, 7, 9, 12, 14, 16, 19, 21)
for k in range(int((OL - LO - .05) / .125)): cel(LO + k * .125, up('D5', P5[(k * 3) % 10]), .15 + .003 * k, .3 + .04 * (k % 10)); (tuba(LO + k * .125, ('D2', 'A2')[k // 4 % 2], .85, .14), kick(LO + k * .125, .7)) if k % 4 == 0 else None; shaker(LO + k * .125, .2 + .012 * k); clap(LO + k * .125, .3) if k % 8 == 4 and k > 8 else None
waltz(OL + .1, c('vo04', 0) - .3, 1.)   # three hundred, and a long time ago
CA = c('vo04', 8); beach(14.5, CA - .15, ['D'], .85); stab(c('vo04', 3), ['A3', 'D4', 'Gb4'], .6); [toy(CA - .02 + t, d, n, .3) for t, d, n in ((0, .1, 'D5'), (.11, .1, 'D5'), (.22, .1, 'D5'), (.33, .3, 'Gb5'))]; stab(CA + .32, ['A3', 'D4', 'Gb4'], .9); tuba(CA, 'A2', .9, .25)   # a castle
YO, PL, FA = c('vo05', 4), c('vo05', 5), c('vo05', 9); sneak(17.1, YO - .1, ['G'], .7); stab(YO, ['G3', 'B3', 'D4', 'G4'], .9); bell(YO + .2, 'G5', (0, 7, 12), .06, .2); sneak(PL - .1, FA - .1, ['Em'], .7); stab(FA, ['G3', 'B3', 'F4'], 1.); boogie(FA + .16, c('vo06', 0) - .1, 'G2', .95)   # a farm
V0, CU, AS, LT, SP, SE, FI = c('vo06', 0), *(c('vo06', i) for i in (5, 10, 11, 14, 18, 20)); march(V0, CU - .2, ['Bm'], .95); run(CU, 'B4', [-q for q in (0, 1, 3, 5, 7, 8, 10, 12)], .06, .34, piz); stab(CU + .56, ['B2', 'Gb3', 'D4'], 1.1); tune(AS - .05, ('Gb5', None, 'Gb5', 'A5'), .11, .22); march(LT + .1, SP - .05, ['Bm'], .9); stab(SP, ['Bb3', 'Db4', 'Gb4'], 1.3); [cel(SP + .4 + k * .25, ('Gb5', 'G5')[k % 2], .12) for k in range(int((FI - SP - .4) / .25))]; stab(FI, ['B2', 'Gb3', 'D4'], 1.2); tuba(FI, 'B1', .9, .5)   # stop
SW, TH, LN = c('vo07', 9), c('vo07', 10), c('vo07', 13); tango(c('vo07', 0) - .2, SW - .05, ['Bm', 'Em'], .95); tune(c('vo07', 0), ('Gb5', 'G5', 'Gb5', 'D5', None, 'B4', None, 'D5', 'E5', 'D5', 'B4', None, 'G4'), .14, .22, whis); stab(SW, ['G3', 'B3', 'E4'], .8); tango(SW + .15, LN - .05, ['Em'], .9); [stab(p, ns, .7) for p, ns in ((TH, ['G3', 'B3', 'E4']), (c('vo07', 12), ['Gb3', 'Bb3', 'E4']))]; run(LN, 'B5', (0, 3, 7, 12, 15, 19, 24), .07, .22, glock); stab(LN + .5, ['Gb3', 'B3', 'D4'], .7)   # at your service
TW, WH, IS, WT = (c('vo08', i) for i in (9, 11, 13, 15)); beach(32., c('vo08', 8) - .1, ['G'], .7); [cel(TW - .04 + k * .18, n, .3) for k, n in enumerate(('B5', 'D6'))]; sneak(TW + .4, IS - .1, ['D'], .7); stab(IS, ['A3', 'D4', 'Gb4'], 1.); ET = c('vo09', 0) - .3; run(WT - .1, 'A4', range(0, int((ET - WT) / .07)), .07, .2, piz); [tuba(WT + k * .25, ('A2', 'E2')[k % 2], .7, .12) for k in range(int((ET - WT) / .25))]   # and it slides
YS, BU, AN = (c('vo09', i) for i in (5, 6, 10)); D0 = c('vo09', 0) - .1; [(tuba(D0 + k * .5, ('D2', 'A2')[k % 2], .95, .3), kick(D0 + k * .5, .8), [piz(D0 + k * .5 + .25, n, .4) for n in ('A3', 'D4', 'A4')], shaker(D0 + k * .5 + .25, .4)) for k in range(int((AN - D0) / .5))]; tune(D0, ('D5', None, 'E5', 'F5', 'E5'), .15, .2, whis); stab(YS, ['D4', 'Gb4', 'A4', 'D5'], .9); bell(YS, 'D6', (0, 4, 7, 12), .05, .2); stab(AN, ['Db3', 'G3', 'Bb3', 'E4'], 1.2); [tuba(AN + .2 + k * .1, up('Bb2', -k), .6, .1) for k in range(4)]   # one yes, and one not yet
CO, ST2 = c('vo10', 5), c('vo10', 14); beach(40.25, 44., ['G', 'A'], .9); [piz(c('vo10', 0) + .15 + k * .32, n, .4) for k, n in enumerate(('D5', 'Gb5', 'A5'))]; run(CO - .1, 'D6', (0, -3, -5, -8), .1, .2, cel); [glass(ST2 - .5 + .07 * i, n, .12, 2., .2 + .15 * i) for i, n in enumerate(('D5', 'Gb5', 'A5', 'D6', 'E6'))]; run(ST2 - .3, 'D5', MAJ, .06, .18, glock)   # lights on
A0, EN = c('vo11', 0), e('vo11'); box(A0 + .1, ('B5', 'A5', 'Gb5', 'D5', 'E5', 'Gb5', 'D5', 'B4', 'D5', 'E5'), .25, .2); [tuba(A0 + k * .5, n, .5, .35) for k, n in enumerate(('B1', 'Gb2', 'G2', 'D2', 'A2'))]; stab(EN, ['A3', 'Db4', 'G4'], .7); run(EN + .12, 'A4', (0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26), .07, .22, cel); [uke(47. + k * .25, CH['A'][2], .22 + .04 * k) for k in range(4)]; [tuba(47. + k * .5, ('A2', 'E2')[k], .8, .2) for k in range(2)]; [shaker(47. + k * .125, .2 + .03 * k) for k in range(8)]   # one night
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
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(24)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
