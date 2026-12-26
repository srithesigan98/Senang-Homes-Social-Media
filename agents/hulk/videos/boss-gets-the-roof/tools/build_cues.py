#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Times are read from `Q` in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; c = lambda f, t, v: C.append([f, round(t, 2), v]); S = (R / "assets/lib/stage.js").read_text()
q = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", S).group(1))
# the king of the roof
c("whoosh-cinematic.mp3", .45, .16); c("paper-flip.mp3", 1.38, .2); c("tear1.wav", 2.0, .16); c("thump.wav", 2.16, .3); c("whoosh-short.mp3", q("wipe1") - .02, .28)
# two kilos
c("paper-flip.mp3", 2.88, .2); c("tear2.wav", 3.3, .14); c("thump.wav", 3.5, .1); c("whoosh-short.mp3", 4.1, .2); c("paper-flip.mp3", 4.2, .1); c("scale.wav", q("weighs"), .26); c("thump.wav", 4.84, .24); c("yip1.wav", 5.08, .22)
# no, no, no. NO.
c("boing.wav", q("hopoff") - .14, .22); c("claws.wav", 5.4, .34)
for k, v in (("no1", .3), ("no2", .32), ("no3", .34)): c("sign.wav", q(k) - .2, v)
c("paper-flip.mp3", 6.3, .16); c("paper-flip.mp3", 6.74, .16); c("whoosh-cinematic.mp3", q("no") - .42, .24); c("stamp.wav", q("no") - .01, .5); c("whine.wav", 8.0, .3); c("whoosh-short.mp3", q("wipe2") - .02, .28)
# a park, lowered by hand
c("ropes.wav", 8.45, .32); c("paper-flip.mp3", 8.6, .18); c("paper-flip.mp3", 9.16, .18); c("land.wav", q("roof") - .01, .36); c("unbow.wav", q("roof") + .3, .22); c("yip.wav", 10.56, .22)
c("whoosh-cinematic.mp3", q("pull") - .04, .24); c("storeys.wav", 11.1, .34); c("ding.wav", 12.14, .24); c("swoop.wav", q("dive") - .1, .36); c("grass.wav", q("grass") + .02, .2); c("claws2.wav", 12.98, .24); c("hoop.wav", q("hoop") - .06, .3); c("tunnel.wav", q("tunnel") - .1, .34); c("yip1.wav", 14.38, .24); c("whoosh-short.mp3", q("down") - .06, .26)
# the button
c("paper-flip.mp3", 14.98, .18); c("jumps.wav", q("j0"), .42); c("paper-flip.mp3", 15.92, .1); c("tape.wav", 16.28, .16); c("thump.wav", 16.64, .2); c("steps.wav", q("human"), .32); c("paper-flip.mp3", 17.94, .18); c("leap.wav", q("held") - .24, .24); c("thump.wav", 18.94, .24); c("liftding.wav", q("press"), .42); c("doors.wav", q("open"), .32); c("whoosh-short.mp3", q("lift") - .16, .26)
# Talisa
c("tear3.wav", 20.24, .24); c("thump.wav", 20.38, .36); c("paper-riffle.mp3", 20.5, .2); c("paper-flip.mp3", 20.8, .2); c("swoop.wav", 22.02, .28); c("paper-flip.mp3", 22.54, .18); c("thump.wav", 22.98, .26); c("yip1.wav", 23.26, .2); c("drop.wav", q("drop") - .08, .36); c("swim.wav", q("pool") - .04, .36); c("paper-flip.mp3", 24.1, .16); c("thump.wav", 24.7, .24); c("whoosh-short.mp3", q("wipe3") - .02, .28)
# the long wait
c("site.wav", 25.46, .24); c("paper-riffle.mp3", 25.7, .24); c("paper-flip.mp3", 26.1, .18); c("stamp.wav", q("y28"), .2); c("beard.wav", q("beard"), .3); c("ever.wav", q("ever") - .02, .5); c("whoosh-short.mp3", q("wipe4") - .02, .28)
# the paperwork
c("tear2.wav", 30.06, .16); c("lens.wav", q("check") - .04, .34); c("slap.wav", q("lic") + .02, .42); c("tear1.wav", 31.5, .1); c("slap.wav", q("rules") + .02, .42); c("yip1.wav", 33.18, .2)
c("whoosh-short.mp3", q("cta"), .28); c("tear2.wav", 33.5, .18); c("tear1.wav", 33.8, .14); c("thump.wav", 33.9, .08); c("paper-flip.mp3", 34.48, .2); c("thump.wav", 35.68, .3); c("whoosh-short.mp3", 36.98, .26)
# somebody took his seat
c("paper-flip.mp3", 37.34, .18); c("thump.wav", 37.82, .18); c("mrrp.wav", q("stare") + .1, .24); c("leap.wav", q("swap") + .08, .34); c("thump.wav", q("seat"), .28); c("paper-flip.mp3", 39.0, .2); c("paper-flip.mp3", 39.12, .2); c("yip1.wav", 39.2, .16)
C.sort(key=lambda x: x[1]); (R / "tools/cues.json").write_text(json.dumps(C)); print(len(C), "cues")
