#!/usr/bin/env python3
"""Malaysian ringback tone (425 Hz, 0.4 s on, 0.2 off, 0.4 on), made here so there is nothing to license."""
import subprocess
from pathlib import Path
import numpy as np
SR = 48000
t = np.arange(int(SR * .4)) / SR
on = np.sin(2 * np.pi * 425 * t) * (.75 + .25 * np.sin(2 * np.pi * 50 * t)) * np.clip(np.minimum(t, .4 - t) / .01, 0, 1)
a = np.concatenate([on, np.zeros(int(SR * .2)), on]).astype("<f4") * .8
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", str(Path(__file__).resolve().parent.parent / "assets/sfx/ringback.ogg")], input=a.tobytes(), check=True)
