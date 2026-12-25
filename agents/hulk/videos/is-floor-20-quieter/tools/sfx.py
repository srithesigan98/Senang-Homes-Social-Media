# three extra sounds, synthesised here: a small motorbike, far-off traffic and a spring
import numpy as np, soundfile as sf, sys
from scipy.signal import butter, sosfilt
SR = 48000; rng = np.random.default_rng(21); bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
# motorbike: a rough pulse train that revs up twice, softened by a silencer
t = np.arange(int(1.35 * SR)) / SR; f = 58 + 92 * np.exp(-((t - .34) / .17) ** 2) + 128 * np.exp(-((t - .86) / .2) ** 2); p = np.cumsum(f) / SR; x = np.exp(-((p % 1) * 7)) - .14 + .5 * np.exp(-((p * .5 % 1) * 12))
x = np.tanh(2.2 * (x + .1 * rng.standard_normal(len(t)))); z = bp(x, 70, 1500) + .3 * bp(x, 1500, 4200); z *= np.minimum(1, t / .03) * np.minimum(1, (1.35 - t) / .35) * (.45 + .55 * (f - 58) / 128); sf.write(sys.argv[1] + '/vroom.wav', z / np.abs(z).max() * .75, SR)
# many far roads: soft low noise that swells
t = np.arange(int(1.9 * SR)) / SR; n = bp(rng.standard_normal(len(t)), 90, 420); z = n * 1.4 + .16 * np.sin(2 * np.pi * 110 * t) + .1 * np.sin(2 * np.pi * 164.8 * t); z *= np.sin(np.pi * t / 1.9) ** 1.1 * (1 + .2 * np.sin(2 * np.pi * 1.7 * t)); sf.write(sys.argv[1] + '/hum.wav', z / np.abs(z).max() * .6, SR)
t = np.arange(int(.42 * SR)) / SR; f = 190 + 330 * (1 - np.exp(-t * 9)) + 46 * np.sin(2 * np.pi * 19 * t) * np.exp(-t * 5); p = 2 * np.pi * np.cumsum(f) / SR
b = (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.minimum(1, t / .004) * np.exp(-t * 7.5); sf.write(sys.argv[1] + '/boing.wav', b / np.abs(b).max() * .7, SR)
