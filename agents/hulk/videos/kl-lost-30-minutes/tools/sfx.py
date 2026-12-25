# two extra sounds, synthesised here: a small firework and a spring
import numpy as np, soundfile as sf, sys
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(21); bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
t = np.arange(int(1.1 * SR)) / SR; z = bp(rng.standard_normal(len(t)), 90, 900) * 2.4 * np.exp(-t * 11) + bp(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t * 16) * .8
for i in range(46):
    a = int(rng.uniform(.12, .85) * SR); q = np.arange(int(.018 * SR)) / SR; z[a:a + len(q)] += rng.standard_normal(len(q)) * np.exp(-q * 320) * rng.uniform(.1, .42) * (1.05 - a / SR)
z = bp(z, 80, 7000); sf.write(sys.argv[1] + '/firework.wav', z / np.abs(z).max() * .8, SR)
t = np.arange(int(.42 * SR)) / SR; f = 190 + 330 * (1 - np.exp(-t * 9)) + 46 * np.sin(2 * np.pi * 19 * t) * np.exp(-t * 5); p = 2 * np.pi * np.cumsum(f) / SR
b = (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.minimum(1, t / .004) * np.exp(-t * 7.5); sf.write(sys.argv[1] + '/boing.wav', b / np.abs(b).max() * .7, SR)
