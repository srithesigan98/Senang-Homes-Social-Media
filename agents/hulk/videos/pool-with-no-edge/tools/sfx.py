# two extra sounds, synthesised here: a splash and a spring
import numpy as np, soundfile as sf, sys
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(12); bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
t = np.arange(int(.9 * SR)) / SR; n = bp(rng.standard_normal(len(t)), 500, 5200) * np.minimum(1, t / .03) * np.exp(-t * 4.2) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 9 * t)))
for i in range(16):
    a = int(rng.uniform(.03, .7) * SR); q = np.arange(int(.07 * SR)) / SR; f0 = rng.uniform(420, 1300); n[a:a + len(q)] += (np.sin(2 * np.pi * (f0 * q + 2600 * q * q)) * np.exp(-q * 55) * 1.1)[:len(n) - a]
sf.write(sys.argv[1] + '/splash.wav', n / np.abs(n).max() * .8, SR)
t = np.arange(int(.42 * SR)) / SR; f = 190 + 330 * (1 - np.exp(-t * 9)) + 46 * np.sin(2 * np.pi * 19 * t) * np.exp(-t * 5); p = 2 * np.pi * np.cumsum(f) / SR
b = (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.minimum(1, t / .004) * np.exp(-t * 7.5); sf.write(sys.argv[1] + '/boing.wav', b / np.abs(b).max() * .7, SR)
