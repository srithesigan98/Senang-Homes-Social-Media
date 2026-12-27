#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in D major. 19 bars of 2 s, 120 bpm: the picture dances on the same beat.
A boogie the moment the door shuts (0.4 s), cut dead when it opens again (2.5 s), a lullaby, a hiccup (5.2 s), a stately tuba for the rule, a boil that climbs (8.7 s) and settles (10.2 s), a nursery march that goes up a key for every child (11.2 to 16.2 s) until one bites the rope, big brass landings for the red team (17.6 to 18.4 s) and a cool finger-snap bass, tiptoe with planks and a slam (21.3 s), a car-wash bounce, a held breath under a shower cap, an alarm (25.4 s), a drum-and-brass team photo with a note per tick (27.6 to 28.3 s), a hole in the tune (29.4 s), the lullaby again, and the door.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.0; BAR = DUR / 19; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1216)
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
BARS = ['D', 'D', 'Bm', 'G', 'A', 'D', 'D', 'Em', 'G', 'D', 'Bm', 'G', 'Em', 'D', 'G', 'Em', 'D', 'G', 'A']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.7, .8, .8, .9, 1., .7, .6, .6, .7, .8, .8, .7, .8, .9, .8, .9, .9, .9, .8][i])
box(0., ('D6', 'A5'), .14, .22); stab(.27, ['D3', 'A3'], .7); boogie(.4, 2.4, 'D2', 1.15); [mar(t, n, .5, .4 + .03 * k) for k, (t, n) in enumerate(((.52, 'D5'), (.65, 'F5'), (.77, 'Gb5'), (.9, 'A5'), (1.15, 'B5'), (1.27, 'A5'), (1.4, 'D6'), (1.65, 'C6'), (1.77, 'A5'), (1.9, 'Gb5'), (2.02, 'D5'), (2.15, 'E5')))]   # home alone
box(2.56, ('D6', 'Gb6', 'A6'), .1, .26)   # who, me?
lull(3.3, ('Gb5', None, 'A5', 'D6', None, 'B5', 'A5', None), .21, .27, ((0, 'D2'), (.84, 'G2'))); [mar(4.98 + k * .055, n, .4) for k, n in enumerate(('A4', 'B4', 'Db5', 'D5', 'E5'))]; stab(5.27, ['Bb2', 'E3', 'Ab3', 'D4'], 1.2); [brass(5.85 + k * .2, .2 if k < 2 else .42, [n], .55) for k, n in enumerate(('F4', 'E4', 'Eb4'))]; box(6.45, ('D6', 'Gb6'), .12, .16)   # a toddler. with fire
[(brass(7.42 + t, d, ns, .8), tuba(7.42 + t, b, .9, .3), kick(7.42 + t, .7)) for t, d, ns, b in ((0, .3, ['D3', 'Gb3', 'A3'], 'D2'), (.38, .3, ['G3', 'B3', 'D4'], 'G2'), (.76, .34, ['A3', 'Db4', 'E4'], 'A2'))]   # the rule
[(mar(8.6 + k * .1, up('A3', k), .3 + .025 * k, .35 + .03 * k), shaker(8.6 + k * .1, .3 + .04 * k)) for k in range(9)]; [(tuba(9.48 + k * .25, n, .85, .16), snare(9.48 + k * .25, .22)) for k, n in enumerate(('A2', 'Ab2', 'G2'))]; lull(10.22, ('D6', 'A5', 'Gb5', 'D5'), .19, .25, ((0, 'D2'), (.5, 'A2')))   # it boils, somebody stays
nursery(11.25, 12.88, 0, .9); nursery(12.88, 13.63, 2, 1.); nursery(13.63, 14.5, 3, 1.05); nursery(14.5, 15.25, 5, 1.1); nursery(15.25, 16.12, 7, 1.15); stab(16.19, ['Eb3', 'A3', 'Db4'], 1.1); [mar(16.4 + k * .1, up('A5', -k * 2), .4, .3 + .05 * k) for k in range(8)]   # one more child, one more key; snap
for t, ns, b in ((17.74, ['D3', 'A3', 'D4'], 'D2'), (18.17, ['F3', 'C4', 'F4'], 'F2'), (18.42, ['G3', 'D4', 'G4'], 'G2')): stab(t, ns, 1.1); snare(t, .5)   # the red team lands
[(tuba(18.85 + k * .125, n, .85, .12)) for k, n in enumerate(('D2', None, 'F2', 'D2', 'G2', 'Ab2')) if n]; [clap(t, .4) for t in (19.1, 19.35)]; [mar(19.35 + k * .02, n, .4, .3 + .15 * k) for k, n in enumerate(('A4', 'D5', 'F5'))]   # shades on
[(tuba(19.65 + k * .25, n, .75, .14), mar(19.775 + k * .25, m, .4, .35 + .05 * k), shaker(19.65 + k * .25, .35)) for k, (n, m) in enumerate((('D2', 'A4'), ('Gb2', 'D5'), ('A2', 'Gb4'), ('Gb2', 'D5'), ('E2', 'B4'), ('G2', 'D5')))]; stab(21.3, ['E2', 'Bb2', 'E3'], 1.25); snare(21.3, .7)   # planks, and the door
for k in range(6): t = 21.7 + k * .125; mar(t, ('G4', 'B4', 'D5', 'E5', 'D5', 'B4')[k], .48, .35 + .05 * k); shaker(t, .4); (k % 2 == 0) and tuba(t, ('G2', 'D2', 'G2')[k // 2], .85, .16); (k % 4 == 2) and clap(t, .4)
stab(22.46, ['Ab2', 'D3', 'F3'], .7); [tuba(22.7 + k * .12, up('Ab2', k), .6, .1) for k in range(3)]; slide(23.05, ('D4', 'G4', 'B4', 'D5', 'G5', 'B5'), .5)   # the hose turns round
[(tuba(23.5 + k * .25, up('E2', k // 2), .5 + .05 * k, .1), shaker(23.625 + k * .25, .2 + .05 * k)) for k in range(7)]; [mar(24.95 + k * .06, up('E4', k), .22 + .04 * k) for k in range(7)]; stab(25.38, ['E3', 'Bb3', 'E4', 'Bb4'], 1.25); snare(25.38, .7); disco(25.75, 26.2, ['Em'], .8)   # mmmf, pop
march(26.25, 28.55, ['D', 'G'], .95, [(26.5, 'D4'), (26.75, 'Gb4'), (27., 'A4')]); [(brass(t, .3, ns, .9), glock(t, g, .3)) for t, ns, g in ((27.59, ['Gb3', 'A3', 'D4'], 'D6'), (28.04, ['G3', 'B3', 'E4'], 'E6'), (28.27, ['A3', 'Db4', 'Gb4'], 'Gb6'))]; stab(28.6, ['D3', 'A3', 'D4', 'Gb4'], 1.1); box(28.8, ('A6', 'D7'), .1, .2)   # the team photo
[brass(29.45 + k * .22, .2, [n], .45) for k, n in enumerate(('F4', 'E4'))]; tuba(29.9, 'Eb2', .7, .2); stab(30.22, ['D3', 'Ab3', 'C4'], .9); [(tuba(30.55 + k * .25, n, .55, .12)) for k, n in enumerate(('D2', 'E2', 'Gb2'))]   # one missing
lull(31.75, ('Gb5', None, 'A5', 'D6', None, 'B5', 'A5', None, 'G5', 'Gb5', None, 'E5', 'Gb5', None, 'D5'), .25, .27, ((0, 'D2'), (1, 'G2'), (2, 'E2'), (3, 'D2')))
[(tuba(35.75 + k * .25, n, .6, .1), shaker(35.875 + k * .25, .35)) for k, n in enumerate(('D2', 'Gb2', 'A2', 'Gb2', 'D2'))]; [mar(37.1 + k * .1, n, .34 + .02 * k, .3 + .05 * k) for k, n in enumerate(('A4', 'B4', 'D5', 'Gb5'))]; box(37.6, ('Gb6', 'A6'), .16, .2)   # back in five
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
