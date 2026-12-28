#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best and the reels after it, new tune: a sea shanty in D minor for a nail with a captain's hat. 19 bars of 2 s, 120 bpm.
One hit, three falls (one for each home), a sneak behind the paint that stops at "shh", a march for the law with a wall at 8.9 s, a lazy beach with a question, a pulse that climbs to the beep (16.8 s), a cool bass for the plastic pipe, the chest and the shanty for the map (21.6 s), a drill, a slap and a long fall for the bill with a stamp (28.6 s), a music box for the new home, and the whole crew sings from the first right nail (32.6 s) until the hammer comes back.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.0; BAR = DUR / 19; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(2230)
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
BARS = ['Dm', 'Dm', 'Dm', 'Am', 'Dm', 'Bb', 'F', 'C', 'Gm', 'Am', 'Dm', 'Dm', 'F', 'Gm', 'A', 'F', 'C', 'Dm', 'A']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][2][:3], [.8, .7, .6, .5, .8, .7, .8, .7, .8, .6, .8, 1.1, 1.1, .8, 1., .8, .8, 1.1, .9][i])
mel = lambda t0, st, ns, v=.45, pan=.4: [mar(t0 + k * st, n, v, pan + .03 * (k % 5)) for k, n in enumerate(ns) if n]
def stroll(t0, t1, cs, w=1.):  # soft off-beat chords over a walking bass
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; a, b, ch = CH[cs[int(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .9 * w, .2); shaker(t, .3 * w)
        else: [mar(t, n, .3 * w, .3 + .13 * q) for q, n in enumerate(ch[1:])]; shaker(t, .55 * w)
creep = lambda t0, n, w=1.: [(tuba(t0 + k * .25, ('D2', 'A2', 'Db2', 'A2')[k % 4], .7 * w, .11), shaker(t0 + k * .25, .25 * w), mar(t0 + .125 + k * .25, ('D5', 'Db5', 'C5', 'B4', 'Bb4', 'B4', 'C5', 'Db5')[k % 8], .42 * w, .4)) for k in range(n)]
gliss = lambda t0, n, a, st, v=.4, d=.05: [mar(t0 + k * d, up(a, k * st), v - .012 * k, .3 + .03 * k) for k in range(n)]
def shanty(t0, cs, tune, w=1., st=.25):  # stomp, clap, a squeezebox on the off-beats, and everybody sings the tune
    for k in range(len(tune)):
        t = t0 + k * st; a, b, ch = CH[cs[(k // 8) % len(cs)]]
        if k % 2 == 0: tuba(t, a if k % 4 == 0 else b, .95 * w, .2); kick(t, (.9 if k % 4 == 0 else .55) * w)
        else: brass(t, .13, ch[1:], .8 * w); shaker(t, .5 * w)
        if k % 4 == 2: clap(t, .42 * w); snare(t, .22 * w)
        if tune[k]: brass(t, st * 1.5, [tune[k]], .62 * w); mar(t, tune[k], .42 * w, .4); glock(t, up(tune[k], 12), .09 * w)
SONG = ('D5', 'D5', 'A4', 'D5', 'F5', None, 'E5', 'D5', 'E5', 'C5', 'G4', 'C5', 'E5', None, 'D5', 'C5', 'D5', 'F5', 'A5', 'F5', 'G5', 'F5', 'E5', 'C5', 'D5', 'E5', 'F5', 'E5', 'D5', None, 'D5', None)
# one nail, three homes
stab(0., ['D3', 'A3', 'D4', 'F4'], 1.35); snare(0., .7); creep(.38, 3, .8)
stab(1.13, ['A3', 'Db4', 'G4'], .85); [(stab(t, ns, .5), gliss(t + .07, 4, a, -2, .2, .045)) for t, ns, a in ((1.48, ['F3', 'A3', 'D4'], 'D6'), (1.82, ['D3', 'F3', 'Bb3'], 'Bb5'))]
shanty(2.375, ['Dm'], SONG[:4], .85); slide(3.42, ('D4', 'F4', 'A4', 'D5', 'F5', 'A5', 'D6'), .36)
# behind the paint
creep(4.12, 4, .9); gliss(4.72, 10, 'A5', -1, .3, .05); [(tuba(t, n, 1., .2), mar(t, m, .5), glock(t + .03, g, .26)) for t, n, m, g in ((5.24, 'D2', 'A4', 'A6'), (5.74, 'F2', 'C5', 'C7'))]; box(6.27, ('E6', 'Db6', 'A5'), .09, .2)
# the law marches in, the captain runs into it
march(7.12, 8.62, ['Dm'], .9, ((7.12, 'D4'), (7.62, 'A4'), (8.12, 'D5'), (8.37, 'F5'))); stab(8.92, ['D3', 'Ab3', 'B3', 'F4'], 1.35); snare(8.92, .85); [(glock(t, n, .26), mar(t, n[:-1] + '4', .4)) for t, n in ((9.22, 'A5'), (9.56, 'B5'), (9.9, 'Db6'))]; stab(10.24, ['D3', 'A3', 'Gb4', 'A4'], 1.05); glock(10.3, 'D7', .3)
slide(10.92, ('F4', 'A4', 'C5', 'F5', 'A5', 'C6'), .34)
# the beach, and a question
stroll(11.62, 13.37, ['F', 'C'], .85); mel(11.74, .25, ('A5', None, 'G5', 'F5', None, 'D5'), .4); mel(13.35, .125, ('C5', 'E5', 'G5', 'Bb5'), .42)
# step one: a pulse that climbs to the beep
stab(14.44, ['Bb2', 'F3', 'D4'], .9); [(tuba(14.75 + k * .25, 'G2' if k < 4 else 'A2', .8, .12), mar(14.75 + k * .25, up('G4', k), .42, .35 + .03 * k), shaker(14.875 + k * .25, .4)) for k in range(8)]; [snare(16.25 + k * .0625, .06 + .04 * k) for k in range(8)]
stab(16.75, ['A2', 'E3', 'Bb3', 'Db4'], 1.3); [(tuba(17.0 + k * .25, 'A2' if k % 2 == 0 else 'Bb2', .7, .12), mar(17.0 + k * .25, 'A5' if k % 2 == 0 else 'Bb5', .3)) for k in range(4)]
# the plastic pipe is cool
[(tuba(18.0 + k * .25, n, .95, .2), shaker(18.125 + k * .25, .45)) for k, n in enumerate(('D2', 'F2', 'G2', 'Ab2', 'A2'))]; [clap(18.25 + k * .5, .4) for k in range(2)]; mel(18.55, .125, ('C6', None, 'A5'), .3); stab(19.38, ['D3', 'F3', 'Ab3', 'B3'], .95); gliss(19.5, 7, 'F5', -1, .34, .07)
# the chest, the map, the shanty
slide(20.2, ('D4', 'G4', 'A4', 'D5', 'G5', 'A5'), .32); [(tuba(20.95 + k * .125, 'A1', .5, .1), snare(20.95 + k * .125, .06 + .03 * k)) for k in range(5)]
stab(21.6, ['D3', 'A3', 'D4', 'Gb4'], 1.35); [glock(21.66 + k * .06, n, .24, .3 + .06 * k) for k, n in enumerate(('D6', 'Gb6', 'A6', 'D7', 'Gb7'))]
shanty(22.0, ['Dm', 'C', 'Dm'], SONG[:12], 1.1); shanty(25.0, ['Dm'], (None, None), .6); slide(25.12, ('D4', 'F4', 'A4', 'D5', 'F5', 'A5'), .32)
# the drill, the slap, the bill
[(snare(25.7 + k * .0625, .08 + .02 * k), tuba(25.7 + k * .0625, up('D2', k // 2), .4, .06)) for k in range(9)]; stab(26.29, ['D3', 'Ab3', 'B3', 'F4'], 1.4); gliss(26.36, 12, 'D6', -1, .36, .045)
[tuba(26.95 + k * .1, n, .7, .09) for k, n in enumerate(('A2', 'Ab2', 'G2'))]; stab(27.31, ['A2', 'E3', 'A3', 'Db4'], 1.15); [mar(27.7 + k * .045, up('A6', -k), .4 - .008 * k, .3 + .02 * k) for k in range(18)]; stab(28.55, ['D2', 'A2', 'D3', 'F3'], 1.5); snare(28.55, .95); [glock(28.7 + k * .1, n, .24) for k, n in enumerate(('F6', 'E6', 'D6'))]
slide(29.22, ('F4', 'A4', 'C5', 'F5', 'A5', 'C6'), .32)
# a new home: ask first
lull(29.9, ('F5', 'A5', 'C6', 'A5', 'D6', 'C6'), .25, .28, ((0., 'F2'), (.5, 'C2'), (1., 'Bb1'))); stab(31.36, ['C3', 'G3', 'E4'], .95); [(mar(31.6 + k * .125, n, .4), shaker(31.6 + k * .125, .3)) for k, n in enumerate(('C5', 'D5', 'E5', 'G5', 'A5'))]; [snare(32.25 + k * .06, .06 + .05 * k) for k in range(6)]
# the first right nail, and the crew sings
stab(32.64, ['F3', 'A3', 'C4', 'F4'], 1.4); snare(32.64, .8); [glock(32.7 + k * .06, n, .24) for k, n in enumerate(('F6', 'A6', 'C7', 'F7'))]
shanty(33.0, ['Dm', 'C'], SONG[:15], 1.05); slide(36.7, ('D4', 'F4', 'A4', 'D5', 'F5', 'A5', 'D6'), .34); creep(37.25, 2, .7); [snare(37.5 + k * .0625, .04 + .035 * k) for k in range(8)]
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
