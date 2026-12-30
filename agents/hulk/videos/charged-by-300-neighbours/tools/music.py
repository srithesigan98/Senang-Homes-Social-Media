#!/usr/bin/env python3
"""Original 40 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in A minor and C major. 20 bars of 2 s, 120 bpm.
A whistled tune over a ticking bass, the hornbill's own (0 s), a pull back to 300 flats (1 s), the whistle alone on tiptoe (3.2 s), a treasure fanfare with three plugs (4.9 s), empty pockets that slide down (8 s), a ride on the cable in sixteenths (11.7 s), one wide chord for the jar (14 s), coins as a music box (17.3 s), a stern little march with two padlocks (19.8 s), a bright yes (24.7 s), a chase (26.6 s), a waltz for a paper plane (29.2 s), a staircase that stops on "you" (31.7 s), the whistle again with everybody (35.4 s).
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3; music.py --clink <clink.wav> makes the coin sound"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 40.0; BAR = DUR / 20; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1406)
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
if sys.argv[1] == '--clink':  # a coin on glass: two rings, a hair apart
    q = np.arange(int(.62 * SR)) / SR; ring = lambda f, v: sum(a * np.sin(2 * np.pi * f * r * q) * np.exp(-q * k) for r, a, k in ((1, 1, 13), (1.51, .6, 17), (2.38, .4, 25), (3.7, .2, 38))) * np.minimum(1, q / .0008) * v
    x = ring(2350, 1.); d = int(.055 * SR); x[d:] += ring(2790, .55)[:-d]; x *= np.minimum(1, (.62 - q) / .1); sf.write(sys.argv[2], x / np.abs(x).max() * .8, SR, subtype='PCM_16'); sys.exit()
BARS = ['Am', 'F', 'Am', 'C', 'F', 'Dm', 'Am', 'C', 'F', 'C', 'Am', 'E', 'C', 'Am', 'Am', 'F', 'G', 'Am', 'F', 'G']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.6, .8, .6, 1., .9, .7, .9, 1., 1.1, .9, .8, .8, 1., .8, .8, .9, .9, .8, .9, .8][i])
def whis(t, n, d=.22, v=.3, to=None):  # a bird that whistles: a sine with breath and a slide in
    L = int(d * SR); q = np.arange(L) / SR; f0, f1 = hz(n), hz(to or n); f = (f0 + (f1 - f0) * np.clip(q / d, 0, 1)) * (1 - .06 * np.exp(-q * 45)) * (1 + .006 * np.sin(2 * np.pi * 6.5 * q))
    put('glock', t, (np.sin(2 * np.pi * np.cumsum(f) / SR) + .07 * filt(rng.standard_normal(L), [2200, 5200], 'band')) * np.minimum(1, q / .02) * np.minimum(1, (d - q) / .05) * v, .66, 0)
tick = lambda t0, n, w=1.: [(tuba(t0 + k * .25, ('A2', 'E2', 'C2', 'E2')[k % 4], .75 * w, .12), shaker(t0 + k * .25 + .125, .4 * w)) for k in range(n)]
TUNE = (('E5', .2), ('A5', .2), (None, .1), ('C6', .3), ('B5', .15), ('A5', .15), ('E5', .2))
def tune(t, v=.34, k=0):
    for n, d in TUNE: n and whis(t, up(n, k), d + .03, v); t += d
def stroll(t0, t1, cs, w=1.):  # soft off-beat chords over a walking bass
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .9 * w, .2); shaker(t, .3 * w)
        else: [mar(t, n, .3 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]; shaker(t, .55 * w)
def watts(t0, t1, cs, w=1.):  # a cable at full speed: sixteenth plucks up and down, bass on every beat
    for k in range(int(round((t1 - t0) / .125))):
        t = t0 + k * .125; a, b, ch = CH[cs[int(k // 8) % len(cs)]]; mar(t, up(ch[(0, 1, 2, 3, 2, 1, 3, 2)[k % 8]], 12 if k % 16 > 7 else 0), (.46 if k % 4 == 0 else .3) * w, .25 + .06 * (k % 8)); shaker(t, (.7 if k % 2 else .35) * w)
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .9 * w, .11)
        if k % 4 == 0: kick(t, .85 * w)
        if k % 8 == 4: clap(t, .4 * w)
run = lambda t0, n0, ks, st=.05, v=.34: [mar(t0 + i * st, up(n0, k), v, .3 + .04 * (i % 10)) for i, k in enumerate(ks)]
bell = lambda t0, n0, ks, st=.06, v=.2: [glock(t0 + i * st, up(n0, k), v) for i, k in enumerate(ks)]

tick(0., 4); tune(.1); run(1.0, 'A3', (0, 3, 7, 12, 15, 19, 24, 27), .045, .32); stab(1.36, ['A3', 'C4', 'E4', 'A4'], 1.1); watts(1.5, 3.1, ['F', 'C'], .9); stab(2.02, ['F3', 'A3', 'C4', 'F4'], 1.2); bell(2.08, 'F5', (0, 4, 7, 12, 16, 19, 24), .07, .17)   # 300 flats
tick(3.25, 6, .8); PEN = mel; mel(3.52, .165, ('E4', 'Eb4', 'E4', 'Ab4'), .42); stab(4.5, ['A3', 'C4', 'E4'], .7); whis(4.62, 'E5', .15, .34); whis(4.8, 'A5', .24, .34, 'C6')   # nobody knows
run(4.86, 'C4', (0, 4, 7, 12, 16, 19, 24, 28), .05, .3); samba_bars = [(5.2, 'C'), (6.2, 'F'), (7.2, 'G')]
for t0, c in samba_bars: chase_c = CH[c]; [(tuba(t0 + q * .25, chase_c[0] if q % 2 == 0 else chase_c[1], .9, .16), shaker(t0 + q * .25, .5), shaker(t0 + q * .25 + .125, .7)) for q in range(4 if t0 < 7 else 3)]; [mar(t0 + q, n, .32, .4) for q in (.125, .375, .75) for n in chase_c[2][1:]]
stab(6.28, ['C4', 'E4', 'G4', 'C5'], 1.05); bell(6.33, 'C6', (0, 4, 7, 12), .05, .2); stab(7.11, ['F3', 'C4', 'F4', 'A4'], 1.1); bell(7.16, 'F6', (0, 4, 7), .05, .2); stab(7.41, ['G3', 'D4', 'G4', 'B4'], 1.25); bell(7.46, 'G6', (0, 4, 7, 12), .05, .2)   # phone, fan, scooter
mel(8.02, .11, ('B4', 'A4', 'G4'), .3); tick(8.35, 4, .9); mel(8.4, .2, ('A4', 'C5', 'E5', None, 'Eb5'), .44); whis(9.2, 'E5', .25, .22, 'B5'); stab(9.7, ['D3', 'A3', 'D4', 'F4'], .85); [tuba(10.29 + k * .13, up('A2', -k), .7, .11) for k in range(5)]; run(10.83, 'E5', [-k for k in range(13)], .045, .34); stab(11.42, ['A2', 'E3', 'A3'], .7); [glock(11.1 + k * .09, ('E6', 'F6')[k % 2], .1) for k in range(6)]   # empty pockets, a moth
run(11.6, 'A3', (0, 2, 3, 5, 7, 8, 10, 12), .03, .3); watts(11.88, 13.9, ['Am', 'G', 'F', 'E'], 1.15); [brass(11.88 + k * .5, .3, [n, up(n, 7)], .7) for k, n in enumerate(('A3', 'G3', 'F3', 'E3'))]; run(13.5, 'E4', (0, 4, 7, 8, 12, 16, 19, 20, 24), .045, .3)   # the ride
for t in (14.3, 14.55, 14.8): tuba(t, 'C2', .7, .14); shaker(t + .12, .4)
stab(15.2, ['C3', 'G3', 'C4', 'E4'], 1.45); brass(15.25, .85, ['C3', 'G3', 'C4', 'E4', 'G4'], .8); kick(15.2, 1.); bell(15.5, 'C6', (0, 4, 7, 12, 7, 4), .09, .16); stab(16.27, ['F3', 'C4', 'F4', 'A4'], 1.2); brass(16.3, .75, ['F3', 'C4', 'F4', 'A4'], .6); mel(16.35, .16, ('C5', 'D5', 'E5', 'G5', 'A5'), .4)   # the jar
box(17.3, [up('C6', k) for k in (12, 7, 9, 4, 7, 2, 4, 0, 7, 4, 9, 7, 12, 9, 14, 12, 16)], .125, .2); stroll(17.55, 19.05, ['C', 'F'], 1.05); stab(19.13, ['C4', 'E4', 'G4', 'C5'], 1.2); bell(19.2, 'C6', (0, 4, 7, 12, 16), .06, .2)   # coins
march(19.8, 21.8, ['Am'], .95, ((20.1, 'A3'), (20.35, 'C4'), (20.75, 'E4'), (21.4, 'D4'))); stab(22.1, ['E3', 'Bb3', 'E4'], 1.5); kick(22.12, 1.); [tuba(22.4 + k * .14, up('E2', -k), .6, .12) for k in range(4)]; march(22.95, 23.7, ['E'], .85, ((22.95, 'E3'), (23.2, 'Ab3'))); stab(24.04, ['E3', 'B3', 'F4'], 1.5); kick(24.06, 1.); mel(24.35, .1, ('B4', 'Bb4', 'A4', 'Ab4'), .32)   # two padlocks
lull(24.92, ('E5', 'G5', 'A5', 'B5'), .17, .22, ((0., 'G2'), (.35, 'G2'))); stab(25.64, ['G3', 'B3', 'D4', 'F4'], .9); stab(25.89, ['C4', 'E4', 'G4', 'C5'], 1.45); bell(25.94, 'C6', (0, 4, 7, 12, 16, 19), .055, .2); brass(25.95, .6, ['C4', 'E4', 'G4'], .6)   # yes
stab(27.0, ['A3', 'Eb4', 'A4'], 1.2); boogie(27.2, 28.5, 'A2', 1.); mel(27.25, .125, ('A4', 'C5', None, 'Eb5', 'E5', None, 'C5', 'A4'), .4); stab(28.58, ['D3', 'Ab3', 'D4', 'F4'], 1.2); [tuba(28.8 + k * .12, up('D2', -k), .6, .11) for k in range(4)]   # caught
[(tuba(29.5 + k, 'F2', .7, .3), [mar(29.5 + k + q, n, .28, .5) for q in (.25, .5) for n in ('A3', 'C4')]) for k in range(2)]; mel(29.55, .125, ('C5', None, 'F5', None, 'A5', 'G5', 'F5'), .4); run(30.35, 'F4', (0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19), .06, .3); stab(31.34, ['C4', 'E4', 'G4', 'C5'], 1.3); bell(31.36, 'C7', (0, -5, 4, 7), .07, .24)   # the plane lands
[(mar(32.0 + k * .125, n, .4, .3 + .03 * k), tuba(32.0 + k * .125, up('A2', (0, 0, 3, 3, 5, 5, 7, 7, 8, 8, 10, 10, 12, 12, 14)[k]), .7, .1) if k % 2 == 0 else shaker(32.0 + k * .125, .6)) for k, n in enumerate(('A4', 'C5', 'B4', 'D5', 'C5', 'E5', 'D5', 'F5', 'E5', 'G5', 'F5', 'A5', 'G5', 'B5', 'C6'))]; stab(33.98, ['F3', 'A3', 'C4'], .7); tick(34.1, 2, .6); stab(34.72, ['A3', 'C4', 'E4', 'A4'], 1.5); brass(34.75, .5, ['A3', 'E4', 'A4'], .7); bell(34.78, 'A5', (0, 3, 7, 12, 15), .06, .2)   # one of them is you
stroll(35.45, 38.4, ['F', 'C'], 1.05); tune(35.5, .3, 3); mel(36.95, .125, [up('C6', -k) for k in (0, 1, 3, 5, 7, 8, 10, 12, 10, 12)], .3); [clap(35.7 + k * .5, .3) for k in range(6)]; stab(38.5, ['C4', 'E4', 'G4', 'C5'], 1.15); bell(38.54, 'C6', (0, 4, 7, 12, 16, 19), .05, .2)   # the green light
tick(38.75, 5, .85); whis(38.85, 'E5', .2, .32); whis(39.1, 'G5', .2, .32); whis(39.38, 'A5', .3, .32); [shaker(39.6 + k * .0625, .1 + .05 * k) for k in range(6)]   # and again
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
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(20)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
