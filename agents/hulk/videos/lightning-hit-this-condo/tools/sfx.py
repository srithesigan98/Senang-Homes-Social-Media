# two extra sounds, synthesised here: a cartoon zap and a roll of thunder
import numpy as np, soundfile as sf, sys
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(8); bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
t = np.arange(int(.38 * SR)) / SR; gate = (rng.random(len(t) // 260 + 1) > .42).repeat(260)[:len(t)]
z = (np.sign(np.sin(2 * np.pi * (1500 * t - 1500 * t * t))) * .35 + bp(rng.standard_normal(len(t)), 1800, 7000)) * gate * np.exp(-t * 9); z = bp(z, 500, 7000); sf.write(sys.argv[1] + '/zap.wav', z / np.abs(z).max() * .7, SR)
t = np.arange(int(1.9 * SR)) / SR; n = rng.standard_normal(len(t)); r = bp(n, 40, 260) * 3.2 * np.exp(-t * 1.9) * (.65 + .35 * np.sin(2 * np.pi * 5.5 * t + 1)) + bp(n, 300, 2600) * np.exp(-t * 11); r *= np.minimum(1, t / .004) * np.minimum(1, (1.9 - t) / .4); sf.write(sys.argv[1] + '/thunder.wav', r / np.abs(r).max() * .85, SR)
