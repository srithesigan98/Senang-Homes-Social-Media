#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in C major. 19 bars of 2 s, 120 bpm: the picture dances on the same beat.
Disco in the living room until the goose pops out (0.5 s), a held breath, a slide down to a music box on "whisper" (2.75 s), a waltz with bells for midnight (5 s), a run for the condo (7.3 s), a drone that the dial turns down (10.3 s), four soloists at night (14.4 to 17.3 s), disco by day that stops on "never" (21.6 s), a conga that falls into line (23.6 s), a fairy tune, disco again when the answer is yes (28.5 s), an empty flat, disco through the wall on "listen" (31.7 s), the music box, a time-lapse, and the disco runs back into the first bar.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.0; BAR = DUR / 19; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1100)
NM = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11); hz = lambda s: 440 * 2 ** ((3 + NM[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
bus = {k: np.zeros((T, 2)) for k in ('mar', 'bass', 'perc', 'brass', 'glock', 'pad', 'wall')}; WALL = False
def put(b, t, x, pan=.5, hum=.004):
    p = int(((t + rng.uniform(0, hum)) % DUR) * SR); x = x[:T - p]; bus['wall' if WALL else b][p:p + len(x)] += x[:, None] * [np.cos(pan * np.pi / 2) * 1.41, np.sin(pan * np.pi / 2) * 1.41]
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
BARS = ['C', 'F', 'Am', 'Dm', 'Em', 'Am', 'Dm', 'G', 'C', 'F', 'G', 'F', 'C', 'Am', 'F', 'Em', 'C', 'Am', 'G']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.9, .7, 1., .9, .8, .9, .8, .8, .8, .9, .9, .9, 1.1, 1.1, 1.1, .6, .6, .6, .9][i])
disco(0, .5, ['C'], 1.15); stab(.53, ['C3', 'Gb3', 'C4'], .9); [mar(1.1 + k * .4, 'Gb4' if k % 2 else 'G4', .2) for k in range(4)]; slide(2.64, ('C5', 'A4', 'F4', 'D4', 'C4'), .45); box(3., ('E6', None, 'G6', 'C6'), .2, .2)   # the gig, the breath, the whisper
for k in range(6): (tuba if k % 3 == 0 else lambda t, n, v: [mar(t, m, .3) for m in CH['Am'][2][1:3]])(3.72 + k * .36, 'A2', .8)
box(3.72, ('E6', None, 'C6', 'B5', None, 'A5'), .36, .26); [glock(5.02 + k * .28, n, .42, .5) for k, n in enumerate(('A4', 'A4', 'A4'))]; stab(5.02, ['A2', 'E3', 'A3', 'C4'], .6)   # a waltz, midnight
[(tuba(5.9 + k * .2, n, .75, .14), mar(6. + k * .2, m, .42, .3 + .06 * k)) for k, (n, m) in enumerate(zip(('D2', 'E2', 'F2', 'G2', 'A2', 'B2', 'C3'), ('F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5')))]; stab(7.29, ['B2', 'F3', 'Ab3'], .9)   # down the stairs, eleven
brass(8.1, 2.1, ['E2', 'B2', 'E3', 'G3'], .75); [(kick(8.25 + k * .25, .55 + .04 * k), shaker(8.375 + k * .25, .5)) for k in range(8)]; slide(10.06, ('E5', 'D5', 'B4', 'G4', 'E4', 'C4', 'A3'), .5); box(10.7, ('C6', 'B5', 'A5', None, 'E5'), .24, .2); box(11.77, ('A4', 'E4'), .4, .2)   # up to eleven, down to one, asleep
tiptoe(6, 'Dm', .7, [(1.4, 'A5'), (2.4, 'F5')]); tiptoe(7, 'G', .55)
[stab(t, ch, .6) for t, ch in ((14.41, ['G3', 'B3', 'D4']), (15.19, ['A3', 'C4', 'E4']), (15.92, ['B3', 'D4', 'F4']))]; [mar(17.27 + k * .07, n, .6, .7) for k, n in enumerate(('C3', 'G3', 'C4', 'E4', 'G4', 'C5'))]; box(17.75, ('G5', 'E5'), .18, .2)   # four solos, the last one is a strum
disco(18.25, 20., ['F', 'C'], 1.); stab(20.02, ['D3', 'Ab3', 'B3'], .9); disco(20.5, 21.5, ['G'], .9); stab(21.62, ['G2', 'Db3', 'G3'], 1.)   # by day, the ticket tears, never
for k in range(9): t = 22.4 + k * .125; shaker(t, .8); (k % 3 == 0) and (kick(t, .8), mar(t, ('C5', 'E5', 'G5')[k // 3 % 3], .5))   # the conga
[(tuba(23.6 + k * .25, 'C2' if k % 2 == 0 else 'G2', .75, .14), clap(23.6 + k * .25, .25)) for k in range(4)]
box(24.6, ('C6', 'E6', 'G6', 'B6', 'C7', None, 'A6', None, 'E6', None, 'G6'), .16, .2); tiptoe(13, 'Am', .7, [(.7, 'C6'), (2, 'E6'), (3.5, 'G6')]); slide(28.1, ('F4', 'A4', 'C5', 'E5', 'F5'), .4); stab(28.47, ['F3', 'A3', 'C4', 'F4'], 1.); disco(28.5, 29., ['F'], 1.1)   # the wand, yes
box(29.3, ('G5', None, 'E5', None, 'B5'), .3, .2); box(30.7, ('E5', 'B4'), .3, .16)   # an empty flat
WALL = True; disco(31.5, 33., ['C'], 1.5); [mar(31.75 + k * .25, n, .8) for k, n in enumerate(('E4', 'G4', 'A4', 'G4', 'E4'))]; WALL = False   # the neighbour, through the wall
box(33., ('E5', 'G5', 'C6', None, 'B5', 'G5', None, 'A5', 'E5', None), .25, .24); [(tuba(33. + k * .5, n, .5, .2)) for k, n in enumerate(('C2', 'G2', 'A2', 'E2', 'C2'))]
[(mar(35.5 + k * .125, n, .3 + .02 * k, .3 + .04 * k), shaker(35.5 + k * .125, .3 + .05 * k)) for k, n in enumerate(('G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'D5'))]; stab(36.95, ['G3', 'B3', 'D4', 'G4'], .9); disco(37., 38., ['G'], 1.15)   # the hours run, and the lights are back
n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .6 + bus['pad'] * .3 + bus['glock'] * .7 + bus['perc'] * .2 + bus['brass'] * .4; bus['wall'] = filt(bus['wall'], 230, 'low', 3) * 1.5; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + bus['bass'] * .42 + bus['perc'] * .5 + bus['glock'] * .5 + bus['brass'] * .4 + bus['pad'] * .26 + bus['wall'] * .2 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.6) * .8
vo = re.findall(r'"(vo\d\d)": ([\d.]+)', (R / 'tools/build.py').read_text()); d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo: g[int(max(0, float(s) - .1) * SR):int((float(s) + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16')
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(19)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
