#!/usr/bin/env python3
"""Original 42 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in F major and D minor. 21 bars of 2 s, 120 bpm.
A lazy steel pan on holiday, the hornbill's own (0 s), a question on tiptoe (3.5 s), the tune run backwards (5.1 s), a brisk little office walk with a small bell for the ticket and a big foot for the contract (6.9 s), one coin out of twenty and then ice (11.4 s), a sneaking walk past the pockets and two pings of the audit (14.9 s), a tired waltz for the crane (18.7 s), calypso when the money comes home (21.7 s), a bright tower that turns to minor (25.8 s), a drum roll for the page and then nothing at all, for the cricket (29.4 s), two firm questions and a stamp (32.5 s), the steel pan again with everybody (37.6 s).
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3; music.py --fx <folder> makes the tape, the ice and the cricket"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 42.0; BAR = DUR / 21; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(104)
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
if sys.argv[1] == '--fx':  # three sounds of this film: a tape running back, water turning to ice, a cricket
    out = Path(sys.argv[2]); save = lambda n, x: sf.write(out / f'{n}.wav', x / np.abs(x).max() * .8, SR, subtype='PCM_16')
    d = .95; q = np.arange(int(d * SR)) / SR; f = 420 + 900 * (q / d) ** 1.5 + 260 * np.sign(np.sin(2 * np.pi * 17 * q)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.sin(2 * np.pi * 17 * q) ** 2) + .5 * filt(rng.standard_normal(len(q)), [900, 5200], 'band') * (.4 + .6 * np.abs(np.sin(2 * np.pi * 8.5 * q))); save('rewind', filt(x, 5200) * np.minimum(1, q / .03) * np.minimum(1, (d - q) / .12))
    d = .9; q = np.arange(int(d * SR)) / SR; x = np.zeros(len(q))
    for k in range(70): t0 = .55 * rng.random() ** 1.6; n = q >= t0; f = rng.uniform(1900, 6800); x[n] += np.sin(2 * np.pi * f * (q[n] - t0)) * np.exp(-(q[n] - t0) * rng.uniform(60, 170)) * rng.uniform(.2, 1)
    x += .5 * filt(rng.standard_normal(len(q)), 5200, 'high') * np.exp(-q * 9); n = q >= .16; x[n] += 1.1 * (np.sin(2 * np.pi * 2637 * q[n]) + .6 * np.sin(2 * np.pi * 3951 * q[n])) * np.exp(-(q[n] - .16) * 7); save('freeze', x * np.minimum(1, (d - q) / .1))
    d = 1.0; q = np.arange(int(d * SR)) / SR; e = sum(np.exp(-((q - c) / .012) ** 2) for a in (.06, .36, .66) for c in (a, a + .045, a + .09, a + .135)); save('cricket', np.sin(2 * np.pi * 4350 * q) * e); sys.exit()
Q = json.loads((R / 'assets/lib/cues.js').read_text().split('window.CUES = ')[1].rstrip().rstrip(';')); c = lambda v, i: Q[v][i][1]; e = lambda v: Q[v][-1][2]
BARS = ['F', 'C', 'Dm', 'F', 'Bb', 'C', 'F', 'F', 'Am', 'Dm', 'Bb', 'F', 'C', 'F', 'Dm', None, 'F', 'Bb', 'C', 'F', 'C']
for i, k in enumerate(BARS):
    if k: pad(i * BAR, BAR, CH[k][2][:3], [.8, .7, .7, .8, .7, .8, .9, .8, .7, .8, .8, 1., .9, .8, .8, 0, .8, .8, .9, .9, .9][i])
def steel(t, n, v=.4, d=.6, pan=.56):  # a steel pan: a sine that is bent hard for a moment, and its octave
    q = np.arange(int(d * SR)) / SR; f = hz(n); x = np.sin(2 * np.pi * f * q + 1.5 * np.exp(-q * 16) * np.sin(2 * np.pi * 2 * f * q)) * np.exp(-q * 5.5) + .42 * np.sin(2 * np.pi * 2.003 * f * q) * np.exp(-q * 8) + .14 * np.sin(2 * np.pi * 3.01 * f * q) * np.exp(-q * 14)
    put('glock', t, x * np.minimum(1, q / .002) * np.minimum(1, (d - q) / .04) * v, pan)
HOL = [(0, 'C5'), (.5, 'F5'), (.75, 'A5'), (1.25, 'G5'), (1.5, 'F5'), (2., 'D5'), (2.25, 'F5'), (2.75, 'C5')]   # the holiday tune, in seconds
def isle(t0, t1, cs, w=1.):  # calypso: bass on one, the and of two and four, chords between, a shaker like the sea
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; a, b, ch = CH[cs[int(k // 8) % len(cs)]]; h = k % 8
        if h in (0, 3, 6): tuba(t, a if h != 6 else b, .95 * w, .24)
        if h in (2, 5, 7): [mar(t, n, .28 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]
        shaker(t, (.7 if k % 2 else .3) * w); shaker(t + .125, .22 * w)
        if h in (0, 4): kick(t, .7 * w)
        if h in (2, 6): clap(t, .26 * w)
def walk(t0, t1, cs, w=1., st=.25):  # office shoes: one bass step a beat, dry chords between
    for k in range(int(round((t1 - t0) / st))):
        t = t0 + k * st; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .9 * w, .16); shaker(t, .3 * w)
        else: [mar(t, n, .3 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]; shaker(t, .55 * w)
run = lambda t0, n0, ks, st=.05, v=.34: [mar(t0 + i * st, up(n0, k), v, .3 + .04 * (i % 10)) for i, k in enumerate(ks)]
bell = lambda t0, n0, ks, st=.06, v=.2: [glock(t0 + i * st, up(n0, k), v) for i, k in enumerate(ks)]
pans = lambda t0, ns, st=.125, v=.36: [steel(t0 + i * st, n, v) for i, n in enumerate(ns) if n]
MAJ = (0, 4, 7, 12, 16, 19, 24)

isle(0., 2.5, ['F', 'C'], 1.); [steel(t, n, .4) for t, n in HOL if t < 2.6]; [tuba(c('vo01', 8) + .02 + k * .1, up('F2', -k), .7, .1) for k in range(5)]; run(c('vo01', 8) + .02, 'F5', (0, -2, -4, -5, -7, -9, -11, -12), .05, .3)   # on holiday, and the sign gives way
[tuba(3.5 + k * .25, ('D2', 'A2')[k % 2], .7, .12) for k in range(6)]; pans(3.56, ('A4', None, 'D5', None, 'C5', None, 'E5', 'F5'), .165, .32); bell(c('vo02', 4), 'A6', (0, 3, 7), .07, .14)   # why
[steel(5.14 + .075 * k, n, .3, .3) for k, n in enumerate(('C5', 'F5', 'D5', 'F5', 'G5', 'A5', 'F5', 'C5', 'A5', 'C6', 'D6', 'F6'))]; run(5.2, 'F5', [-k for k in range(14)], .06, .22); stab(c('vo03', 2), ['C4', 'E4', 'G4', 'C5'], 1.2); bell(c('vo03', 2) + .04, 'C6', MAJ[:5], .055, .18)   # backwards, to January
walk(7.2, 9.4, ['F', 'Bb'], .95); mel(7.25, .125, ('C5', 'A4', 'C5', None, 'F5', None, 'C5', 'A4'), .34); stab(c('vo03', 7), ['F3', 'A3', 'C4', 'F4'], 1.05); brass(c('vo03', 7) + .02, .4, ['F4', 'A4', 'C5'], .5); pans(c('vo03', 10), ('C5', 'D5', 'E5', 'F5'), .11, .34); stab(c('vo03', 13), ['F3', 'A3', 'C4', 'F4'], 1.); bell(c('vo03', 13) + .03, 'F6', MAJ[:5], .055, .22)
[tuba(c('vo03', 14) + k * .16, up('C2', k), .7, .13) for k in range(3)]; stab(c('vo03', 16), ['C3', 'G3', 'Bb3'], 1.35); [tuba(c('vo03', 16) + k * .2, 'C2', .9, .16) for k in range(3)]; stab(c('vo03', 17) + .2, ['C3', 'E3', 'Bb3'], .9)   # the big contract
box(11.42, [up('F5', k) for k in (0, 4, 7, 4, 9, 7, 4, 7)], .11, .18); [(tuba(11.75 + k * .25, ('F2', 'C2')[k % 2], .7, .14), shaker(11.87 + k * .25, .4)) for k in range(4)]; run(c('vo04', 4) - .2, 'F4', (0, 4, 7, 12, 16, 19), .05, .32); stab(c('vo04', 4) + .24, ['F3', 'C4', 'F4', 'A4'], 1.1); steel(c('vo04', 4) + .24, 'F5', .42); steel(c('vo04', 4) + .34, 'C6', .36)   # one of twenty
[glock(c('vo04', 6) + k * .045, ('A6', 'Bb6')[k % 2], .08 + .012 * k) for k in range(9)]; stab(c('vo04', 7), ['D3', 'A3', 'E4'], 1.2); bell(c('vo04', 7), 'D6', (0, 7, 14, 19, 24, 12, 19), .075, .24); [glock(c('vo04', 7) + .5 + k * .16, n, .13) for k, n in enumerate(('A6', 'E7'))]   # ice
A5 = c('vo05', 9); [(tuba(14.95 + k * .25, ('A2', 'A2', 'C2', 'E2')[k % 4], .85, .11), shaker(15.07 + k * .25, .5)) for k in range(int((A5 - 15.) / .25) + 1)]; mel(15.0, .125, ('A4', None, 'C5', None, 'B4', 'A4', None, 'E4', 'A4', None, 'C5', None, 'D5', 'C5', None, 'A4', 'E5', None, 'D5'), .4); run(A5, 'E4', (0, 3, 5, 7, 10, 12), .06, .32)
AC = c('vo05', 10); stab(AC + .28, ['F3', 'A3', 'C4', 'F4'], 1.3); steel(AC + .36, 'C6', .4); steel(AC + .62, 'F6', .46); glock(AC + .62, 'F6', .2)   # shut, one, two
[(tuba(18.8 + k * .5, ('D2', 'A2', 'G2', 'D2')[k % 4], .7, .3), [mar(18.8 + k * .5 + q, n, .24, .5) for q in (.167, .333) for n in ('A3', 'D4', 'F4')]) for k in range(4)]; [steel(18.8 + t, n, .3, .8) for t, n in ((0, 'A5'), (.33, 'G5'), (.5, 'F5'), (.83, 'E5'), (1., 'D5'), (1.5, 'C5'))]; stab(c('vo06', 6), ['D3', 'F3', 'Ab3', 'D4'], 1.4); [tuba(c('vo06', 6) + .3 + k * .15, up('D2', -k), .6, .12) for k in range(4)]   # the crane goes
isle(21.75, 24.25, ['Bb', 'F'], 1.05); pans(21.8, ('F5', None, 'G5', 'A5', None, 'Bb5', 'A5', None, 'F5', 'G5', 'A5', 'C6'), .125, .36); stab(c('vo07', 6), ['F3', 'A3', 'C4', 'F4'], 1.2); bell(c('vo07', 6) + .03, 'F5', MAJ, .05, .2); stab(c('vo07', 10), ['C4', 'E4', 'G4', 'C5'], 1.2); bell(c('vo07', 10) + .02, 'C7', (0, 4, 7), .06, .2); isle(24.55, 25.5, ['F'], .9); pans(24.6, ('A5', 'C6', None, 'F6'), .125, .34)   # all of it, and a little one
run(c('vo08', 4) - .24, 'C4', (0, 4, 7, 12, 16, 19, 24, 28), .045, .32); stab(c('vo08', 4) + .06, ['C4', 'E4', 'G4', 'C5'], 1.1); walk(26.75, 27.75, ['F'], .8); bell(c('vo08', 6), 'F6', (0, 4, 7), .06, .18); stab(c('vo08', 9), ['D3', 'F3', 'A3', 'D4'], 1.1); [mar(c('vo08', 9) + .12 + k * .12, n, .4, .4) for k, n in enumerate(('A4', 'Ab4', 'G4', 'Gb4', 'F4'))]; tuba(c('vo08', 11), 'D2', .8, .5); steel(c('vo08', 11) + .1, 'Db5', .3, .9)   # or not
[snare(29.4 + k * .0625, .07 + .008 * (k % 16)) for k in range(int((c('vo09', 5) - 29.4) / .0625))]; [stab(p + .26, ns, .75) for p, ns in ((c('vo09', 0) + .08, ['F3', 'A3', 'C4']), (c('vo09', 2) - .02, ['Gb3', 'Bb3', 'Db4']), (c('vo09', 4) - .02, ['G3', 'B3', 'D4']))]; steel(c('vo09', 5) + .02, 'F5', .22, .5)   # and then nothing: the cricket plays
P0 = c('vo10', 4); [(tuba(32.6 + k * .25, ('F2', 'C2')[k % 2], .8, .13), shaker(32.72 + k * .25, .45)) for k in range(4)]; stab(P0, ['D3', 'F3', 'A3', 'D4'], 1.1); walk(P0 + .25, c('vo10', 8), ['Dm'], .95); mel(P0 + .28, .125, ('D5', None, 'F5', 'E5', 'D5'), .34); stab(c('vo10', 12), ['Bb2', 'F3', 'Bb3', 'D4'], 1.1); walk(c('vo10', 12) + .25, c('vo10', 17), ['C'], .95); ST10 = e('vo10') + .02; stab(ST10, ['F3', 'A3', 'C4', 'F4'], 1.5); brass(ST10 + .03, .4, ['F4', 'A4', 'C5'], .6); bell(ST10 + .1, 'F5', MAJ, .05, .22)   # two questions, one stamp
isle(37.55, 40.55, ['F', 'C'], 1.1); [steel(37.55 + t, n, .42) for t, n in HOL]; [glock(37.55 + t, up(n, 12), .08) for t, n in HOL]; D = e('vo11') + .1; run(D, 'F5', (0, -2, -4, -5, -7, -9, -11, -12), .045, .34); stab(D + .38, ['F3', 'A3', 'C4', 'F4'], 1.1); pans(D + .42, ('F5', 'A5', 'C6'), .07, .34); [shaker(41.45 + k * .125, .3 + .06 * k) for k in range(4)]; [steel(41.5 + k * .125, n, .3, .3) for k, n in enumerate(('F4', 'G4', 'A4', 'Bb4'))]   # down it folds, and again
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
