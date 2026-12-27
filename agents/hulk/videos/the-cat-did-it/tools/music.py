#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in G minor and G major. 19 bars of 2 s, 120 bpm.
A cat on tiptoe, one push (1 s) and a tune that falls down the stairs, two pointing chords, a boogie that runs down the building (3 s) with a chord for every judge and a camera flash (7 s), a tape that slows down (8.4 s), a dream in half time past the by-law, a breaking mug, three times no (12.2 s), a whistling cloud that gets caught (16.1 s), a march to make sure, a watering polka and drops, a pool samba for mosquitoes (21.8 s), three pots down on three chords, a box and a lullaby (26.8 s), a lounge tune for a shiny car, a long whistle down and a crash (29.8 s), all the way up again, the cat's tune in major, and back on tiptoe.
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
BARS = ['Gm', 'Gm', 'G', 'Eb', 'Gm', 'Eb', 'Gm', 'Gm', 'Gm', 'C', 'F', 'F', 'C', 'F', 'Bb', 'Gm', 'G', 'C', 'Gm']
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
creep(0., 4, 1.1); [mar(1.1 + k * .06, up('G5', -k * 2), .4 - .02 * k, .5 - .03 * k) for k in range(9)]; [tuba(1.68 + k * .12, n, .7, .1) for k, n in enumerate(('G2', 'A2'))]; stab(1.68, ['G2', 'D3', 'Bb3'], .8); stab(2.43, ['Gb2', 'C3', 'Eb3', 'A3'], 1.2); snare(2.43, .7); [snare(2.75 + k * .05, .1 + .06 * k) for k in range(6)]   # push; me?!
boogie(3.05, 7.05, 'G1', 1.05); [glock(3.18 + k * .125, up('G6', -(k % 15) - (0, 0, 1)[k % 3]), .15, .3 + .04 * (k % 10)) for k in range(30)]; [mel(t, .125, ns, .5) for t, ns in ((3.3, ('D5', None, 'B4', 'D5', None, 'G4')), (4.3, ('E5', 'D5', 'B4')))]
[stab(t, ns, .95) for t, ns in ((4.72, ['G3', 'B3', 'D4']), (5.44, ['C3', 'G3', 'E4']), (6.1, ['Db3', 'G3', 'Bb3']))]; stab(7.02, ['Eb3', 'Bb3', 'G4'], 1.2); [glock(7.05 + k * .05, up('Eb6', (0, 7, 4, 12, 9, 16)[k]), .15) for k in range(6)]   # nine, ten, one; flash
boogie(7.2, 8.33, 'Eb2', .95); [(tuba(t, n, .85, .3), mar(t, m, .4)) for t, n, m in ((8.4, 'D2', 'A4'), (8.56, 'Db2', 'Ab4'), (8.78, 'C2', 'G4'))]   # the tape slows down
lull(9.0, ('D5', 'G5', 'Bb5', 'D6', 'A5', None, 'G5'), .34, .28, ((0., 'G2'), (1., 'D2'), (2., 'Eb2'))); [mar(9.1 + k * .5, n, .3, .3 + .1 * k) for k, n in enumerate(('G4', 'Bb4', 'D5', 'Eb5'))]; stab(9.52, ['G3', 'D4'], .5); [glock(11.36 + k * .04, up('E6', (0, 6, 3, 9, 1, 11)[k]), .2, .3 + .08 * k) for k in range(6)]; stab(11.68, ['Eb3', 'A3', 'Db4'], .7)
[(stab(t, ns, 1.), snare(t, .4), tuba(t + .25, b, .7, .14), mar(t + .25, m, .45), mar(t + .375, m, .35)) for t, ns, b, m in ((12.24, ['G3', 'Bb3', 'D4'], 'G2', 'D5'), (12.99, ['Ab3', 'C4', 'Eb4'], 'Ab2', 'Eb5'), (13.69, ['A3', 'Db4', 'E4'], 'A2', 'E5'))]; box(14.3, ('A5', 'E5', 'Db6', 'A5'), .125, .24)   # no, no, no
stroll(15.1, 16.1, ['Bb'], .9); [glock(15.35 + k * .125, n, .2) for k, n in enumerate(('F6', 'D6', 'Bb5', 'D6', 'F6', 'G6'))]; stab(16.13, ['E3', 'Bb3', 'Db4'], 1.05); [tuba(16.35 + k * .18, n, .6, .13) for k, n in enumerate(('G2', 'Gb2', 'F2'))]   # the wind
march(17.05, 18.05, ['Gm'], .95); slide(17.75, ('D4', 'G4', 'B4', 'D5', 'G5'), .4); stab(18.12, ['G3', 'B3', 'D4', 'G4'], 1.05); box(18.24, ('G6', 'B6'), .1, .2)   # make sure
stroll(18.85, 20.35, ['C'], 1.); mel(18.95, .125, ('E5', None, 'G5', 'E5', 'C5', None, 'D5', 'E5', None, 'G5', 'A5'), .48); [glock(20.67 + k * .165, n, .28) for k, n in enumerate(('E6', 'C6', 'A5'))]; [tuba(20.67 + k * .25, n, .6, .1) for k, n in enumerate(('A2', 'Ab2'))]; stab(21.18, ['Gb3', 'C4', 'Eb4'], .85); slide(21.3, ('C4', 'E4', 'G4', 'Bb4'), .35)   # watering, drops
samba(21.8, 23.7, ['F'], 1.); mel(21.92, .125, ('C5', None, 'F5', 'A5', None, 'G5', 'F5', None, 'D5', 'F5', None, 'C5', 'D5'), .5)   # the pool
[(stab(t, ns, .85), glock(t + .1, g_, .26)) for t, ns, g_ in ((24.42, ['C3', 'G3', 'E4'], 'E6'), (24.93, ['F3', 'A3', 'F4'], 'F6'), (25.54, ['G3', 'B3', 'G4'], 'G6'))]   # one, two, three pots
stab(26.02, ['C3', 'G3', 'C4'], .9); slide(26.35, ('G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'G5'), .36); box(26.8, ('C6', 'G5', 'A5', 'F5', 'C5'), .13, .26)   # the box
stroll(27.7, 28.7, ['Bb'], 1.05); mel(27.82, .125, ('D5', None, 'F5', 'G5', None, 'F5', 'D5'), .5); [glock(28.85 + k * .075, up('G6', -k), .2 - .006 * k, .3) for k in range(12)]; [snare(28.85 + k * .075, .05 + .035 * k) for k in range(12)]
stab(29.78, ['G2', 'Db3', 'G3', 'Bb3'], 1.6); snare(29.78, 1.); kick(29.79, 1.); [(brass(t, dd, [n, up(n, -5)], .8), tuba(t, up(n, -24), .6, .2)) for t, dd, n in ((30.08, .2, 'D4'), (30.3, .2, 'Db4'), (30.52, .3, 'C4'))]   # crash
[mar(30.75 + k * .045, up('G3', (0, 2, 4, 7, 9)[k % 5] + 12 * (k // 5)), .3 + .01 * k, .25 + .025 * k) for k in range(20)]; stab(31.7, ['G3', 'B3', 'D4', 'G4'], .95)   # all the way up
stroll(31.7, 34.7, ['G', 'C'], 1.); mel(31.95, .25, ('B4', 'D5', 'G5', 'E5', 'D5', None, 'B4', 'E5', 'G5', 'E5', None), .46)
slide(34.85, ('G4', 'Bb4', 'D5', 'G5'), .4); tuba(35.27, 'G2', .8, .2); creep(35.5, 10, .9)   # on tiptoe again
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
