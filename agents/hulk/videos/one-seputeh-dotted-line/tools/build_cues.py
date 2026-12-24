#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. The snips are read from SNIP in stage.js, so sound and blades cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; FILM = 34.9; C = []
c = lambda f, t, v: C.append([f, round(t, 2), v])
SN = [float(x) for x in re.search(r"const SNIP = \[([^\]]+)\]", (R / "assets/lib/stage.js").read_text()).group(1).split(",")]
for i, t in enumerate(x for x in SN if -1.1 < x < 4.0):
    k = i % 3; a = t - (.20, .17, .23)[k]; c(f"snip{k + 1}.wav", a if t > 0 else a + FILM, .5 if t < 2 else .38)
c("whoosh-short.mp3", 3.86, .25); c("paper-riffle.mp3", 3.98, .7); c("thump.wav", 4.36, .32); c("click-soft.mp3", 4.68, .7)
for t in (5.5, 6.08, 6.88, 9.42, 10.08, 11.26, 11.63): c("pop.mp3", t - .05, .32)
c("pop.mp3", 7.27, .42); c("click-soft.mp3", 8.63, .7); c("whoosh-short.mp3", 8.4, .16)
c("whoosh-short.mp3", 12.32, .22); c("whoosh-short.mp3", 12.48, .22); c("keys.wav", 12.84, .4); c("creak.wav", 13.1, .4); c("creak.wav", 13.85, .4)
c("keys.wav", 14.6, .4); c("thump.wav", 14.76, .42); c("latch.wav", 14.92, .5); c("creak.wav", 15.02, .32); c("whoosh-cinematic.mp3", 14.85, .15)
c("pop.mp3", 15.9, .36); c("pop.mp3", 16.12, .36); c("pop.mp3", 17.28, .22); c("thump.wav", 17.54, .1); c("keys.wav", 17.86, .4)   # nothing loud on the word "dual-key"
c("latch.wav", 18.64, .5); c("creak.wav", 18.72, .26); c("pop.mp3", 18.86, .4); c("latch.wav", 19.47, .5); c("creak.wav", 19.55, .26); c("pop.mp3", 19.7, .4)
c("paper-flip.mp3", 20.44, .65); c("pop.mp3", 20.82, .36); c("whoosh-short.mp3", 21.66, .3)
c("paper-riffle.mp3", 22.12, .5); c("thump.wav", 22.5, .4); c("tape.wav", 22.58, .5); c("tape.wav", 22.78, .5); c("latch.wav", 23.28, .45); c("creak.wav", 23.36, .24)
for i in range(0, 13, 2): c("click-soft.mp3", 23.5 + i * .06, .3)
c("whoosh-short.mp3", 24.62, .3); c("thump.wav", 25.24, .28); c("pop.mp3", 26.64, .32); c("paper-flip.mp3", 27.35, .65); c("click-soft.mp3", 28.64, .8); c("keys.wav", 28.62, .32)
c("whoosh-short.mp3", 30.92, .3); c("pop.mp3", 31.1, .32); c("thump.wav", 31.78, .34); c("paper-flip.mp3", 31.95, .5); c("paper-flip.mp3", 32.2, .5); c("whoosh-short.mp3", 33.44, .3); c("paper-flip.mp3", 34.0, .5)
(R / "tools/cues.json").write_text("[" + ",\n ".join(json.dumps(x) for x in sorted(C, key=lambda x: x[1])) + "]\n"); print(len(C), "cues")
