# two extra sounds, synthesised here: a mosquito passing the ear and water tipped out of a tray
import numpy as np, soundfile as sf, sys
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(12); bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
t = np.arange(int(.95 * SR)) / SR; f = 560 + 90 * np.sin(2 * np.pi * 1.1 * t + .4) + 9 * np.sin(2 * np.pi * 23 * t); p = 2 * np.pi * np.cumsum(f) / SR
z = sum(np.sin(p * h + h) / h for h in range(1, 9)) * np.sin(np.pi * t / .95) ** 1.6 * (.8 + .2 * np.sin(2 * np.pi * 31 * t)); z = bp(z, 380, 5200); sf.write(sys.argv[1] + '/buzz.wav', z / np.abs(z).max() * .6, SR)
t = np.arange(int(.9 * SR)) / SR; n = bp(rng.standard_normal(len(t)), 500, 5200) * np.minimum(1, t / .03) * np.exp(-t * 4.2) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 9 * t)))
for i in range(16):
    a = int(rng.uniform(.03, .7) * SR); q = np.arange(int(.07 * SR)) / SR; f0 = rng.uniform(420, 1300); n[a:a + len(q)] += (np.sin(2 * np.pi * (f0 * q + 2600 * q * q)) * np.exp(-q * 55) * 1.1)[:len(n) - a]
sf.write(sys.argv[1] + '/splash.wav', n / np.abs(n).max() * .8, SR)
