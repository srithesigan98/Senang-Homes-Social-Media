# This pool is falling off the building

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 15 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

36.5 s (18 bars of music), loops into its first frame.

**The cast: the water drops.** They ride over the edge like a slide, get caught, and take the pump back up. The pump has a face and falls asleep.

- **Hook (0-2 s):** "This pool is falling off the building." On screen from frame 0: THIS POOL IS FALLING OFF
- **Open loop:** why is it not empty by now?
- **Second loop:** what happens when ten friends jump in?
- **Close:** a gutter, a tank and a pump, round and round. No pump, no trick
- **What the buyer takes away:** at a viewing, walk to the edge: is the water still running?
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This pool is falling off the building. All day long. | THIS POOL IS FALLING OFF, ALL DAY LONG | Water pours down the side of a condo, the goose floats near the edge |
| vo02 | On purpose. One side is built a few millimetres lower than the water. | ON PURPOSE, ONE SIDE IS A FEW MM LOWER | The pool cut open, the low wall up close: 2 TO 6 MM |
| vo03 | So the water slips over. And your eyes can't find the wall. | THE WATER SLIPS OVER, YOUR EYES CAN'T FIND THE WALL | The wall disappears between the pool and the city |
| vo04 | But look below. There's a gutter, waiting to catch it. | BUT LOOK BELOW, A GUTTER CATCHES IT | A gutter with eyes, catching drops |
| vo05 | The water goes into a hidden tank, and a pump sends it back. Round and round. | INTO A HIDDEN TANK, A PUMP SENDS IT BACK, ROUND AND ROUND | Pool, gutter, tank, pump and pipe as one loop |
| vo06 | Ten friends jump in? Splash. The extra water goes over too. So the tank keeps some room. | 10 FRIENDS JUMP IN? SPLASH! EXTRA WATER GOES OVER TOO, THE TANK KEEPS ROOM | Ten birds land, the tank rises, a marked space is left at the top |
| vo07 | And if the pump stops, the water drops. And the wall comes back. | PUMP STOPS? WATER DROPS, THE WALL COMES BACK | The pump sleeps, the wall shows its face |
| vo08 | So at a viewing, walk to the edge. Is the water still running? | AT THE VIEWING WALK TO THE EDGE, IS THE WATER STILL RUNNING? | The birds at the edge, two question-mark panels below turn over: water running, or dry |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The splash and the spring come from `tools/sfx.py`.

## Where each claim comes from

| Claim | Source |
|---|---|
| The edge sits 2 to 6 mm (a sixteenth to a quarter of an inch) below the water; the water spills into a catch basin and is pumped back | [Wikipedia, Infinity pool](https://en.wikipedia.org/wiki/Infinity_pool), opened; that section gives no reference of its own |
| A hidden balance tank, with room for the water swimmers push over; the look only works while the pump runs | [Compass Pools](https://www.compass-pools.co.uk/learning-centre/faqs/how-do-infinity-pools-work/), a pool builder, search results, **not opened** |

**On screen for honesty:** "A sixteenth to a quarter of an inch, says Wikipedia." and "Dry? Ask what hours the pump runs."
**Not claimed:** that a dry edge means a badly run building. Some run the pump only at certain hours, so the film says ask.
**Weakest fact:** the millimetres. Designs vary.
