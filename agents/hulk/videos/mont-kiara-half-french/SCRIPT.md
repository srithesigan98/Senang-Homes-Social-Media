# Mont Kiara is half French

42.8 s · 9:16 · 30 fps · flat-vector science-explainer look (picked by the owner as "Kurzgesagt look"; drawing kit grown from `count-the-lifts`) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** people looking at condos in Mont Kiara.
**Hook (0:00):** a road sign with a beret and a moustache. MONT KIARA IS HALF FRENCH.
**Turn:** there was nothing French there. It was a rubber estate.
**Close:** look behind the name, check the title. Comment "KIARA" for the list. Then "Follow Senang Homes for more info" (owner, 2026-12-24).

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Mont Kiara is half French. | The sign puts on a beret; the goose and the condos get one too |
| 0:02 | Mont is French for mountain. And Kiara comes from the hill next door. Bukit Kiara. | A mountain with a moustache, and the hill next door |
| 0:08 | So put Bukit Kiara through a French machine, and out comes, Mont Kiara. | Bukit Kiara goes into the French machine, Mont Kiara comes out |
| 0:13 | But there was nothing French here. This was a rubber estate. | Rubber trees, a tapper hornbill, a beret falls off a tree |
| 0:16 | In the early 1990s, a developer bought 100 acres of it, and changed the name. | 100 acres are fenced; the sign flips from RUBBER ESTATE to MONT KIARA |
| 0:22 | The first condo was finished in 1993. Then came all the others. | The first condo in 1993, then all the others |
| 0:27 | So when you buy a famous name, look behind it. Check the title. Is it freehold, or leasehold? | The billboard FAMOUS NAME swings open: the land title is behind it |
| 0:33 | We list 2 new condos there. Both freehold. Want the list? | Two projects from senanghomes.com with tenure and date |
| 0:38 | Follow Senang Homes for more info. | The title says FOLLOW SENANG HOMES FOR MORE INFO; a pointer taps Follow, under the comment sign |

To scale: nothing in this film is drawn to scale.

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| Early 1990s: a developer bought 100 acres of Segambut rubber estate and renamed it; first condo 1993 | [Wikipedia](https://en.wikipedia.org/wiki/Mont_Kiara), [NST](https://nst.com.my/amp/property/2018/11/427172/mont-kiara-extension-estates-high-end-haven), [EdgeProp](https://edgeprop.my/content/tale-two-enclaves) |
| Mont is French for mountain; Kiara is from Bukit Kiara next door | same |
| AOSIS: freehold, Q3 2029. The Minh: freehold, Q4 2027 | senanghomes.com listings, read 2026-12-24 |

Left out on purpose: The developer is not named. No price. The French machine is a joke about the name, not about the people who live there.
Before it posts: check that the two projects are still listed, with the same dates; set up the keyword KIARA in LinkDM.

## Rebuild
```bash
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`tools/film.py` holds the words, gaps and sounds. `assets/lib/world.js` is the whole film, written by hand; it reads its timing from `cues.js`.
rumble.ogg made here from filtered noise; the other sound effects are CC0 (Kenney, Freesound).
