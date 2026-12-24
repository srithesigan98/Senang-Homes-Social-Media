#!/usr/bin/env python3
"""Writes tools/cues.json: [file, start, volume]. Page tears are read from `seqs` in build.py and rallies from RALLY in stage.js, so sound and picture cannot drift apart."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent; C = []
c = lambda f, t, v: C.append([f, round(t, 2), v])
B = (R / "tools/build.py").read_text(); S = (R / "assets/lib/stage.js").read_text(); SEQ = json.loads(re.search(r"seqs = (\[.*\])", B).group(1).replace("(", "[").replace(")", "]"))
k = 0
for a, b, t0, t1 in SEQ:
    n = b - a; ts = [t0 + (t1 - t0) * (i + 1) / n for i in range(n)]; last = -1
    for t in ts:
        if t - last >= .085 or t is ts[-1]: c(f"tear{k % 3 + 1}.wav", t, .34 if (t1 - t0) / n > .15 else .24); last = t; k += 1
# hook
c("paper-riffle.mp3", .0, .5); c("crane.wav", .5, .3); c("whoosh-short.mp3", 2.08, .24); c("paper-flip.mp3", 2.4, .6); c("tape.wav", 2.9, .3); c("crane.wav", 2.72, .34); c("whoosh-cinematic.mp3", 2.98, .24); c("thump.wav", 3.34, .4); c("thump.wav", 3.56, .22)
c("stickers.wav", 3.46, .38); c("whoosh-short.mp3", 4.02, .16); c("thump.wav", 4.36, .26); c("pop.mp3", 5.0, .4); c("thump.wav", 5.5, .4); c("latch.wav", 5.52, .3); c("pop.mp3", 6.7, .34); c("ding.wav", 6.76, .16); c("whoosh-cinematic.mp3", 7.3, .28)
# the rooms: a label for each, then its own noise
for t in (8.86, 11.12, 14.04, 16.24, 19.08, 21.68): c("thump.wav", t, .2)
c("click-soft.mp3", 8.86, .7); c("pop.mp3", 9.28, .24); c("woof.wav", 9.3, .34); c("whoosh-short.mp3", 10.56, .26)
c("blower.wav", 12.02, .3); c("pop.mp3", 12.4, .32); c("paper-riffle.mp3", 12.46, .3); c("thump.wav", 12.62, .2); c("whoosh-short.mp3", 13.36, .26)
c("whoosh-short.mp3", 14.4, .28); c("keys.wav", 14.42, .14); c("thump.wav", 15.16, .18); c("whoosh-short.mp3", 15.6, .28)
RL = json.loads(re.search(r"const RALLY = (\[.*\]);", S).group(1)); [c("pock.wav", t, v) for (t, *_), v in zip(RL[:4], (.42, .36, .38, .34))]; c("bonk.wav", RL[4][0], .24); c("pop.mp3", 17.82, .34); c("pock.wav", RL[5][0], .14); c("whoosh-short.mp3", 18.42, .26)
c("splash.wav", 18.82, .3); c("paper-flip.mp3", 20.1, .5); c("whoosh-short.mp3", 21.02, .24); c("bubble.wav", 21.52, .42)
# New Year in the lift, then three left
c("latch.wav", 22.84, .3); c("whoosh-cinematic.mp3", 23.0, .26); c("thump.wav", 24.8, .22)
A = [float(x) for x in re.findall(r", \d, (2[456]\.[\d]+|2[456])\]", S[S.index("const works = [["):S.index("].map(([x, y, k, a], i)")])]; assert len(A) == 9, A
for i, t in enumerate(A): c(f"firework{i % 3 + 1}.wav", t - .24, (.2, .16, .2, .22, .22, .18, .16, .14, .12)[i])
c("ding.wav", 25.66, .3); [c("pop.mp3", t - .03, v) for t, v in ((26.22, .3), (26.34, .34), (26.46, .4))]; c("ding.wav", 27.98, .14); c("thump.wav", 28.1, .2)
# the name, the facts, the ask
c("whoosh-cinematic.mp3", 30.1, .24); c("whoosh-short.mp3", 30.62, .24); c("whoosh-short.mp3", 30.78, .2); c("paper-flip.mp3", 31.82, .55); c("paper-flip.mp3", 32.46, .5); c("tape.wav", 32.84, .4); c("thump.wav", 33.98, .34); c("keys.wav", 34.04, .34)
c("whoosh-short.mp3", 35.54, .3); c("paper-flip.mp3", 35.8, .5); c("thump.wav", 36.32, .3); c("receipt.wav", 36.42, .34); c("pop.mp3", 36.6, .24); c("woof.wav", 37.5, .26); c("whoosh-short.mp3", 37.94, .3)
for t in (38.2, 38.3, 38.4): c("paper-flip.mp3", t, .4)
(R / "tools/cues.json").write_text("[" + ",\n ".join(json.dumps(x) for x in sorted(C, key=lambda x: x[1])) + "]\n"); print(len(C), "cues")
