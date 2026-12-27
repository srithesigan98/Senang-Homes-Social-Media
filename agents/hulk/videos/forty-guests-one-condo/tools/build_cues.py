#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Times are read from `Q` in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; c = lambda f, t, v: C.append([f, round(t, 2), v]); S = (R / "assets/lib/stage.js").read_text()
q = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", S).group(1)); arr = lambda k: [float(x) for x in re.search(rf"\b{k}: \[([\d., ]+)\]", S).group(1).split(",")]
# forty at the door, one stool
c("crowd.wav", .02, .3); c("whoosh-short.mp3", q("stool") - .2, .24); c("thump.wav", q("stool") + .02, .42); c("whoosh-short.mp3", q("wipe1") - .02, .26)
# eighty shoes
c("tear1.wav", 3.54, .2); c("shoes.wav", q("shoes") - .5, .46); c("count.wav", 4.2, .2); c("meow.wav", 5.86, .34); c("paper-flip.mp3", 4.58, .22); c("whoosh-short.mp3", q("lift") - .3, .18)
# the lift, five times
O, D = arr("open"), arr("shut"); c("ding.wav", O[0] - .14, .34); c("liftdoor.wav", O[0], .4); c("paper-flip.mp3", 6.7, .2)
for a, b in zip(O[1:], D): c("liftdoor.wav", b - .06, .32); c("pop.mp3", a + .02, .22)
c("potthud.wav", q("pot") + .02, .5); c("beep.wav", q("pot") + .5, .2); c("whoosh-short.mp3", q("wipe2") - .02, .26)
# the sums
c("paper-flip.mp3", 10.74, .22); c("tear2.wav", 11.08, .26); c("thump.wav", 11.22, .34); c("paper-riffle.mp3", q("mats") - .04, .32); c("tear3.wav", 13.18, .22); c("whoosh-short.mp3", q("mattress") - .3, .24); c("mattress.wav", q("mattress") - .01, .55); c("whoosh-short.mp3", q("wipe3") - .02, .24)
# uncle
c("bath.wav", q("tub"), .4); c("tear1.wav", 17.08, .22); c("pop.mp3", 17.2, .24); c("whoosh-short.mp3", q("wipe4") - .02, .24)
# two hands pull
c("paper-flip.mp3", 18.22, .2); c("whoosh-cinematic.mp3", q("grab") - .36, .24); c("thump.wav", q("grab"), .4); c("walls.wav", q("pull"), .55); c("cheer.wav", q("pull") + .62, .26); c("tear2.wav", 19.3, .28); c("paper-flip.mp3", 19.98, .22)
c("paper-flip.mp3", 21.18, .22); c("count.wav", 21.62, .26); c("ding.wav", 22.8, .24); c("paper-flip.mp3", 24.14, .2); c("tear3.wav", 24.28, .24); c("thump.wav", 24.42, .3)
c("whoosh-cinematic.mp3", q("tables") - .2, .2); c("tables.wav", q("tables") + .18, .46); c("pingpong.wav", q("tables") + .5, .36); c("tear1.wav", 26.92, .22); c("whoosh-short.mp3", q("wipe5") - .02, .26)
# a lift of your own
c("ding.wav", q("ding"), .4); c("liftdoor.wav", q("ding") + .1, .4); c("crowd.wav", q("ding") + .36, .16); c("shoes.wav", q("rack") - .02, .3); c("tear2.wav", 30.98, .22); c("whoosh-short.mp3", q("sheet"), .26)
# the keys, four pots
c("paper-flip.mp3", 32.34, .2); c("tape.wav", 32.78, .3); c("tear3.wav", 33.28, .24); c("thump.wav", 33.42, .3); c("paper-flip.mp3", 34.82, .2)
for f, a in (("fire", 34.96), ("smoke", 35.5), ("soup", 36.02), ("sparkle", 36.52)): c(f + ".wav", a, .4)
# the ask, and the door again
c("whoosh-short.mp3", q("cta"), .26); c("tear2.wav", 37.28, .2); c("tear1.wav", 37.58, .28); c("thump.wav", 37.72, .34); c("paper-flip.mp3", 38.2, .22); c("thump.wav", 39.42, .28); c("whoosh-short.mp3", q("back") - .06, .26)
for a in arr("knock")[::2]: c("knock.wav", a - .01, .46)
c("paper-flip.mp3", 40.84, .18); c("door.wav", q("door") - .02, .5); c("crowd.wav", q("door") + .12, .3); c("paper-flip.mp3", 42.34, .2); c("paper-flip.mp3", 42.5, .2)
C.sort(key=lambda x: x[1]); (R / "tools/cues.json").write_text(json.dumps(C)); print(len(C), "cues")
