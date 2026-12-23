#!/usr/bin/env python3
"""Original 27.5 s piano, strings and low-pulse bed in D major. 8 bars, tail wraps to the start so the video loops.
Usage: music.py <folder with piano samples p-<note>.mp3> <vo start times json> <out.wav>"""
import json, subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SR = 48000; DUR = 27.5; BAR = DUR / 8; B = BAR / 4; N = int(SR * DUR); T = N + SR * 9
smp = Path(sys.argv[1]); rng = np.random.default_rng(3)
NAMES = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}
midi = lambda s: NAMES[s[:-1]] + 12 * (int(s[-1]) + 1)
bank = {}
for f in smp.glob('p-*.mp3'):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).reshape(-1, 2); on = np.argmax(np.abs(a).max(1) > .004); bank[midi(f.stem[2:])] = a[max(0, on - 60):]
filt = lambda x, fc, kind='low', o=2: sosfilt(butter(o, fc, kind, fs=SR, output='sos'), x, axis=0)
piano = np.zeros((T, 2)); pad = np.zeros((T, 2)); low = np.zeros((T, 2))
def key(t, n, v, ln=4.5):
    m = midi(n); k = min(bank, key=lambda q: abs(q - m)); a = bank[k]; r = 2 ** ((m - k) / 12)
    L = int(min(len(a) / r - 2, ln * SR)); x = np.arange(L) * r; i = x.astype(int); fr = (x - i)[:, None]; s = a[i] * (1 - fr) + a[i + 1] * fr
    s = s * v; f = int(.6 * SR); s[-f:] *= np.linspace(1, 0, f)[:, None] ** 2; s = filt(s, 1700 + 4200 * v); p = int((t % DUR) * SR + rng.uniform(0, .008) * SR); piano[p:p + L] += s[:T - p]
def strings(t, ln, notes, v):
    L = int((ln + 1.8) * SR); tt = np.arange(L) / SR; env = np.minimum(1, tt / 1.3) * np.clip((ln + 1.8 - tt) / 1.8, 0, 1); env = np.sin(env * np.pi / 2) ** 2; out = np.zeros((L, 2))
    for n in notes:
        f0 = 440 * 2 ** ((midi(n) - 69) / 12)
        for c in range(6):
            det = 2 ** (rng.uniform(-9, 9) / 1200); vib = 1 + .0016 * np.sin(2 * np.pi * rng.uniform(4.2, 5.6) * tt + rng.uniform(0, 6)); ph = 2 * np.pi * np.cumsum(f0 * det * vib) / SR + rng.uniform(0, 6)
            s = sum(np.sin(h * ph) / h ** 1.35 for h in range(1, 9) if h * f0 < 6500); pan = rng.uniform(.2, .8); out += s[:, None] * [np.cos(pan * np.pi / 2), np.sin(pan * np.pi / 2)]
    out = filt(out, 1500) * env[:, None] * v / len(notes) / 6; p = int((t % DUR) * SR); pad[p:p + L] += out[:T - p]
def pulse(t, n, v):
    L = int(1.6 * SR); tt = np.arange(L) / SR; f = 440 * 2 ** ((midi(n) - 69) / 12); s = np.sin(2 * np.pi * f * tt) * np.minimum(1, tt / .02) * np.exp(-tt * 2.2) * v; p = int(t * SR); low[p:p + L] += s[:, None]
#        bass  arpeggio                                strings                       weight
BARS = [('D3', ['A3', 'D4', 'Fs4', 'A4', 'E5', 'A4', 'Fs4', 'D4'], ['D3', 'A3', 'Fs4'], .55),
        ('B2', ['Fs3', 'B3', 'D4', 'Fs4', 'Cs5', 'Fs4', 'D4', 'B3'], ['B2', 'Fs3', 'D4'], .7),
        ('G2', ['D3', 'G3', 'B3', 'D4', 'A4', 'D4', 'B3', 'G3'], ['G2', 'D3', 'B3', 'Fs4'], .8),
        ('A2', ['E3', 'A3', 'D4', 'E4', 'A4', 'E4', 'Cs4', 'A3'], ['A2', 'E3', 'A3', 'D4'], .9),
        ('D3', ['A3', 'D4', 'Fs4', 'A4', 'D5', 'E5', 'Fs5', 'A5'], ['D3', 'A3', 'Fs4', 'A4'], 1.0),
        ('Fs2', ['D3', 'A3', 'D4', 'Fs4', 'A4', 'Fs4', 'D4', 'A3'], ['Fs2', 'D3', 'A3', 'Fs4'], .9),
        ('G2', ['D3', 'G3', 'B3', 'Fs4', 'A4', 'Fs4', 'D4', 'B3'], ['G2', 'D3', 'B3', 'Fs4'], .85),
        ('A2', ['E3', 'A3', 'D4', 'E4', 'Cs4', 'E4', 'A4', 'Cs5'], ['A2', 'E3', 'Cs4', 'E4'], .65)]
TOP = {0: [(0, 'Fs5')], 1: [(0, 'D5'), (2.5, 'Cs5')], 2: [(0, 'B4'), (2, 'D5')], 3: [(0, 'E5'), (3, 'A4')], 4: [(0, 'A5'), (0, 'D5')], 5: [(1.5, 'Fs5')], 6: [(0, 'E5'), (2, 'D5')], 7: [(0, 'E5')]}
for i, (b, arp, st, w) in enumerate(BARS):
    t = i * BAR; key(t, b, .62 * w + .15, 5.5); key(t, b[:-1] + str(int(b[-1]) + 1), .3 * w, 5)
    for j, n in enumerate(arp): key(t + j * B / 2, n, (.34 if j % 2 == 0 else .25) * (.7 + .4 * w), 3.4)
    for q, n in TOP[i]: key(t + q * B, n, .5 * w + .12, 4.5)
    strings(t - .5 if i else DUR - .5, BAR + .3, st, .55 * w)
    for q in range(4):
        if 1 <= i <= 6: pulse(t + q * B, b, (.26 if q == 0 else .13) * w)
n = int(2.6 * SR); ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 2.6)[:, None]; ir[:int(.012 * SR)] = 0; ir = filt(filt(ir, 5200), 220, 'high'); ir /= np.sqrt((ir ** 2).sum(0))
dry = piano * 1.0 + pad * .8; wet = np.stack([fftconvolve(dry[:, c], ir[:, c])[:T] for c in (0, 1)], 1); mix = dry + wet * .34 + filt(low, 160)
out = mix[:N].copy(); tail = mix[N:]
while len(tail): m = min(N, len(tail)); out[:m] += tail[:m]; tail = tail[m:]   # wrap for the loop
out = filt(np.concatenate([out, out]), 32, 'high')[N:]; out /= np.abs(out).max() / .8
vo = json.loads(Path(sys.argv[2]).read_text()); g = np.ones(N)   # dip under the voice
for s, d in vo: g[int(max(0, s - .12) * SR):int((s + d + .1) * SR)] = .52
k = int(.22 * SR); g = np.convolve(np.pad(g, k, mode='wrap'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
sf.write(sys.argv[3], out * g[:, None], SR, subtype='PCM_16'); print('peak', np.abs(out).max(), 'rms per bar', [round(float(np.sqrt((out[int(i * BAR * SR):int((i + 1) * BAR * SR)] ** 2).mean())), 3) for i in range(8)], 'seam', float(np.abs(out[-1] - out[0]).max()))
