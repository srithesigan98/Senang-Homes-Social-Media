# This mosquito lives on floor 21

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 12 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

32 s (16 bars of music), loops into its first frame.

**One character: the mosquito.** She wears sunglasses on a sunbed at a floor 21 window, and she keeps turning up.

- **Hook (0-2 s):** "This mosquito lives on floor 21." On screen from frame 0: THIS MOSQUITO LIVES ON FLOOR 21
- **Open loop:** what is she doing up there?
- **Second loop:** if she needs no swamp, where does she breed?
- **Close:** a plant tray, one week. So tip out the water every week
- **What the buyer takes away:** one thing to look for at a viewing: water on the balcony
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This mosquito lives on floor twenty one. | THIS MOSQUITO LIVES ON FLOOR 21 | The mosquito in sunglasses on a sunbed at the window of floor 21, the goose staring from the sofa |
| vo02 | Scientists went looking for the dengue mosquito, in nine high-rise homes. | SCIENTISTS WENT LOOKING, IN NINE HIGH-RISES | The hornbill checks nine buildings with a magnifying glass, each gets a number |
| vo03 | The busiest floors? The first three. | BUSIEST FLOORS? THE FIRST 3 | The bottom of the tower, full of mosquitoes |
| vo04 | Higher up, fewer. But not zero. Twenty one floors up, there she was. | HIGHER UP FEWER, BUT NOT ZERO, FLOOR 21 THERE SHE WAS | The camera rides up the tower to floor 21 |
| vo05 | And in one building, the top floor had the most. | IN ONE BUILDING THE TOP FLOOR HAD THE MOST | A disco on the top floor, quiet floors below |
| vo06 | She doesn't need a swamp. A plant tray will do. | SHE DOESN'T NEED A SWAMP, A PLANT TRAY WILL DO | A swamp above, a plant tray used as a pool below |
| vo07 | Egg to mosquito? About a week. So tip out the water, every week. | EGG TO MOSQUITO? ABOUT A WEEK, TIP IT OUT EVERY WEEK | Egg, wriggler, mosquito across a week of days, then the tray is tipped |
| vo08 | And at your next viewing, look down. Is there water on the balcony? | AT THE VIEWING LOOK DOWN, WATER ON THE BALCONY? | Goose and hornbill on a balcony with a puddle at their feet, the mosquito in it |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The buzz and the splash come from `tools/sfx.py`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Nine high-rise sites in KL, Selangor and Johor; most Aedes within the first three levels; found up to level 21 (61 to 63 m) | Ab Hamid and others, 2020, [Vertical Infestation Profile of Aedes in Selected Urban High-Rise Residences in Malaysia](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7557596/), search results, **not opened** |
| Fewer with height at eight of the nine sites; at one the top floor had the most | the same study, search results |
| The dengue mosquito breeds in very little water | [Wikipedia, Aedes albopictus](https://en.wikipedia.org/wiki/Aedes_albopictus), opened |
| Egg to adult in about 7 to 10 days; eggs stick to the container walls | [US CDC](https://www.cdc.gov/mosquitoes/about/life-cycle-of-aedes-mosquitoes.html), search results, **not opened** |

**On screen for honesty:** "Study of nine sites in KL, Selangor and Johor, 2020." and "7 to 10 days. Scrub the tray too: eggs stick to the sides."
**Not claimed:** that a high floor is as risky as a low one, how the mosquitoes got up there, or anything about dengue cases.
**A study that differs:** Lau and others (University of Malaya, 2013) found no significant difference between floors.
**Weakest fact:** the study was read through search results only.
