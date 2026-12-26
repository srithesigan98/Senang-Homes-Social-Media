#!/usr/bin/env python3
"""Original 38 s bed, synthesised here with the synths of who-builds-best (part 1), new tune: a friendly haunted-house waltz squeezed into four, in D minor, bells that tiptoe up and a tuba that says boo, ending in F major. 19 bars of 2 s.
The hits sit on the picture: the ghost 1.0 s, NO 4.3 s, LYING 7.3 s, the sick horse 11.2 s, NOT FRAUD 13.5 s, FRAUD 15.1 s, the deal tears 22.2 s, the paint peels 26.6 s, the answer 34.2 s.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, re, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 38.0; NB = 19; BAR = DUR / NB; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(410)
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
CH = {'G': ('G2', 'D2', ['G3', 'B3', 'D4', 'G4']), 'Em': ('E2', 'B2', ['G3', 'B3', 'E4', 'G4']), 'C': ('C2', 'G2', ['G3', 'C4', 'E4', 'G4']), 'D': ('D2', 'A2', ['A3', 'D4', 'Gb4', 'A4']), 'Am': ('A2', 'E2', ['A3', 'C4', 'E4', 'A4']), 'F': ('F2', 'C2', ['A3', 'C4', 'F4', 'A4']), 'E': ('E2', 'B2', ['Ab3', 'B3', 'E4', 'Ab4']), 'Dm': ('D2', 'A2', ['A3', 'D4', 'F4', 'A4'])}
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
hit = lambda t, ch, v=1., d=1.: (brass(t, d, CH[ch][2], v), kick(t, .9), tuba(t, CH[ch][0], .9, .4))
def drum(t, v, f=74): q = np.arange(int(.5 * SR)) / SR; put('perc', t, (np.sin(2 * np.pi * (f * q + 3.2 * (1 - np.exp(-q * 22)))) * np.exp(-q * 8) + filt(rng.standard_normal(len(q)), 1200) * np.exp(-q * 60) * .5) * v, .4)
def cym(t, v, d=.5): q = np.arange(int(d * SR)) / SR; put('perc', t, filt(rng.standard_normal(len(q)), 4200, 'high') * np.exp(-q * 9 / d * .5) * np.minimum(1, q / .002) * v * .5, .6)
def wood(t, v, f=900): q = np.arange(int(.09 * SR)) / SR; put('perc', t, np.sin(2 * np.pi * f * q) * np.exp(-q * 55) * v, .58)
def under(i, c, w=1., pat=RUN):  # only plucks and a pulse
    for q, k in enumerate(pat): mar(i * BAR + q * B / 2, CH[c][2][k], (.42 if q % 4 == 0 else .3) * w, .28 + .11 * k)
    for q in (0, 2): tuba(i * BAR + q * B, CH[c][0], .6 * w)
CH['Bb'] = ('Bb1', 'F2', ['F3', 'Bb3', 'D4', 'F4']); CH['A'] = ('A1', 'E2', ['A3', 'Db4', 'E4', 'A4'])
def haunt(i, c, mel=(), w=1.):  # tip, toe, tip, boo
    for q, k in ((0, 0), (1.5, 1), (2, 0), (3, 1)): tuba(i * BAR + q * B, CH[c][k], (.9 if q % 2 == 0 else .55) * w, .2)
    for q in (1, 2.5, 3.5): [mar(i * BAR + q * B, n, .22 * w, .16) for n in CH[c][2][:3]]; wood(i * BAR + q * B, .2 * w, 760)
    for q, n in mel: mar(i * BAR + q * B, n, .8 * w, .26); glock(i * BAR + q * B, n, .2 * w)
[glock(.1 + k * .18, n, .16) for k, n in enumerate(('D5', 'F5', 'A5', 'D6', 'E6'))]; tuba(.0, 'D2', .7, .3); hit(1.0, 'Dm', 1.05, .5); drum(1.0, 1.2, 50); haunt(1, 'Dm', [(0, 'D6'), (.5, 'A5'), (1, 'F5'), (1.5, 'A5'), (2, 'E6'), (3, 'D6')], .85)
hit(4.35, 'Dm', .9, .4); drum(4.35, 1., 54); under(2, 'Bb', .5); haunt(3, 'A', [(0, 'E6'), (1, 'Db6'), (3, 'A5')], .8); hit(7.35, 'A', .8, .3)
for i, c, l in ((4, 'Bb', [(1, 'D6'), (2, 'Bb5'), (3, 'F5')]), (5, 'Dm', [(0, 'F5'), (.5, 'A5'), (1, 'D6'), (2, 'A5'), (3, 'F5')])): haunt(i, c, l, .8); drum(i * BAR, .6, 58)
hit(11.2, 'Bb', .6, .3); haunt(6, 'Bb', [(0, 'D6'), (1, 'C6'), (2, 'Bb5')], .75); hit(13.5, 'F', 1., .5); drum(13.5, 1.1, 52)
hit(15.1, 'Dm', 1., .4); drum(15.1, 1.1, 50); haunt(8, 'Bb', [(0, 'F5'), (1, 'Bb5'), (2, 'D6'), (3, 'F6')], .85); [mar(18.1 + k * .1, n, .5, .2) for k, n in enumerate(('D5', 'E5', 'F5', 'G5', 'A5', 'Bb5'))]
haunt(10, 'A', [(0, 'E6'), (1.5, 'Db6'), (3, 'A5')], .85); hit(22.2, 'Dm', 1.1, .5); drum(22.2, 1.3, 48); [glock(22.4 + k * .09, n, .2) for k, n in enumerate(('F5', 'A5', 'C6', 'F6'))]
for i, c, l in ((12, 'F', [(0, 'A5'), (.5, 'C6'), (1, 'F6'), (2, 'C6'), (3, 'A5')]),): bounce(i, c, .75, l); pad(i * BAR, BAR, CH[c][2][:3], .7)
hit(26.6, 'A', 1., .5); drum(26.6, 1.1, 50); haunt(14, 'Dm', [(1, 'D6'), (1.5, 'E6'), (2, 'F6')], .8)
for i, c, l in ((15, 'Bb', [(0, 'D6'), (1, 'Bb5'), (2, 'D6'), (3, 'F6')]),): haunt(i, c, l, .8); pad(i * BAR, BAR, CH[c][2][:3], .6)
under(16, 'C', .6); hit(34.2, 'F', 1., .6); drum(34.2, 1., 54); [glock(34.3 + k * .09, n, .22) for k, n in enumerate(('F5', 'A5', 'C6', 'F6'))]
for i, c, l in ((17, 'F', [(1, 'C6'), (1.5, 'A5'), (2.5, 'F5')]), (18, 'Dm', [(0, 'D6'), (.5, 'A5'), (1, 'F5'), (1.5, 'A5'), (2, 'E6'), (3, 'Db6')])): haunt(i, c, l, .9); pad(i * BAR, BAR, CH[c][2][:3], .7)
n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .6 + bus['pad'] * .3 + bus['glock'] * .7 + bus['perc'] * .2 + bus['brass'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + bus['bass'] * .42 + bus['perc'] * .5 + bus['glock'] * .5 + bus['brass'] * .4 + bus['pad'] * .26 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 2.4) * .8
vo = re.findall(r'"(vo\d\d)": ([\d.]+)', (R / 'tools/build.py').read_text()); d = json.loads((R / 'assets/vo/durations.json').read_text()); g = np.ones(N)
for k, s in vo: g[int(max(0, float(s) - .1) * SR):int((float(s) + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16')
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(NB)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
