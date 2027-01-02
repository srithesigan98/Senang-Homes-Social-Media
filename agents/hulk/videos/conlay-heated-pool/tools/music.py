#!/usr/bin/env python3
"""Original 48 s bed, synthesised here with our own synths: a small detective tune. Walking bass, finger snaps and a vibraphone that tiptoes from suspect to suspect; a wood block chatters like teeth whenever the pool is on screen. It goes soupy for the ice kacang, struts for the station, turns into a lullaby at night, and warms up to major when the towel arrives. 24 bars of 2 s, swung; the last bar leads back into the first.
Usage: music.py <bed.wav>, then encode it to assets/bgm/track.mp3"""
import json, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve
R = Path(__file__).resolve().parent.parent; SR = 48000; DUR = 48.0; BAR = DUR / 24; B = BAR / 4; N = int(round(SR * DUR)); T = N + 6 * SR; rng = np.random.default_rng(428)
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
def ep(t, notes, v, d=.9):  # electric piano: a sine with a bell on top, gently wobbling
    q = np.arange(int(d * SR)) / SR; w = 1 + .16 * np.sin(2 * np.pi * 5.2 * q)
    for i, n in enumerate(notes):
        f = hz(n); put('mar', t + i * .006, (np.sin(2 * np.pi * f * q + .9 * np.exp(-q * 7) * np.sin(2 * np.pi * f * q)) + .22 * np.sin(2 * np.pi * f * 4 * q) * np.exp(-q * 18)) * np.exp(-q * 3.2) * w * np.minimum(1, q / .004) * np.minimum(1, (d - q) / .08) * v * .62, .3 + .13 * i)
def rim(t, v): n = int(.05 * SR); q = np.arange(n) / SR; put('perc', t, (np.sin(2 * np.pi * 1720 * q) + .5 * filt(rng.standard_normal(n), [1500, 5000], 'band')) * np.exp(-q * 110) * v, .4)
SW = lambda q: q if abs(q * 2 - round(q * 2)) > .01 or round(q * 2) % 2 == 0 else q + 1 / 6   # the off-beats lean back
def snap(t, v):  # finger snap: two short bursts
    n = int(.09 * SR); q = np.arange(n) / SR; x = filt(rng.standard_normal(n), [1400, 4200], 'band') * np.exp(-q * 70); x[int(.012 * SR):] += .7 * x[:-int(.012 * SR)]; put('perc', t, x * v * 1.5, .36)
def block(t, v, f=1150): n = int(.05 * SR); q = np.arange(n) / SR; put('perc', t, (np.sin(2 * np.pi * f * q) + .4 * np.sin(2 * np.pi * f * 1.52 * q)) * np.exp(-q * 95) * v, .62)
def ride(t, v): n = int(.3 * SR); q = np.arange(n) / SR; put('perc', t, filt(rng.standard_normal(n), 6500, 'high') * np.exp(-q * 14) * v * .3, .66)
def vib(t, n, v, pan=.58):  # vibraphone: a long sine bar with a slow tremble
    q = np.arange(int(1.7 * SR)) / SR; f = hz(n); put('glock', t, (np.sin(2 * np.pi * f * q) * np.exp(-q * 2.1) + .22 * np.sin(2 * np.pi * f * 4 * q) * np.exp(-q * 9)) * (1 + .22 * np.sin(2 * np.pi * 5.4 * q)) * np.minimum(1, q / .002) * np.minimum(1, (1.7 - q) / .1) * v, pan)
