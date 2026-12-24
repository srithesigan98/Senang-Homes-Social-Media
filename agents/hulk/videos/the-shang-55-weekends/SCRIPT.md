# 55 Weekends: The Shang Residence, Kuala Lumpur

38.8 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro af_heart (local, free) · original music

**Open loop (0:00):** this condo takes more than a year to finish.
**First close (0:03):** not the building work. The fun: 55 facilities, one every weekend.
**Second loop (0:07):** wait for the last one.
**Close (0:27):** number 55 is the Sunset Deck, on level 38.
**Loop (0:37):** "And don't rush, because" runs straight into "This condo takes more than a year to finish."

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | This condo takes more than a year to finish. | A cut-open paper condo, a crane, and calendar pages flying off the roof | THIS CONDO TAKES MORE THAN A YEAR TO FINISH. |
| 0:02 | Not the building work. The fun. | The question is crossed out, the crane is yanked away, 55 numbered stickers pop up all over the building | THE BUILDING WORK? · NO. THE FUN. |
| 0:04 | 55 facilities, one every weekend. Wait for the last one. | Sticker 55 swells; a tear-off calendar lands and its pages start to go | 55 FACILITIES · ONE EVERY WEEKEND |
| 0:08 | Weekend 14: start a podcast. | The dog is the star guest | 14 · PODCAST STUDIO · LEVEL G · THE DOG SHOW · WOOF. |
| 0:10 | 17: the parcel room. Yes, it counts. | Party hat, one parcel, and the dog jumps out of a box | 17 · PARCEL ROOM · YES, IT COUNTS |
| 0:13 | 24: the dog's turn. | The dog leaps through a hoop, the lead is left holding an empty leash | 24 · PET PARK · LEVEL 1 |
| 0:16 | 27: lose to him at pickleball. | A rally, then the ball lands on the lead's head | 27 · PICKLEBALL · LEVEL 8 · DOG 11, YOU 2 |
| 0:18 | 39: sulk in the 30-metre pool. | Sulking in a swim ring; the dog floats past in sunglasses with a medal | 39 · INFINITY POOL · 30 METRES |
| 0:21 | 41: hotpot. | Friends again | 41 · HOTPOT PAVILION |
| 0:23 | 52. Happy new year! You still have three left. | Up the side of the tower in a lift, paper fireworks, stickers 53, 54, 55 | 52 · HAPPY NEW YEAR · 3 STILL LEFT |
| 0:27 | 55 is the Sunset Deck, on level 38. | The two of them on a bench, a big paper sun | 55 · SUNSET DECK · LEVEL 38 |
| 0:30 | The Shang Residence. Freehold, in Kuchai Lama. Keys expected in 2029. | The whole building; the developer's dusk picture taped on | THE SHANG RESIDENCE · FREEHOLD · KUCHAI LAMA · KEYS EXPECTED 2029 · ARTIST'S IMPRESSION |
| 0:35 | Comment "SHANG" for all 55. And don't rush, because | All 55 names run past like a receipt | COMMENT "SHANG" · FOR ALL 55 |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23).

## Where each claim comes from

| Claim | Source |
|---|---|
| 55 facilities, their numbers, names and levels (`tools/facilities.txt`) | The developer's e-brochure for buyers, facilities plans for level G, 1, 8 and 38, read 24 Dec 2026. The numbers run from 1 to 55 without a gap |
| "More than a year" | One facility a weekend: 55 weekends, and a year has 52 |
| 30 m infinity pool, 55 facilities, freehold, Jalan Kuchai Lama, under construction, expected completion Q3 2029 | Public project page on senanghomes.com, read 24 Dec 2026 |
| Completion by 2029 | Also in the public press release for the launch on 5 Dec 2026 |
| Sizes and prices (Instagram caption only) | senanghomes.com, after rebate, price list updated 21 Nov 2026 |

The building is a simplified paper model: the rooms are moved next to each other so the camera can climb through them. "Paper model, simplified, not to scale. Planned facilities, still being built." stays on screen, and the picture of the tower carries "Artist's impression".

Some of the 55 are everyday rooms (parcel room, mail room, management office). The film says so itself: "Yes, it counts."

Not claimed: that pets are allowed in the homes (only that a pet park is on the plan), a view of the city from the deck, rental income or return, short stays, bookings, prices on screen, the proposed MRT station.

Older posts of ours gave the first quarter of 2030 for the keys. The current page and the press release say 2029.

## Rebuild
`tools/tts.py` → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
