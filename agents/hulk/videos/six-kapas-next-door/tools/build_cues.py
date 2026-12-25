#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Times are read from `Q` in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; c = lambda f, t, v: C.append([f, round(t, 2), v]); S = (R / "assets/lib/stage.js").read_text()
q = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", S).group(1)); arr = lambda k: [float(x) for x in re.search(rf"\b{k}: \[([\d., ]+)\]", S).group(1).split(",")]
# the noise next door
c("drill.wav", 0, .17); c("karaoke.wav", 0, .2); c("drillup.wav", 36.35, .15)
# one: lifted out
c("whoosh-short.mp3", 1.86, .18); c("whoosh-cinematic.mp3", 2.36, .2); c("thump.wav", q("grab") - .06, .34); c("tear2.wav", q("grab") + .04, .5); c("whoosh-short.mp3", q("grab") + .5, .3); c("paper-flip.mp3", 2.74, .4); c("tear1.wav", 3.18, .2)
# two: flicked away
c("paper-flip.mp3", 4.0, .4); c("whoosh-short.mp3", q("flick") - .4, .26); c("thump.wav", q("flick") - .02, .42); c("latch.wav", q("flick"), .4); c("whoosh-short.mp3", q("flick") + .08, .34); c("tear3.wav", 4.7, .2)
# three: crumpled
c("paper-flip.mp3", 5.48, .36)
for i, a in enumerate(arr("scrape")): c(f"scrape{i + 1}.wav", a - .02, .3)
c("whoosh-short.mp3", 6.32, .22); c("crumple.wav", q("crumple") - .04, .6); c("tear1.wav", 6.92, .22); c("whoosh-short.mp3", q("toss"), .34); c("whoosh-short.mp3", 7.42, .16)
# upstairs
c("pop.mp3", q("boy") - .06, .24); c("marbles.wav", arr("marbles")[0], .34); c("thump.wav", 8.88, .3); c("whoosh-short.mp3", q("wag"), .22); c("whoosh-short.mp3", q("wagEnd"), .22)
# the corridor
c("paper-flip.mp3", 11.2, .4); c("paper-flip.mp3", 11.92, .4); c("pop.mp3", 11.44, .16); c("creak.wav", q("fold") - .04, .2); c("land.wav", q("fold") + .3, .3); c("boards.wav", q("keep") - .16, .5); c("thump.wav", 12.98, .3)
for t, v in ((13.24, .14), (13.4, .16), (13.52, .16), (13.62, .14)): c("pop.mp3", t, v)
# your own lobby
c("ding.wav", q("ding"), .34); c("whoosh-short.mp3", q("doors"), .2); c("paper-flip.mp3", 14.64, .36); c("thump.wav", 15.36, .24)
# somebody built it
c("whoosh-cinematic.mp3", 16.3, .22); c("paper-flip.mp3", 16.62, .36)
for i in range(5): c("land.wav", q("lids") + .11 + i * .14, .34 + .05 * i)
c("landbig.wav", q("built"), .6); c("thump.wav", q("built") + .02, .3)
for i in range(4): c("land.wav", 17.72 + i * .13, .16)
c("paper-riffle.mp3", q("hill"), .4); c("whoosh-short.mp3", 18.0, .2); c("paper-flip.mp3", 18.5, .34); c("paper-flip.mp3", 19.04, .4); c("whoosh-short.mp3", 19.72, .22)
c("paper-flip.mp3", 20.04, .36); c("count.wav", q("count"), .26); c("paper-riffle.mp3", q("drawers"), .5); c("latch.wav", q("drawers") + .1, .24); c("thump.wav", 22.16, .3); c("latch.wav", 23.02, .24)
# cotton
c("thump.wav", 24.24, .36); c("whoosh-short.mp3", 25.02, .26); c("paper-flip.mp3", 25.22, .34); c("tape.wav", 26.24, .24); c("whoosh-short.mp3", 26.66, .28); c("pop.mp3", 28.1, .42); c("pop.mp3", 28.17, .34); c("whoosh-short.mp3", 28.56, .24)
# the facts, then nothing
c("paper-flip.mp3", 29.18, .42); c("whoosh-short.mp3", 29.28, .22); c("tape.wav", 29.62, .3); c("thump.wav", 30.22, .34); c("whoosh-cinematic.mp3", q("open") - .1, .24); c("birds.wav", 31.42, .3)
# the ask, and back to bed
c("whoosh-short.mp3", 32.98, .3); c("paper-flip.mp3", 33.3, .4); c("thump.wav", 33.74, .34); c("pop.mp3", 33.66, .2); c("paper-flip.mp3", 34.08, .34); c("thump.wav", 35.3, .28); c("latch.wav", 35.3, .2); c("whoosh-short.mp3", 36.2, .3); c("paper-flip.mp3", 37.0, .36); c("paper-flip.mp3", 37.5, .36)
(R / "tools/cues.json").write_text("[" + ",\n ".join(json.dumps(x) for x in sorted(C, key=lambda x: x[1])) + "]\n"); print(len(C), "cues")
