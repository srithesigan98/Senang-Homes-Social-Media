#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Times are read from `Q` in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []; c = lambda f, t, v: C.append([f, round(t, 2), v]); S = (R / "assets/lib/stage.js").read_text()
q = lambda k: float(re.search(rf"\b{k}: ([\d.]+)", S).group(1)); arr = lambda k: [float(x) for x in re.search(rf"\b{k}: \[([\d., ]+)\]", S).group(1).split(",")]
# 110 doors
c("doors110.wav", q("all") - .02, .5); c("thump.wav", 1.2, .3); c("whoosh-cinematic.mp3", .95, .2); c("whoosh-short.mp3", q("wipe1") - .02, .26)
# door to door
K = arr("knock")
for a in K: c("knock.wav", a - .16, .34); c("open.wav", a + .04, .3)
c("pop.mp3", K[0] + .1, .24); c("ball.wav", K[2] + .1, .3); c("pop.mp3", K[2] + .1, .2); c("meow.wav", K[3] + .1, .34)
c("paper-flip.mp3", 3.0, .22); c("paper-flip.mp3", 4.18, .2); c("doorrun.wav", q("run"), .42); c("ding.wav", q("home"), .28); c("tear1.wav", 6.0, .2); c("whoosh-short.mp3", q("wipe2") - .02, .26)
# a thousand homes
c("paper-flip.mp3", 7.38, .24); c("winch.wav", q("climb") - .05, .3); c("tear2.wav", 8.72, .26); c("thump.wav", 8.84, .34); c("whoosh-cinematic.mp3", 9.0, .22)
c("crickets.wav", 10.1, .26); c("paper-flip.mp3", 10.14, .22); c("tear3.wav", 10.48, .22); c("snore.wav", 10.62, .24); c("box.wav", q("box") - .02, .55); c("paper-flip.mp3", 11.7, .2)
c("whoosh-cinematic.mp3", q("grab") - .34, .26); c("thump.wav", q("grab"), .4); c("crane.wav", q("lift"), .5)
# the tower, and the count
c("tear2.wav", 13.48, .32); c("thump.wav", 13.62, .38); c("paper-flip.mp3", 14.12, .24); c("whoosh-short.mp3", 15.36, .2); c("paper-flip.mp3", 15.6, .24); c("count.wav", q("doors"), .3); c("ding.wav", 17.74, .3); c("tear1.wav", 17.58, .2)
c("whoosh-short.mp3", 18.2, .24); c("pool.wav", q("roof"), .42); c("whoosh-short.mp3", 20.8, .22)
c("train.wav", q("train") - .45, .4); c("tear3.wav", 21.24, .26); c("paper-flip.mp3", 21.84, .22); c("whoosh-short.mp3", 22.92, .2); c("stake.wav", q("flag") - .02, .55)
c("tape.wav", 24.7, .32); c("whoosh-short.mp3", q("photo"), .24); c("thump.wav", 24.98, .34); c("whoosh-short.mp3", 26.02, .22); c("pop.mp3", q("mall") + .1, .3); c("paper-riffle.mp3", q("mall"), .3); c("tear2.wav", 27.92, .26); c("ding.wav", 28.1, .22)
# the ask, and the last door
c("whoosh-short.mp3", 29.14, .28); c("tear2.wav", 29.2, .22); c("tear3.wav", 29.76, .28); c("thump.wav", 29.92, .34); c("paper-flip.mp3", 30.3, .24); c("thump.wav", 31.5, .26); c("whoosh-short.mp3", 32.48, .26)
for i, a in enumerate(arr("one")): c(f"hammer{i + 1}.wav", a + .02, .46)
c("tear1.wav", 34.84, .22); c("keys.wav", q("key"), .36); c("paper-flip.mp3", 35.78, .22); c("lock.wav", q("turn"), .44); c("creak.wav", q("open") - .02, .3); c("whoosh-cinematic.mp3", q("open") + .02, .3); c("paper-flip.mp3", 36.6, .22); c("paper-flip.mp3", 36.76, .22)
C.sort(key=lambda x: x[1]); (R / "tools/cues.json").write_text(json.dumps(C)); print(len(C), "cues")
