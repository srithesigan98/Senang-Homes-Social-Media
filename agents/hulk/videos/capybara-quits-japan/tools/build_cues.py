#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Times are read from `Q` in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; c = lambda f, t, v: C.append([f, round(t, 2), v]); S = (R / "assets/lib/stage.js").read_text()
q = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", S).group(1))
# he quits
c("spring.wav", 0, .3); c("paper-flip.mp3", 1.4, .16); c("slap.wav", q("quit") + .02, .3); c("splash.wav", q("japan") + .1, .34); c("thump.wav", 2.04, .16)
# the job
c("sign.wav", q("job") + .0, .28); c("snort.wav", 3.12, .3); c("plunk.wav", q("sit") - .08, .16); c("spring.wav", 3.6, .1); c("thump.wav", 3.94, .1); c("whoosh-short.mp3", 4.56, .1); c("heads.wav", q("eleven") + .04, .17); c("whoosh-short.mp3", q("wipe1") - .02, .28)
# Kuala Lumpur
c("feet.wav", 6.1, .2); c("paper-flip.mp3", 6.2, .16); c("city.wav", q("kl") - .06, .15); c("thump.wav", 8.66, .14); c("snort.wav", 8.98, .22)
# the plans
c("paper-riffle.mp3", q("plans") + .02, .26); c("paper-flip.mp3", 9.74, .12); c("whoosh-short.mp3", q("onsen") - .06, .24); c("drawer.wav", q("open") - .04, .34); c("whoosh-cinematic.mp3", 11.3, .16)
# thirty eight
c("spring.wav", q("r1"), .34); c("warm.wav", q("deg") + .12, .22); c("ding.wav", q("deg") + .76, .2); c("snort.wav", 13.02, .22); c("tape.wav", q("book") + .02, .14); c("spring.wav", 13.6, .2); c("whoosh-short.mp3", q("r2") - .06, .24)
# three
c("cubes.wav", 15.4, .26); c("cold.wav", q("ice") - .3, .2); c("eep.wav", q("brr") + .06, .36); c("splash.wav", q("brr") + .02, .22); c("freeze.wav", q("brr") + .68, .36); c("teeth.wav", 17.5, .22); c("four.wav", q("all") - .04, .28); c("whoosh-short.mp3", q("r3") - .06, .22)
# ninety, salt, soup
c("hot.wav", 19.32, .22); c("sizzle.wav", 19.6, .14); c("whoosh-short.mp3", q("r4") - .16, .14); c("salt.wav", q("salt"), .22); c("whoosh-short.mp3", q("soup") - .14, .14); c("spring.wav", 21.8, .1); c("spoon.wav", q("boom") + .16, .22); c("whoosh-short.mp3", q("wipe2") - .02, .28)
# Beverly
c("tear3.wav", 23.2, .22); c("thump.wav", 23.36, .32); c("paper-riffle.mp3", 23.52, .18); c("paper-flip.mp3", 24.58, .16); c("whoosh-short.mp3", q("free") - .06, .24); c("thump.wav", 25.9, .22); c("measure.wav", 26.1, .24); c("feet2.wav", 26.3, .22); c("paper-flip.mp3", 27.28, .12); c("ding.wav", 27.72, .16); c("whoosh-short.mp3", q("wipe3") - .02, .28)
# the wait, the bucket
c("years.wav", q("due") - .1, .34); c("stamp.wav", q("y32") + .02, .24); c("whoosh-short.mp3", q("wait") - .2, .2); c("snort.wav", 30.84, .24); c("bucket.wav", q("bucket") - .16, .46); c("pour.wav", q("pour") + .3, .32)
# fifteen months
c("paper-flip.mp3", 31.92, .14); c("tear1.wav", q("eq") - .2, .14); c("thump.wav", q("eq") + .06, .16); c("pages.wav", q("fift"), .3); c("lens.wav", q("he") - .02, .26); c("ding.wav", 35.62, .16)
c("whoosh-short.mp3", q("cta"), .28); c("tear2.wav", 36.0, .16); c("thump.wav", 36.3, .1); c("paper-riffle.mp3", 36.98, .18); c("thump.wav", 38.32, .22); c("whoosh-short.mp3", 39.56, .26)
# where did he go?
c("spring.wav", q("back") + .1, .26); c("paper-flip.mp3", 40.82, .14); c("snort.wav", 41.78, .2); c("splash.wav", q("rise") + .06, .3); c("paper-flip.mp3", 42.8, .16)
C.sort(key=lambda x: x[1]); (R / "tools/cues.json").write_text(json.dumps(C)); print(len(C), "cues")
