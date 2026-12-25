#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Times are read from `Q` in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; c = lambda f, t, v: C.append([f, round(t, 2), v]); S = (R / "assets/lib/stage.js").read_text()
q = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", S).group(1)); arr = lambda k: [float(x) for x in re.search(rf"\b{k}: \[([\d., ]+)\]", S).group(1).split(",")]
# the hatch
c("pop.mp3", 2.14, .16); c("whoosh-short.mp3", q("push") - .36, .24); c("hatch.wav", q("push") - .02, .5); c("whistle.wav", q("push") + .32, .26)
c("boing.wav", q("land") - .02, .44); c("paper-flip.mp3", 4.06, .3); c("ticks.wav", 4.98, .3); c("paper-flip.mp3", 5.88, .28)
# valve, fans, off
c("tear1.wav", 7.58, .2); c("valve.wav", q("open") - .04, .55); c("whoosh-short.mp3", 8.58, .2); c("fans.wav", 8.5, .3)
for a in arr("blow"): c("whoosh-short.mp3", a, .2)
c("fwoop.wav", q("go") - .02, .6); c("pipe.wav", q("go") + .04, .24); c("paper-flip.mp3", 9.88, .26)
for i, a in enumerate(arr("honk")): c(f"honk{i + 1}.wav", a, (.13, .13, .15)[i])
# up the neck, into the box
for i, a in enumerate(arr("plop")): c(f"plop{i + 1}.wav", a - .08, .26)
c("plop5.wav", q("dive") - .1, .34); c("lid.wav", q("lid") - .02, .34); c("beep.wav", 13.04, .15); c("paper-flip.mp3", 13.38, .3); c("thump.wav", q("hitch"), .34); c("lorry.wav", q("leave") - .05, .36); c("tear2.wav", 14.18, .24); c("whoosh-cinematic.mp3", 14.4, .24)
# Sweden
c("wind.wav", 14.9, .22); c("sleigh.wav", 15.12, .16); c("paper-flip.mp3", 15.08, .28); c("pop.mp3", q("wool"), .24); c("paper-flip.mp3", 16.28, .26); c("thump.wav", q("year") + .14, .3); c("tear3.wav", q("year"), .28); c("whoosh-cinematic.mp3", 18.42, .22)
# the homes and the bins
c("whoosh-short.mp3", q("rise"), .24); c("thump.wav", 19.36, .3); c("count.wav", q("count"), .22); c("ding.wav", 21.52, .24); c("paper-flip.mp3", 22.18, .26); c("bins.wav", q("bins") + .02, .36)
c("tear2.wav", 23.62, .34); c("thump.wav", 23.78, .36); c("pop.mp3", q("dance"), .28); c("paper-flip.mp3", 24.54, .24); c("slurp.wav", q("slurp") - .02, .34); c("whoosh-short.mp3", 27.04, .26)
# the lobby
c("harp.wav", 27.5, .3); c("harp.wav", 28.42, .22); c("paper-flip.mp3", 29.16, .28); c("shove.wav", q("shove") - .02, .5); c("tear1.wav", 29.54, .26); c("flies.wav", 29.86, .2)
c("tear3.wav", q("answer"), .3); c("tape.wav", 30.94, .34); c("ding.wav", 31.06, .3); c("shove.wav", q("answer") + .26, .26); c("thump.wav", 31.4, .3); c("fwoop.wav", 31.86, .3)
# the ask, and the loop
c("whoosh-short.mp3", 32.58, .28); c("tear2.wav", 32.6, .26); c("thump.wav", 33.2, .34); c("pop.mp3", 33.2, .26); c("paper-flip.mp3", 33.58, .24); c("thump.wav", 34.88, .26); c("whoosh-short.mp3", 36.06, .26)
c("snore.wav", 36.52, .26); c("helmet.wav", q("helmet") - .02, .55); c("whoosh-short.mp3", q("helmet") + .1, .16)
for i in range(3): c("paper-flip.mp3", 37.42 + i * .22, .26)
C.sort(key=lambda x: x[1]); (R / "tools/cues.json").write_text(json.dumps(C)); print(len(C), "cues")