CH = {'Dm': (['D2', 'F2', 'A2', 'C3'], ['F4', 'A4', 'C5', 'E5']), 'Gm': (['G2', 'Bb2', 'D3', 'F2'], ['F4', 'Bb4', 'D5', 'A4']), 'A7': (['A2', 'G2', 'E2', 'Db2'], ['G4', 'Db5', 'F5', 'Bb4']), 'Bb': (['Bb2', 'D3', 'F2', 'A2'], ['D4', 'F4', 'A4', 'C5']), 'E0': (['E2', 'G2', 'Bb2', 'D3'], ['D4', 'G4', 'Bb4', 'E5']), 'F': (['F2', 'A2', 'C3', 'E2'], ['E4', 'A4', 'C5', 'G4']), 'C7': (['C3', 'Bb2', 'G2', 'E2'], ['E4', 'Bb4', 'D5', 'A4']), 'Bbm': (['Bb2', 'Db3', 'F2', 'G2'], ['Db4', 'F4', 'G4', 'C5'])}
def walk(i, c, w=1., lead=(), teeth=0, sn=True, rd=True):  # bass on every beat, snaps on two and four
    t = i * BAR; bs, ch = CH[c]
    for q in range(4): tuba(t + q * B, bs[q], (.86 if q % 2 == 0 else .62) * w, .36)
    for q, v in ((.5, .34), (2.5, .42)): ep(t + SW(q) * B, ch, v * w, .34)
    for q in (1, 3):
        if sn: snap(t + q * B, .62 * w)
    for q in (0, 1, 1.5, 2, 3, 3.5):
        if rd: ride(t + SW(q) * B, (.5 if q in (1, 3) else .34) * w)
    kick(t, .5 * w); kick(t + 2 * B, .36 * w)
    for q in range(12 if teeth else 0): block(t + q * B / 3, teeth * (.3 if q % 3 else .42), 1150 if q % 2 else 1320)
    for q, n in lead: vib(t + SW(q) * B, n, .3 * w)
def hush(i, c, w=1., lead=(), teeth=0):  # tiptoe: two bass notes and a snap
    t = i * BAR; bs, ch = CH[c]; tuba(t, bs[0], .74 * w, .2); tuba(t + SW(1.5) * B, bs[1], .5 * w, .16); tuba(t + 2 * B, bs[2], .66 * w, .2); snap(t + 3 * B, .5 * w); ep(t + SW(2.5) * B, ch, .26 * w, .3)
    for q in range(12 if teeth else 0): block(t + q * B / 3, teeth * (.3 if q % 3 else .42), 1150 if q % 2 else 1320)
    for q, n in lead: vib(t + SW(q) * B, n, .28 * w)
def lull(i, c, w=1., lead=()):  # night: a slow chord, a low note, the tune far away
    t = i * BAR; bs, ch = CH[c]; tuba(t, bs[0], .5 * w, .9); ep(t, ch, .26 * w, 1.6); ep(t + 2 * B, ch[1:3], .16 * w, 1.)
    for q, n in lead: glock(t + q * B, n, .15 * w)
