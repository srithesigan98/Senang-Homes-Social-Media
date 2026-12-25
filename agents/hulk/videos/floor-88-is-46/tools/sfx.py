# two extra sounds, synthesised here: steel on steel and a spring
import numpy as np, soundfile as sf, sys
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(21); bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
t = np.arange(int(.5 * SR)) / SR; z = sum(a * np.sin(2 * np.pi * f * t + a * 5) * np.exp(-t * d) for f, a, d in ((410, 1, 11), (733, .8, 13), (1190, .7, 17), (1874, .5, 22), (2911, .4, 30), (4230, .25, 40)))
z += bp(rng.standard_normal(len(t)), 700, 6000) * np.exp(-t * 95) * 1.2; z *= np.minimum(1, t / .0015); sf.write(sys.argv[1] + '/clank.wav', z / np.abs(z).max() * .7, SR)
t = np.arange(int(.42 * SR)) / SR; f = 190 + 330 * (1 - np.exp(-t * 9)) + 46 * np.sin(2 * np.pi * 19 * t) * np.exp(-t * 5); p = 2 * np.pi * np.cumsum(f) / SR
b = (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.minimum(1, t / .004) * np.exp(-t * 7.5); sf.write(sys.argv[1] + '/boing.wav', b / np.abs(b).max() * .7, SR)
