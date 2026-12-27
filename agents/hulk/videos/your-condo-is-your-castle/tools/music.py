#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune in D major and D minor. 19 bars of 2 s, 120 bpm.
A royal procession with a fanfare on "castle" (1.5 s), a plug and a tune that runs out with the water (2.5 s), a court dance with a chord for every shield (6.3 s), a burglar on tiptoe with five plucks for five locks (8.3 s) and a bang (9.3 s), a fiddle at the window with mosquito trills (12.6 s) and a monkey drum (13.8 s), a gallop on a stick horse that bounces off the gate (17.9 s), a heave-ho for the tower (19.9 s), a workshop with an anvil, a long run up the building and a fold (24.3 s), an office polka with one big yes (28.0 s), a viewing in a lounge with the right answer (31.4 s), and the procession again while the moat fills up.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.0; BAR = DUR / 19; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(1219)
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
def stab(t, notes, v=1.): brass(t, .5, notes, 1.1 * v); tuba(t, notes[0][:-1] + '2', 1. * v, .3); kick(t, .95 * v)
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
def lull(t0, ns, st, v=.26, bass=()):  # a music box over two long notes
    box(t0, ns, st, v); [tuba(t0 + t, n, .42, .3) for t, n in bass]
def nursery(t0, t1, k, w=1.):  # oom-pah and a skipping tune, k semitones up
    tune = ['Gb4', 'A4', 'D5', 'A4', 'B4', 'A4', 'Gb4', 'E4']
    for q in range(int(round((t1 - t0) / .25))):
        t = t0 + q * .25; mar(t, up(tune[q % 8], k), .5 * w, .3 + .05 * (q % 8)); glock(t, up(tune[q % 8], k + 12), .1 * w)
        if q % 2 == 0: tuba(t, up('D2' if q % 4 == 0 else 'A2', k), .9 * w, .18); kick(t, .6 * w)
        else: [mar(t, up(n, k), .22 * w, .6) for n in ('A3', 'D4')]; snare(t, .22 * w)