BARS = ['Dm', 'A7', 'Gm', 'Dm', 'Bb', 'Gm', 'Dm', 'E0', 'A7', 'Dm', 'Gm', 'A7', 'Dm', 'Bb', 'Gm', 'A7', 'Dm', 'A7', 'F', 'Bbm', 'F', 'Bb', 'C7', 'A7']
for i, c in enumerate(BARS): pad(i * BAR, BAR, CH[c][1][:3], [.7, .7, .8, .7, .8, .7, .7, .7, .7, .6, .7, .7, 1, .9, .9, 1, .8, .7, 1.3, 1.3, 1.3, 1.1, 1.1, .8][i])
M = [(0, 'D5'), (.5, 'F5'), (1, 'A5'), (1.5, 'Ab5'), (2.5, 'F5'), (3, 'D5')]   # the detective's tune
walk(0, 'Dm', 1.05, M, .8); walk(1, 'A7', 1., [(0, 'Db6'), (1.5, 'A5'), (2.5, 'E5')])   # a heater? in KL?
walk(2, 'Gm', .95, [(0, 'Bb5'), (1, 'A5'), (2, 'Ab5'), (3, 'G5')]); hush(3, 'Dm', .9, [(0, 'F5'), (1, 'E5'), (2, 'Eb5'), (3, 'D5')])   # the ice goes down by half steps
walk(4, 'Bb', 1., M[:3] + [(2, 'C6'), (3, 'D6')]); walk(5, 'Gm', 1., [(0, 'D6'), (1.5, 'Bb5'), (2.5, 'G5')])   # the tower unfolds
hush(6, 'Dm', 1., [(0, 'D5'), (.5, 'F5'), (1, 'A5')]); hush(7, 'E0', 1., [(0, 'E5'), (.5, 'G5'), (1, 'Bb5')]); walk(8, 'A7', .95, [(0, 'G5'), (1, 'F5'), (2, 'E5'), (3, 'Db5')])   # the auntie, the concierge, melting
walk(9, 'Dm', 1.1, [(0, 'D5'), (.5, 'D5'), (1, 'F5'), (2, 'D5'), (2.5, 'D5'), (3, 'A5')]); walk(10, 'Gm', 1.1, [(0, 'G5'), (.5, 'G5'), (1, 'Bb5'), (2, 'G5'), (3, 'D6')]); hush(11, 'A7', 1., [(0, 'Db6'), (1, 'A5')])   # the station struts
for d, n in ((.0, ['D3', 'A3', 'F4']),): brass(12 * BAR + B * .9, .9, ['D4', 'F4', 'A4', 'C5'], .5)
walk(12, 'Dm', 1.05, [(1, 'D6'), (2.5, 'A5')], .8, rd=False); walk(13, 'Bb', .95, [(1, 'F5'), (2, 'A5'), (3, 'D6')], .5)   # it is the pool
hush(14, 'Gm', 1., [(q * .5, n) for q, n in enumerate(('G5', 'A5', 'Bb5', 'C6', 'D6', 'C6', 'Bb5', 'D6'))]); hush(15, 'A7', 1., [(q * .5, n) for q, n in enumerate(('A5', 'Bb5', 'Db6', 'E6', 'G6', 'E6', 'Db6', 'A5'))])   # the drops leave, up and away
walk(16, 'Dm', 1., [(0, 'A5'), (1.5, 'F5'), (2.5, 'D5')]); walk(17, 'A7', 1., [(0, 'E5'), (1, 'G5'), (2, 'Bb5')], .8)   # you, every time
lull(18, 'F', 1., [(0, 'A5'), (1.5, 'C6'), (3, 'A5')]); lull(19, 'Bbm', 1., [(0, 'F5'), (1.5, 'Db6'), (3, 'Bb5')])   # all night
walk(20, 'F', 1., [(0, 'A5'), (.5, 'C6'), (1, 'F6'), (2.5, 'E6'), (3, 'C6')]); walk(21, 'Bb', 1.05, [(0, 'D6'), (1, 'C6'), (1.5, 'D6'), (2.5, 'F6')])   # the towel
walk(22, 'C7', 1.05, [(0, 'E6'), (1, 'D6'), (2, 'Bb5'), (3, 'G5')]); walk(23, 'A7', 1., [(0, 'A5'), (1, 'G5'), (2, 'E5'), (3, 'Db5')], .4)   # comment, follow, and the teeth start again
n = int(.9 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 7)[:, None]; ir = filt(filt(ir, 6000), 300, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
send = bus['mar'] * .6 + bus['pad'] * .3 + bus['glock'] * .7 + bus['perc'] * .2 + bus['brass'] * .4; wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:T] for c in (0, 1)], 1)
mix = bus['mar'] * .8 + bus['bass'] * .42 + bus['perc'] * .5 + bus['glock'] * .5 + bus['brass'] * .4 + bus['pad'] * .26 + wet * .3
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]
out = filt(np.concatenate([out, out]), 38, 'high')[N:]; out = np.tanh(out / np.abs(out).max() * 1.6) * .8
d = json.loads((R / 'assets/vo/durations.json').read_text()); sys.path.insert(0, str(R / 'tools')); sys.dont_write_bytecode = True; import film; vo, s = [], .1
for k in sorted(d): vo.append((k, s)); s += d[k] + film.GAP.get(k, .3)
g = np.ones(N)
for k, s in vo: g[int(max(0, float(s) - .1) * SR):int((float(s) + d[k] + .05) * SR)] = .5   # dips under the voice
k = int(.2 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[1], out * g[:, None], SR, subtype='PCM_16')
print('rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(24)], 'seam', round(float(np.abs(out[-1] - out[0]).max()), 4))
