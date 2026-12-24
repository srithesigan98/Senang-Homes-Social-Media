# Cut the Corners: The Lantern Bangsar, Kuala Lumpur

32.9 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro af_heart (local, free) · original music

**Open loop (0:00):** this condo cut off its four corners.
**First close (0:02):** now it has eight.
**Second loop (0:03):** keep the pieces, we'll need them.
**Close (0:21):** fold the four pieces up and they are the lantern on the roof.
**Loop (0:30):** "Comment LANTERN for the floor plans, because" runs straight into "This condo cut off its four corners."

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | This condo cut off its 4 corners. | Looking down on a square paper condo. Big scissors, four snips, each corner of the tower topples to the street | THIS CONDO CUT OFF ITS 4 CORNERS. |
| 0:02 | Now it has 8. | The roof is a cross; pins 1 to 8 pop up on its corners | NOW IT HAS 8 |
| 0:03 | Keep the pieces. We'll need them. | The four red squares stack up and get a label | KEEP THE PIECES. · FOR LATER |
| 0:05 | Here's one floor. 9 homes, and 8 of them are corner homes. | The tower drops away, the lid flies off, nine homes are numbered and eight light up | LEVEL 10 · ONE FLOOR · 9 HOMES · 8 ON A CORNER |
| 0:08 | Windows on two sides, so the breeze comes in here, and goes out there. | Home 5: two windows framed in red, a paper plane rides the breeze through | WINDOWS ON TWO SIDES · IN · OUT |
| 0:12 | Number 9 is in the middle. Don't worry, it gets its own front gate. | The neighbour in the middle waves, his gate swings open | NUMBER 9 IS IN THE MIDDLE · ITS OWN FRONT GATE |
| 0:16 | Now stack it up. 174 corner homes, out of 180. | 23 levels land one by one; each adds its real number of corner homes to the count | 8 … 174 CORNER HOMES · OUT OF 180 · THE OTHER 6 |
| 0:21 | And those pieces? Fold them up, and that's the lantern on top. | The four squares lie down on the four arms, fold up into a box, night falls, it lights | THOSE 4 PIECES? · FOLD THEM UP · THAT'S THE LANTERN |
| 0:24 | The Lantern Bangsar. Freehold, and about 350 metres from Bangsar LRT. | The tower at night, the developer's picture taped on, a train passes | THE LANTERN BANGSAR · FREEHOLD · ABOUT 350 M TO BANGSAR LRT · ARTIST'S IMPRESSION |
| 0:30 | Comment "LANTERN" for the floor plans, because | The plan of level 10 | COMMENT "LANTERN" FOR THE FLOOR PLANS |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23).

## Where each claim comes from

| Claim | Source |
|---|---|
| Cross-shaped floor, nine homes on level 10, eight on a corner and one in the middle | The developer's e-brochure for buyers, typical floor plans, read 24 Dec 2026. The fact sheet there calls types A1, B, C and D "corner unit" and only A2 "intermediate unit" |
| 174 corner homes out of 180 | Same fact sheet: A1 47, B 34, C 58, D 35 = 174, plus A2 6 = 180. Counted again floor by floor from the plans: levels 10-12 and 15-17 have 9 homes (8 corner), 13 and 13A have 6, 18-26 and 27-29 have 8, 30-32 have 6 = 174 |
| Windows on two sides, natural ventilation | The unit plans show windows on two outside walls for the corner types; the brochure says every home is naturally ventilated |
| Number 9 has its own front gate | Same brochure: types A1, A2 and D have a private entrance with a gate. Number 9 is type A2 |
| The lantern on the roof | Same brochure: the lantern-like mesh structure at the top is what the building is named after |
| Freehold, about 350 m from Bangsar LRT, 180 homes, price (Instagram caption only) | Public project page on senanghomes.com, price list updated 23 Nov 2026 |

The film is a paper model: one shape for every level, rooms and furniture simplified. On paper the four cut squares really do fold into a box the size of the core; in the real building the lantern is a separate mesh structure. "Paper model, simplified, not to scale. After the developer's level 10 plan." stays on screen, and the picture of the tower carries "Artist's impression".

A cross has eight outside corners and four inside ones. The film counts the outside ones, because that is where the corner homes are.

Not claimed: a completion date (it has moved, so the captions ask people to message us), a view, rental income or return, pets, prices on screen, that the breeze replaces air conditioning.

## Rebuild
`tools/tts.py` → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
