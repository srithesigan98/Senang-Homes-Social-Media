# How does the crane get down?

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 17 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

37 s (18 bars of music), loops into its first frame.

**The cast: three cranes with faces, like Russian dolls.** The big yellow one panics on the roof, the blue one takes it apart, the green one takes the blue one apart.

- **Hook (0-2 s):** "There's a crane on this roof. How does it get down?" On screen from frame 0: HOW DOES THIS GET DOWN?
- **Open loop:** it does not fit in the lift and nothing on the ground can reach it
- **Second loop:** if a small crane takes down the big one, who takes down the small one?
- **Close:** an even smaller one, then people with spanners, then the lift
- **What the buyer takes away:** when the crane leaves your new condo, the inside still takes time
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | There's a crane on this roof. How does it get down? | HOW DOES THIS GET DOWN? | A worried crane on a tower, its hook dangling a long way above the houses |
| vo02 | It won't fit in the lift. And no crane on the ground can reach it. | IT WON'T FIT IN THE LIFT, NO CRANE BELOW CAN REACH IT | The crane bumps into a lift door: TOO BIG. Below, a lorry crane stretches and falls short |
| vo03 | So it does one last job. It lifts up a smaller crane. | ONE LAST JOB, IT LIFTS UP A SMALLER CRANE | The big crane pulls a small one up the side |
| vo04 | The small one takes the big one apart, and lowers it, piece by piece. | THE SMALL ONE UNDOES THE BIG ONE, PIECE BY PIECE | Arm, weights, cab and mast go down on hooks. The cab waves |
| vo05 | Then comes an even smaller one. And it does the same again. | THEN AN EVEN SMALLER ONE, THE SAME AGAIN | The same scene, one size down and twice as fast |
| vo06 | The last one is so small, people take it apart by hand. And down it goes, inside the building. | THE LAST ONE IS SO SMALL, TAKEN APART BY HAND, DOWN IT GOES INSIDE | Hornbill and goose with spanners, then the lift goes down past the flats |
| vo07 | That's how the tallest towers say goodbye to their cranes. | THE TALLEST TOWERS SAY GOODBYE | Three towers wave, three lorries drive the cranes home |
| vo08 | So when the crane leaves your new condo, smile. But don't pack yet. The inside still takes time. | CRANE GONE? SMILE, BUT DON'T PACK YET, THE INSIDE TAKES TIME | The goose has packed already: WAIT. Below, painting, tiling, wiring and a door |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The clank and the spring come from `tools/sfx.py`.

## Where each claim comes from

| Claim | Source |
|---|---|
| On very tall towers a smaller crane or derrick is lifted to the roof to take the tower crane down | [Wikipedia, Crane (machine)](https://en.wikipedia.org/wiki/Crane_(machine)), opened |
| A recovery crane, then a smaller derrick, which is taken apart by hand and lowered down the lift shaft | [Cranes Today](https://www.cranestodaymagazine.com/analysis/derricks-rise-again-7864242/) and [Baker & Son](https://rbaker.com/press-room.php?+Dismantled=&id=3804&title=How+Mobile+and+Tower+Cranes+Are+Assembled+), search results, **not opened** |
| Finishing work inside goes on after the crane has gone | general building knowledge; no time is given because it differs from site to site |

**On screen for honesty:** "Very tall towers only. Others can climb down the side."
**Not claimed:** that your condo's crane left this way. Many cranes stand beside the building and climb down on their own mast, or are taken down by a mobile crane.
**Simplified:** three cranes stand in for however many a site uses, and the parts come off in an easy order to follow.
**Weakest fact:** the last step (by hand, down the inside) comes from trade articles read through search results.
