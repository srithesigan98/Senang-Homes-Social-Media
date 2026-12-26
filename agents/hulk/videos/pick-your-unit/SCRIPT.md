# Which home would you pick?

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 13 March 2027, the owner has not approved one.

**Style:** paper cut, Vox style, as the owner asked on 25 Dec 2026 ("do another 5 contents in paper cut vox style"). **Topic:** Malaysian real estate only, as the owner asked the same day ("make sure they within the scope"). World, characters and copy are our own. Logo top right for the whole video.

38.8 s (19 bars of music), loops into its first frame.

**The cast: four front doors with faces,** the buyer in red dungarees, a bin with too much to say, and a sun that comes to tea.

- **Hook (0-2 s):** "Same floor. Same size. Same price. Which home would you pick?" On screen from frame 0: WHICH HOME WOULD YOU PICK?
- **Open loop:** what could be different?
- **Second loop:** was there a way to know before paying?
- **Close:** the floor plan showed the lift, the bin room and north all along
- **What the buyer takes away:** ask for the full floor plan and find the lift, the bin room and the north arrow before you pick a unit
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Same floor. Same size. Same price. Which home would you pick? | WHICH HOME WOULD YOU PICK? SAME FLOOR, SAME SIZE, SAME PRICE | Four doors hop and call to the buyer |
| vo02 | Home A is next to the lift. Fast in the morning. Ding, all night. | HOME A, BY THE LIFT, DING. ALL NIGHT. | Into the lift in two steps. Then night falls, and the lift opens on the buyer in bed, again and again |
| vo03 | Home B is opposite the bin room. A very short walk. And a very long smell. | HOME B, BY THE BIN ROOM, A LONG SMELL | One toss and the bag is gone. Then a green smell follows the buyer home |
| vo04 | Home C is on the corner. More windows, more air. And more walls in the sun. | HOME C, ON THE CORNER, MORE SUN, TOO | Windows pop open on two walls, curtains blow, then the sun is in every one of them |
| vo05 | Home D faces west. Beautiful sunsets. And a very hot teatime. | HOME D, FACES WEST, VERY HOT TEATIME | The sun climbs in and sits down at the table. The iced tea gives up |
| vo06 | Here's the secret. The floor plan showed all of this, before anyone paid. | THE SECRET? THE FLOOR PLAN KNEW. BEFORE YOU PAY | A plan unrolls: A by the lift, B across from the bin room, C on the corner, D on the west side |
| vo07 | Find the lift. Find the bin room. Find the arrow that points north. | FIND THE LIFT, FIND THE BIN ROOM, FIND NORTH | A magnifying glass goes from one to the next |
| vo08 | So, A, B, C, or D? Tell us in the comments. | A, B, C OR D? TELL US BELOW | Four cartoon answers, one from the dog: B. I LIKE BINS |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the start: first frame |

Small print, as on screen:

- A made-up floor. In a real project, each home can have its own price.
- Ask for the full floor plan, not only your own unit's.

Voice: local Kokoro, the house voice.

## Rebuild

`python3 tools/tts.py <model> <voices>` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Homes near the lift hear it, homes near the bin room smell it, and the sun side matters when choosing a unit | [EdgeProp on floor premiums](https://www.edgeprop.my/content/1709868/floor-premiums-and-what-they-mean), [Erican Realty on choosing a unit](https://realty.ericanfly.com/how-to-choose-condo-unit-malaysia/), [a 2008 buyer's blog](http://donnieproperties.blogspot.com/2008/12/tips-on-buying-condo.html), search results, **not opened** |
| A corner home has outside walls on two sides, a west-facing home gets the late afternoon sun | plain geometry, no source needed |
| Each home in a real project can have its own price | small print on screen; same search results |

**Not claimed:** that every home by a lift is noisy or every home by a bin room smells. Good buildings solve both. The four doors are a made-up floor, as the small print says.

**Close to other videos:** `kl-has-no-shadows` (22 March) is about the sun and which side of a home gets it. Keep at least a week between them.
