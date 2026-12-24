#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Cuts, pins, levels and folds are read from stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; J = (R / "assets/lib/stage.js").read_text(); c = lambda f, t, v: C.append([f, round(t, 2), v])
num = lambda n: [float(x) for x in re.search(r"const %s = \[([\d., ]+)\]" % n, J).group(1).split(",")]; SNIP, PIN, FOLD = num("SNIP"), num("PIN"), num("FOLD"); LIGHT = float(re.search(r"LIGHT = ([\d.]+)", J).group(1))
# the hook: four cuts, four falling corners, eight pops
for i, t in enumerate(SNIP): c(f"snip{i % 3 + 1}.wav", t - (.20, .17, .23)[i % 3], .62); c(f"fall{i % 2 + 1}.wav", t + .04, (.3, .26, .2, .2)[i])
c("whoosh-short.mp3", 1.74, .2); c("pins.wav", PIN[0], .5); c("paper-flip.mp3", 2.12, .3); c("thump.wav", 2.73, .4)
c("paper-flip.mp3", 3.3, .5); c("paper-riffle.mp3", 3.36, .34); c("tape.wav", 3.94, .4); c("thump.wav", 4.0, .26); c("whoosh-short.mp3", 4.56, .28)
# one floor
c("whoosh-cinematic.mp3", 4.92, .26); c("paper-flip.mp3", 5.32, .5); c("thump.wav", 5.44, .2); c("nine.wav", 6.24, .34); c("thump.wav", 6.5, .18); c("homes.wav", 7.1, .34); c("thump.wav", 7.28, .26)
c("whoosh-short.mp3", 8.5, .26); c("paper-flip.mp3", 8.8, .34); c("pop.mp3", 9.46, .34); c("thump.wav", 9.56, .24); c("pop.mp3", 9.72, .38); c("breeze.wav", 9.98, .3); c("pop.mp3", 11.1, .14); c("pop.mp3", 11.8, .3)
# number nine
c("whoosh-short.mp3", 12.5, .26); c("thump.wav", 13.04, .28); c("pop.mp3", 12.64, .2); c("pop.mp3", 14.22, .26); c("latch.wav", 15.26, .4); c("creak.wav", 15.36, .24); c("thump.wav", 15.66, .28); c("ding.wav", 15.86, .16)
# the count
c("whoosh-cinematic.mp3", 16.3, .28); c("levels.wav", 16.98, .46); c("thump.wav", 19.32, .46); c("ding.wav", 19.0, .16); c("thump.wav", 20.16, .3); [c("pop.mp3", 20.28 + i * .14, .16) for i in range(3)]
# the pieces come back, and light up
c("whoosh-short.mp3", 21.36, .28); c("paper-flip.mp3", 21.62, .4); c("tear1.wav", 21.92, .34); c("paper-riffle.mp3", 22.0, .34); c("fold.wav", FOLD[0], .46); c("latch.wav", 23.36, .3); c("light.wav", LIGHT - .02, .6); c("thump.wav", 23.96, .22)
# the name, the facts, the ask
c("whoosh-short.mp3", 24.6, .22); c("paper-flip.mp3", 24.94, .44); c("paper-flip.mp3", 25.32, .36); c("thump.wav", 26.6, .28); c("paper-flip.mp3", 26.9, .4); c("tape.wav", 27.26, .34); c("train.wav", 27.7, .4); c("thump.wav", 29.38, .24)
c("whoosh-short.mp3", 30.42, .3); c("paper-flip.mp3", 30.66, .44); c("thump.wav", 31.14, .32); c("paper-flip.mp3", 31.36, .36); c("tape.wav", 31.46, .22); c("whoosh-short.mp3", 32.0, .3); c("paper-flip.mp3", 32.36, .4); c("paper-flip.mp3", 32.48, .4)
(R / "tools/cues.json").write_text("[" + ",\n ".join(json.dumps(x) for x in sorted(C, key=lambda x: x[1])) + "]\n"); print(len(C), "cues")
