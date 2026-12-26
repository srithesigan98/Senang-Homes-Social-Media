#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Times are read from `Q` in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; c = lambda f, t, v: C.append([f, round(t, 2), v]); S = (R / "assets/lib/stage.js").read_text()
q = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", S).group(1)); arr = lambda k: [float(x) for x in re.search(rf"\b{k}: \[([\d., ]+)\]", S).group(1).split(",")]
# the door, the bridge
c("walk.wav", .42, .3); c("whoosh-short.mp3", .3, .2); c("tear1.wav", 2.3, .14); c("thump.wav", 2.5, .16); c("paper-flip.mp3", 3.44, .22); c("paper-flip.mp3", 4.2, .2)
c("tape.wav", 3.5, .24); c("honk1.wav", 4.0, .22); c("honk2.wav", 5.1, .16); c("honk3.wav", 7.05, .15); c("ratchet.wav", q("tape"), .26); c("ding.wav", q("metres"), .28)
c("paper-flip.mp3", 6.7, .24); c("paper-flip.mp3", 7.68, .22); c("walk2.wav", 7.55, .24); c("paper-flip.mp3", 8.72, .2); c("sign.wav", q("sentral") - .2, .5)
# wheels, wings, a goodbye
c("whoosh-short.mp3", 10.82, .22); c("paper-flip.mp3", 11.0, .22); c("whoosh-short.mp3", q("hop") - .04, .24); c("wheels.wav", q("wheels"), .42); c("paper-flip.mp3", 11.56, .2); c("wings.wav", q("wings") + .22, .3); c("thump.wav", 12.44, .14)
c("boing.wav", q("bump") - .02, .4); c("paper-flip.mp3", 13.42, .2); c("paper-flip.mp3", 14.06, .2); c("belt.wav", q("belt") - .1, .34); c("byebye.wav", q("bye"), .34); c("pop.mp3", q("bye"), .24); c("tear3.wav", 15.0, .2); c("flaps.wav", q("flap") - .1, .5)
# the train, the plane
c("whoosh-cinematic.mp3", q("pan") + .16, .26); c("horn.wav", 16.36, .22); c("ekspres.wav", 16.4, .28); c("paper-flip.mp3", 16.42, .2); c("snore.wav", 17.05, .24); c("snore.wav", 18.2, .2); c("ding.wav", 17.95, .2); c("tear1.wav", 18.3, .2)
c("whoosh-short.mp3", q("off") - .1, .26); c("jet.wav", q("off") - .02, .34); c("thump.wav", 19.5, .3); c("paper-flip.mp3", 20.16, .22); c("fall.wav", q("jump") - .02, .32); c("land.wav", q("land") - .01, .6)
for i in range(4): c("pop.mp3", q("land") + .12 + i * .09, .16)
c("tear2.wav", 22.88, .24); c("ooh.wav", q("look") + .1, .42); c("wan.wav", q("dip") + .28, .34)
# the condo
c("whoosh-short.mp3", q("wipe1") - .02, .28); c("tear3.wav", 24.36, .26); c("thump.wav", 24.5, .36); c("paper-flip.mp3", 24.6, .2); c("towers.wav", q("towers"), .55); c("whoosh-cinematic.mp3", q("towers") - .1, .24); c("lights.wav", q("count"), .2); c("ding.wav", q("counted"), .3); c("tear1.wav", 28.3, .2)
c("whoosh-cinematic.mp3", q("stamp") - .4, .24); c("stamp.wav", q("stamp") - .01, .62); c("whoosh-short.mp3", q("wipe2") - .02, .28)
# your turn
c("paper-flip.mp3", 30.1, .22); c("tear2.wav", 30.3, .12); c("thump.wav", 30.46, .12); c("whoosh-short.mp3", 31.5, .2); c("walk2.wav", 31.6, .17); c("watch.wav", q("march"), .22); c("paper-flip.mp3", 32.7, .22); c("tear3.wav", 33.54, .24); c("thump.wav", 33.68, .32)
c("whoosh-short.mp3", q("cta"), .28); c("tear2.wav", 34.76, .2); c("tear1.wav", 35.08, .28); c("thump.wav", 35.22, .36); c("paper-flip.mp3", 35.68, .22); c("thump.wav", 36.88, .3); c("whoosh-short.mp3", 37.84, .26)
# and round again
c("tick.wav", 38.5, .4); c("tick.wav", 39.04, .4); c("scratch.wav", q("shoes") + .47, .26); c("paper-flip.mp3", 40.14, .22); c("paper-flip.mp3", 40.27, .22)
C.sort(key=lambda x: x[1]); (R / "tools/cues.json").write_text(json.dumps(C)); print(len(C), "cues")
