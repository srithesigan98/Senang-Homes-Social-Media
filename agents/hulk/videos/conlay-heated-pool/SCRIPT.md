# This pool has a heater. In Kuala Lumpur.

**Status: built 2 Jan 2027.** Posts on 28 April 2027. The owner approved the script on the adminaccess page on 2 Jan 2027, so it goes on the calendar as `ready`.

**Type:** project promotion, **The Conlay**. **Style:** paper cut, as the owner asked for project films on 27 Dec 2026. Film 5 of round 1 in [`NEXT_10.md`](../NEXT_10.md). World, characters and copy are our own. Logo top right for the whole video.

48 s (24 bars of music), loops into its first frame.

**The cast:** a pool in a woolly hat, a sun that sweats, an ice kacang that does not make it, an auntie with curlers and the air-con remote, a concierge who melts, the station with the moustache, drops with suitcases, a swimmer with a duck, a moon, a hand with a towel.

- **Hook (0-2 s):** "This pool has a heater." On screen from frame 0, with the pool already shivering under the sun. The heater drops in on the word
- **Open loop:** who is cold? Three suspects, each with one fact about the project. **Close (25 s):** the pool
- **Second loop:** it shivers all night and nobody brings a towel. **Close (41 s):** somebody does, and it is the scarf of the first picture
- **CTA:** Comment CONLAY to see it, and follow senanghomes

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This pool has a heater. In Kuala Lumpur. | THIS POOL HAS A HEATER. IN KL. | A shivering pool on a tower, hat and scarf, a huge sun above it. A heater lands next to it |
| vo02 | Outside, it's thirty three degrees. The ice kacang is already soup. | 33°C. RIP, ICE KACANG. | A tall ice kacang sinks into its bowl and pulls the little flag down |
| vo03 | So who is cold? Let's ask around, at The Conlay. | WHO IS COLD AT THE CONLAY? | The tower unfolds, a magnifying glass slides down it, window by window |
| vo04 | Four hundred and ninety one homes. Somebody's auntie, maybe? | 491 HOMES. SUSPECT 1: AUNTIE | One window opens. An auntie holds the air-con remote to her chest and shakes her head |
| vo05 | The concierge? No. The concierge is in a suit, and melting. | SUSPECT 2: THE CONCIERGE | The paper suit goes limp over the desk, still smiling |
| vo06 | The station with the moustache? It's only three hundred metres away. But no, it has a cap. | SUSPECT 3: MRT CONLAY, ABOUT 300 M | The station from the film of the day before lifts its cap and puts it back |
| vo07 | It's the pool. The pool is cold. | IT'S THE POOL. | The magnifying glass stops. The pool's teeth chatter, a row of little tiles |
| vo08 | A pool is always drying, a little at a time. And the water that leaves takes heat with it. | THE WATER LEAVES. THE HEAT GOES TOO. | Drops with legs carry suitcases marked HEAT along the rim and float off |
| vo09 | You know the feeling. You climb out, wet, and you shiver. In the tropics. | YOU, EVERY TIME. | A swimmer in goggles shivers under the sun and hugs a rubber duck |
| vo10 | The pool does that all night. And nobody brings it a towel. | ALL NIGHT. NO TOWEL. | The city lights go out one by one. The pool reaches for a towel on a chair |
| vo11 | It's finished, and it's freehold. Comment CONLAY to see it, and follow senanghomes, for more information like this. | FINISHED. FREEHOLD. COMMENT "CONLAY". FOLLOW SENANGHOMES | A hand brings the towel, the pool wears it as a scarf, a comment is typed, and we are back at the first picture |

**Small print in the film:** "The building here is only a drawing." / "General science, not a statement by the developer." / "Details: our project page, read 29 Dec 2026."

**Voice:** Kokoro `bm_george` at 1.2, with our own notes on how to say Senang, Conlay and kacang (`tools/say.tsv`).

## Where the facts come from

| Fact | Source |
|---|---|
| Heated infinity pool. Concierge, housekeeping and valet services. 491 units, freehold, commercial title, completed. Six layouts, 743 to 1,335 sq ft. About 250 to 310 m from MRT Conlay | https://senanghomes.com/projects/the-conlay/ (read 29 Dec 2026 and again 2 Jan 2027) |
| Water that evaporates takes heat from the water it leaves | https://en.wikipedia.org/wiki/Evaporation (read 29 Dec 2026) |
| Evaporation is by far the largest way a pool loses heat | US Department of Energy, https://www.energy.gov/node/1266136 (read in search results only) |
| Daily highs in KL sit between 32 and 35 degrees | https://en.wikipedia.org/wiki/Kuala_Lumpur, climate section (read 29 Dec 2026) |

**Drawn, not known:** the tower, its height and colours, the pool, the windows, the front desk, the distance on the ground.

**Left out on purpose:** why the developer heats the pool (nobody has told us), how warm it is, which floors the pools are on (sales pages say 11 and 36, seen in search results only), prices and instalments.

## Rebuild

`tools/tts.py` (voice), `tools/align.py` (word times), `tools/music.py` (tune), `tools/build.py` (joins it all), then `hyperframes render -q looks` and a second encode with x264 (crf 24, maxrate 9M), because paper grain makes big files.
