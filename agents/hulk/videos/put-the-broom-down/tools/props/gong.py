"""A small gong, synthesised: partials that do not line up, the high ones bloom late and die first. Usage: gong.py <out.wav>"""
import sys, numpy as np, soundfile as sf
sr = 44100; t = np.arange(int(sr * 2.6)) / sr; rng = np.random.default_rng(8); y = np.zeros_like(t)
for k, f in enumerate([98, 147, 196, 233, 294, 349, 415, 523, 587, 698, 831, 988, 1175, 1480, 1865, 2350]):
    f *= 1 + rng.uniform(-.018, .018); y += (1 / (1 + k * .32)) * (1 - np.exp(-t * (60 if k < 5 else 14))) * np.exp(-t * (1.3 + k * .26)) * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * (1 + .12 * np.sin(2 * np.pi * rng.uniform(3, 7) * t))
y += .5 * np.exp(-t * 60) * rng.normal(size=t.size) * .4
y *= np.minimum(1, (t[-1] - t) / .3); sf.write(sys.argv[1], .8 * y / np.abs(y).max(), sr)