BARS = ['D', 'D', 'Dm', 'Dm', 'Dm', 'Gm', 'Gm', 'G', 'D', 'G', 'A', 'G', 'D', 'G', 'A', 'Bm', 'D', 'G', 'A']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.8, .6, .8, .9, .6, .8, .8, .9, .9, .8, .8, 1.2, 1., .8, .8, .7, .8, .9, .9][i])
mel = lambda t0, st, ns, v=.45, pan=.4: [mar(t0 + k * st, n, v, pan + .03 * (k % 5)) for k, n in enumerate(ns) if n]
def stroll(t0, t1, cs, w=1.):  # soft off-beat chords over a walking bass
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .9 * w, .2); shaker(t, .3 * w)
        else: [mar(t, n, .3 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]; shaker(t, .55 * w)
creep = lambda t0, n, w=1.: [(tuba(t0 + k * .25, ('D2', 'A2', 'Db2', 'A2')[k % 4], .7 * w, .11), shaker(t0 + k * .25, .25 * w), mar(t0 + .125 + k * .25, ('A4', 'Ab4', 'G4', 'F4', 'E4', 'F4', 'G4', 'Ab4')[k % 8], .42 * w, .4)) for k in range(n)]
def court(t0, t1, cs, w=1.):  # long, short-short: drum and drone under a plucked dance
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; a, b, ch = CH[cs[int(k // 8) % len(cs)]]; q = k % 4
        if q != 1: tuba(t, a if q == 0 else b, (.95 if q == 0 else .55) * w, .2 if q == 0 else .12); snare(t, (.3 if q == 0 else .16) * w)
        if q == 0: kick(t, .85 * w)
        [mar(t + d, ch[(k + e) % 4], (.42 if q == 0 else .28) * w, .3 + .1 * ((k + e) % 4)) for d, e in ((0, 0), (.125, 2))]
def fanfare(t, v=1.): [brass(t + d, l, ns, v) for d, l, ns in ((0, .11, ['D4', 'A4']), (.13, .11, ['D4', 'A4']), (.26, .55, ['Gb4', 'A4', 'D5']))]; tuba(t + .26, 'D2', .9 * v, .4); snare(t, .3 * v); snare(t + .13, .3 * v); kick(t + .26, .9 * v)
# the moat
court(0., 2.4, ['D'], 1.); mel(.1, .25, ('Gb4', 'A4', 'D5', 'Gb5', 'E5'), .5); fanfare(1.4, 1.05)
stab(2.54, ['Eb3', 'A3', 'C4'], .9); [mar(2.72 + k * .07, up('D5', -k * 2), .44 - .02 * k, .3 + .04 * k) for k in range(12)]; [tuba(2.75 + k * .2, n, .6, .13) for k, n in enumerate(('D2', 'Db2', 'C2', 'B1', 'Bb1'))]   # runs out
# the law, three shields
court(4.1, 6.1, ['Dm'], 1.05); mel(4.2, .125, ('D5', None, 'E5', 'F5', 'E5', 'D5', 'A4', None, 'C5', None, 'D5', 'E5', 'D5'), .5)
[(stab(t, ns, .95), glock(t + .06, n, .28)) for t, ns, n in ((6.28, ['D3', 'A3', 'D4'], 'D6'), (6.64, ['F3', 'C4', 'F4'], 'F6'), (6.7 + .28, ['A3', 'Db4', 'E4', 'A4'], 'A6'))]
# the burglar
creep(7.35, 3, 1.); [mar(8.29 + k * .12, n, .5, .3 + .08 * k) for k, n in enumerate(('D4', 'F4', 'Ab4', 'B4', 'D5'))]; [tuba(8.92 + k * .1, n, .75, .09) for k, n in enumerate(('D2', 'E2', 'F2'))]
stab(9.28, ['D3', 'Ab3', 'B3', 'F4'], 1.4); snare(9.28, .9); [glock(9.4 + k * .07, up('A6', (0, 3, 6, 3, 9, 1)[k % 6]), .17, .25 + .07 * k) for k in range(8)]; lull(9.9, ('D5', 'A4', 'F4'), .24, .24, ((0., 'D2'),))
# the window
stroll(10.8, 12.55, ['Gm'], 1.); mel(10.95, .125, ('G5', None, 'Bb5', 'A5', 'G5', None, 'D5', None, 'G5', 'A5', 'Bb5'), .42)
[(mar(12.61 + d + k * .045, ('D6', 'Eb6')[k % 2], .26, .3 + .15 * i), None) for i, d in enumerate((0, .26, .5)) for k in range(6)]; [(tuba(12.61 + d, n, .8, .14), snare(12.61 + d, .35)) for d, n in ((0, 'G2'), (.26, 'D2'), (.5, 'G2'))]; [snare(13.4 + k * .06, .08 + .05 * k) for k in range(6)]
stab(13.79, ['G2', 'D3', 'Bb3', 'D4'], 1.25); [(kick(13.79 + k * .165, .9), tuba(13.79 + k * .165, ('G2', 'G2', 'Bb2')[k % 3], .7, .12)) for k in range(1, 6)]
# the stick horse
nursery(15.1, 17.6, 0, 1.); [snare(15.1 + k * .125, .2 if k % 3 == 0 else .1) for k in range(20)]; slide(17.6, ('D4', 'Gb4', 'A4', 'D5', 'Gb5'), .4)
stab(17.9, ['Eb3', 'A3', 'C4'], .9); [mar(18. + k * .05, up('A5', -k * 2), .4 - .02 * k, .7 - .04 * k) for k in range(9)]; tuba(18.45, 'D2', .9, .2); box(18.6, ('A5', 'D6', 'Gb6'), .1, .26)
# heave, ho
march(19.4, 20.9, ['A'], 1.05); [(brass(t, .22, ns, .9), tuba(t, b, 1., .22)) for t, ns, b in ((19.9, ['A3', 'E4'], 'A2'), (20.4, ['B3', 'Gb4'], 'B1'), (20.9, ['Db4', 'A4'], 'Db2'))]; stab(21.3, ['D3', 'A3', 'Gb4'], 1.1); box(21.42, ('D6', 'Gb6'), .1, .24)
# the workshop, then up the building
stroll(21.9, 22.55, ['G'], 1.); [glock(22.05 + k * .25, n, .26) for k, n in enumerate(('G6', 'D6'))]; stab(22.55, ['G3', 'B3', 'D4'], .9); [glock(22.68 + k * .08, n, .2) for k, n in enumerate(('G6', 'B6', 'D7'))]
[mar(23.1 + k * .035, up('G3', (0, 2, 4, 7, 9)[k % 5] + 12 * (k // 5)), .28 + .012 * k, .25 + .03 * k) for k in range(16)]; stab(23.66, ['G2', 'D3', 'B3', 'G4'], 1.05); stroll(23.8, 24.2, ['G'], .9)
stab(24.3, ['Db3', 'G3', 'Bb3'], 1.); slide(24.36, ('G5', 'E5', 'Db5', 'Bb4'), .36); fanfare(24.62, .75); [glock(25.2 + k * .05, up('D7', -k * 2), .18, .7 - .05 * k) for k in range(9)]
# the office
court(25.75, 27.75, ['G'], .85); mel(25.85, .125, ('D5', None, 'B4', 'D5', None, 'G5', None, 'Gb5', 'E5', None, 'D5', 'C5', None, 'B4'), .44); [snare(27.62 + k * .05, .08 + .05 * k) for k in range(8)]
stab(28.03, ['D3', 'A3', 'D4', 'Gb4'], 1.45); snare(28.03, .8); box(28.18, ('D6', 'Gb6', 'A6', 'D7'), .09, .26)
# the viewing
stroll(29., 31.25, ['A', 'Bm'], 1.); mel(29.13, .25, ('Db5', 'E5', 'A5', 'Gb5', 'E5'), .42); [mar(30.44 + k * .09, n, .42, .3 + .12 * k) for k, n in enumerate(('D5', 'E5', 'Gb5', 'A5'))]; stab(31.37, ['D3', 'A3', 'D4', 'Gb4'], 1.); [glock(31.45 + k * .06, up('A6', (0, 5, 9, 12)[k]), .22) for k in range(4)]
# the moat again: it fills up, the water climbs
court(32.4, 38., ['D', 'G', 'A'], .95); mel(32.6, .25, ('Gb4', 'A4', 'D5', 'A4', 'B4', 'D5', 'G5', 'D5', 'E5', 'D5', 'B4', None, 'Db5', 'E5'), .46); [mar(33.6 + k * .11, up('D3', (0, 2, 4, 7, 9)[k % 5] + 12 * (k // 5)), .22, .25 + .02 * k) for k in range(20)]
[snare(37.3 + k * .085, .05 + .025 * k) for k in range(8)]; fanfare(36.3, .7)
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
