# Damansara used to be a harbour

**Status: built 24 Dec 2026, on the calendar for 31 January 2027** (owner approved the date on 25 Dec 2026).

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `ss2-secret-code`. World, characters and copy are our own. Logo top right for the whole video.

36 s (18 bars of music), loops into its first frame.

**One character: the name DAMANSARA.** It stands on a jetty in a captain's cap, grows, packs a suitcase, walks north and multiplies.

- **Hook (0-2 s):** "Damansara used to be a harbour." On screen from frame 0: DAMANSARA WAS A HARBOUR
- **Open loop:** how did a harbour end up as a name in PJ and KL?
- **Second loop:** where did the name go when it packed its bags?
- **Close:** it moved north and became more than twenty places, not all in the same city
- **What the buyer takes away:** when an ad only says "Damansara", ask which one
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Damansara used to be a harbour. With steamboats. | DAMANSARA WAS A HARBOUR | The name on a jetty, a paddle steamer with the goose, a crocodile below |
| vo02 | In the 1870s, the steamboats from Klang stopped here. They could go no further. | THE 1870s, then BOATS FROM KLANG HAD TO STOP HERE | A LAST STOP board. Below, the line from KLANG ends in a cross before KL |
| vo03 | So a road was cut to KL. They called it Damansara Road. | SO THEY CUT A ROAD TO KL, then ITS NAME? | The hornbill cuts through the trees, milestones count to 15.5 miles |
| vo04 | And old Damansara was huge. Shah Alam, Subang Jaya, even Sunway. | OLD DAMANSARA WAS HUGE | A map. The name swells, the border opens, three towns pop up |
| vo05 | Then the name packed its bags, and moved north. | THE NAME PACKED ITS BAGS, then AND MOVED NORTH | It shrinks, picks up a suitcase and walks up the map to a compass |
| vo06 | And it multiplied. Jaya. Utama. Kota. Ara. Mutiara. More than twenty. | IT MULTIPLIED, then MORE THAN 20 | Eyes in the dark. The name bursts into five, then eleven more light up |
| vo07 | Most are in PJ. But Damansara Heights? That's KL. | MOST ARE IN PJ, then BUT HEIGHTS? THAT'S KL | A split screen, a hill with HEIGHTS on it, a lost goose and falling letters |
| vo08 | So when an ad just says Damansara, ask. Which one? | THE AD SAYS, then ASK: WHICH ONE? | A sale board that only says DAMANSARA. Five map pins jump up |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the jetty: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `ss2-secret-code`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The horn and the splash come from `tools/sfx.py`.

## Where each claim comes from

Opened and read on 24 Dec 2026.

| Claim | Source |
|---|---|
| A small harbour settlement near the mouth of the Damansara River, the last stop for steamboats from Klang in the mid-1870s | [Wikipedia, Damansara, Selangor](https://en.wikipedia.org/wiki/Damansara,_Selangor) |
| Steamboats could only go up to Damansara; the road from there became Damansara Road, 15.5 miles, ending at Brickfields | [Wikipedia, Jalan Damansara](https://en.wikipedia.org/wiki/Jalan_Damansara) |
| The old sub-district (mukim) covered Shah Alam, Subang Jaya and Bandar Sunway | [Wikipedia, Damansara, Selangor](https://en.wikipedia.org/wiki/Damansara,_Selangor) |
| The name later shifted north, and 20 or more townships carry it. All 16 names shown are on that page's list | same page |
| Damansara Heights (Bukit Damansara) is in KL | [Wikipedia, Bukit Damansara](https://en.wikipedia.org/wiki/Bukit_Damansara) |

**Not claimed:** where the name comes from. A popular story says a clerk misspelled it; the page above says that is unlikely, because the spelling is older than the story.
**Weakest fact:** it all rests on Wikipedia pages, which cite old maps, diaries and newspapers we did not open. The map in the film is a cartoon, not to scale.
