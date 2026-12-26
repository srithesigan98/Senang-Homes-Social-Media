#!/usr/bin/env python3
"""Small sound effects made from scratch for these films. Usage: sfx.py <folder>, writes .ogg files (needs ffmpeg)."""
import subprocess, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
SR = 48000; O = Path(sys.argv[1]); O.mkdir(exist_ok=True); rng = np.random.default_rng(7)
q = lambda d: np.arange(int(d * SR)) / SR
f = lambda x, fc, k='low', o=2: sosfilt(butter(o, fc, k, fs=SR, output='sos'), x)
nz = lambda d: rng.standard_normal(int(d * SR))
sw = lambda t, a, b, c=1.: np.sin(2 * np.pi * np.cumsum(a + (b - a) * (t / t[-1]) ** c) / SR)
def save(n, x):
    e = int(.004 * SR); x = x / np.abs(x).max() * .8; x[-e * 4:] *= np.linspace(1, 0, e * 4); x[:e // 4] *= np.linspace(0, 1, e // 4); sf.write(O / f'{n}.wav', x, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', O / f'{n}.wav', '-c:a', 'libvorbis', '-q:a', '5', O / f'{n}.ogg'], check=True); (O / f'{n}.wav').unlink()
t = q(.35); save('gavel', (np.sin(2 * np.pi * 420 * t) + .7 * np.sin(2 * np.pi * 910 * t) + .5 * np.sin(2 * np.pi * 95 * t)) * np.exp(-t * 26) + f(nz(.35), 2600) * np.exp(-t * 90) * .8)
t = q(.55); save('boing', np.sin(2 * np.pi * np.cumsum(190 + 120 * np.exp(-t * 4) * np.sin(2 * np.pi * 13 * t) + 130 * t) / SR) * np.exp(-t * 5) + .25 * np.sin(2 * np.pi * np.cumsum(380 + 240 * np.exp(-t * 4) * np.sin(2 * np.pi * 13 * t)) / SR) * np.exp(-t * 8))
t = q(.6); save('coin', (np.sin(2 * np.pi * 1976 * t) * (t < .07) + np.sin(2 * np.pi * 2637 * t) * (t >= .07) * np.exp(-(t - .07) * 8)) * .7 + .2 * np.sin(2 * np.pi * 5274 * t) * np.exp(-t * 14))
t = q(.42); save('chomp', f(nz(.42), [250, 2600], 'band') * (np.exp(-t * 34) + 1.2 * np.exp(-np.abs(t - .19) * 60) * (t > .17)) + sw(t, 210, 60) * np.exp(-t * 14) * .9)
t = q(.7); b = sw(t, 105, 62); save('burp', f(np.tanh(6 * b * (1 + .8 * np.sin(2 * np.pi * 31 * t))), 900) * np.minimum(1, t / .05) * np.exp(-t * 2.4) * (1 - .3 * (t > .45)))
t = q(.75); v = 1 + .35 * np.sin(2 * np.pi * 9.5 * t); x = sum(np.sin(2 * np.pi * np.cumsum((410 - 60 * t) * h * (1 + .018 * np.sin(2 * np.pi * 9.5 * t))) / SR) / h for h in range(1, 14)); save('baa', (f(x, [650, 1250], 'band') + .6 * f(x, [2100, 3000], 'band')) * v * np.minimum(1, t / .05) * np.minimum(1, (.75 - t) / .15))
t = q(.9); save('bell', sum(np.sin(2 * np.pi * h * 2093 * t) * a * np.exp(-t * k) for h, a, k in ((1, 1, 5), (1.51, .5, 8), (2.7, .4, 12))) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 14 * t)) * (t < .5)))
t = q(.5); save('poof', f(nz(.5), 1500) * np.exp(-t * 9) * np.minimum(1, t / .015) + .5 * sw(t, 300, 70) * np.exp(-t * 12))
t = q(1.); save('clang', sum(np.sin(2 * np.pi * h * t) * a * np.exp(-t * k) for h, a, k in ((233, 1, 5), (561, .7, 6), (934, .6, 8), (1480, .4, 11), (2210, .25, 15))) + f(nz(1.), 3000) * np.exp(-t * 60) * .8)
t = q(.5); save('flap', f(nz(.5), [300, 1800], 'band') * np.maximum(0, np.sin(2 * np.pi * 11 * t)) ** 2 * np.minimum(1, (.5 - t) / .2))
t = q(.5); save('whip', f(nz(.5), [900, 6000], 'band') * np.exp(-((t - .16) / .05) ** 2))
t = q(1.1); save('siren', np.tanh(2 * np.sin(2 * np.pi * np.cumsum(620 + 170 * np.sign(np.sin(2 * np.pi * 1.9 * t))) / SR)) * .5 * np.minimum(1, t / .02) * np.minimum(1, (1.1 - t) / .3))
t = q(.35); save('drip', sw(t, 700, 1500, .5) * np.exp(-t * 16))
t = q(.5); save('snap', f(nz(.5), 5000) * np.exp(-t * 80) + sw(t, 900, 200) * np.exp(-t * 30))
