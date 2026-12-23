#!/usr/bin/env python3
"""Takes a little air out of the pauses in vo02 so the line still fits its scene. Run once, right after tts.py, then run align.py."""
import sys
from pathlib import Path
import numpy as np, soundfile as sf
R = Path(__file__).resolve().parent.parent
CUTS = {"vo02": [(1.60, .18), (4.72, .15)]}  # (about where the pause is, seconds to take out)
for v, cuts in CUTS.items():
    p = R / f"assets/vo/{v}.wav"; a, sr = sf.read(p); m = np.abs(a if a.ndim == 1 else a.mean(1)); w = int(.02 * sr); e = np.convolve(m, np.ones(w) / w, "same")
    for t, d in sorted(cuts, reverse=True):
        n = int(d * sr); lo, hi = int((t - .3) * sr), int((t + .3) * sr)
        s = min(range(lo, hi - n, 60), key=lambda i: e[i:i + n].max())  # the quietest stretch near t
        print(v, f"cut {d}s at {s/sr:.2f}, loudest sample inside {m[s:s+n].max():.4f}")
        f = int(.006 * sr); r = np.linspace(1, 0, f); x = a[s:s + f] * r + a[s + n:s + n + f] * (1 - r); a = np.concatenate([a[:s], x, a[s + n + f:]])
    sf.write(p, a, sr)
