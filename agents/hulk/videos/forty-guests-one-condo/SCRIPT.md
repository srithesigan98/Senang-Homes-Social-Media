# 40 guests are coming. Where do they sit? ASA, Sri Petaling

43.2 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro bm_george (local, free) · original music

**On the calendar:** 11 March 2027, second day of Hari Raya Aidilfitri (owner, 28 December 2026). The day follows the moon sighting.

**Open loop (0:00):** forty guests, one red stool. Where do they all sit?
**First answer (0:13):** 16 square feet each, less than a single mattress. **Second loop (0:16):** so where does uncle go? In the bathtub.
**Third loop (0:18):** two giant hands pull the walls apart. **Close (0:24):** the same forty guests, a ping-pong table each.
**Loop (0:41):** "Wait. Who's at the door?" The door opens on the forty guests, which is frame 0.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | Forty guests are coming for Raya. Where do they all sit? | Forty faces wave in the front door. The host holds one red stool. It lands | 40 GUESTS. WHERE DO THEY SIT? |
| 0:03 | First, the shoes. Eighty of them. All the way to the lift. | Eighty shoes drop along a corridor, past the neighbours and a cat | FIRST, THE SHOES · 0 to 80 · ALL THE WAY TO THE LIFT |
| 0:06 | The lift takes thirteen. That's four trips. Five, with the rendang. | The doors open on 13, 13, 13, one small girl, and one giant pot | THE LIFT TAKES 13 · TRIP 1 to 5 |
| 0:10 | Inside? Six hundred and fifty square feet. Sixteen each. Smaller than a single mattress. | The flat to scale, cut into forty places. Somebody stands on the fridge. A mattress lands on one place and sticks out | INSIDE? 650 SQ FT · SHARED BY 40 · 16 SQ FT EACH · LESS THAN THIS MATTRESS |
| 0:16 | So uncle gets the bathtub. | Uncle in the bathtub, satay in one hand. Three people queue | SO UNCLE GETS THE BATHTUB |
| 0:18 | Now try it here. Asa, in Sri Petaling. This home has two thousand, six hundred and eighty-nine. | Two giant hands pull the walls apart. The floor grows to scale, the same forty people cheer | NOW TRY IT HERE · ASA · SRI PETALING · THIS HOME HAS 2,689 SQ FT |
| 0:24 | Sixty-seven each. That's a ping-pong table per guest, with space to spare. | Forty tables drop in, one in each place. Forty games | SAME 40 GUESTS · 67 SQ FT EACH · A PING-PONG TABLE PER GUEST |
| 0:28 | And a private lift lobby. So the shoes stay in the family. | The lift opens on their own lobby. The shoes fly onto one shelf | PRIVATE LIFT LOBBY · 80 SHOES. SORTED. |
| 0:32 | Keys are expected in early twenty thirty. Plenty of time to practise the rendang. | The show gallery picture, taped on. Then four pots, one a year | KEYS EXPECTED EARLY 2030 · SHOW GALLERY · 2027: BURNT · 2028: SMOKY · 2029: SOUP · 2030: PERFECT |
| 0:37 | Comment Rendang for the details, and follow Senang Homes. | The host with a ladle and the good pot | COMMENT "RENDANG" FOR THE DETAILS · FOLLOW |
| 0:40 | Wait. Who's at the door? | A knock. The door opens on the forty guests | WAIT. WHO'S AT THE DOOR? |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print changes with the scene:

- "Made-up guests in a made-up condo: 650 sq ft, a lift for 13. The sums are ours."
- "650 ÷ 40 = about 16 sq ft each. A single mattress is about 18.7 sq ft."
- "The bigger of the 2 layouts on our list. Area to scale, not the real floor plan."
- "2,689 ÷ 40 = 67 sq ft, walls included. A ping-pong table is 45 sq ft."
- "Under construction (Dec 2026). Dates and details may change. Ask us for the latest."

## Where each claim comes from

| Claim | Source |
|---|---|
| ASA in Sri Petaling: 2 layouts on our list, 1,668 and 2,689 sq ft; private lift lobby; under construction; keys expected in the first quarter of 2030; leasehold to 2125 | senanghomes.com/projects/asa-sri-petaling/, read 27 Dec 2026, and the site's own listing data, read again the same day |
| List prices RM1,120,000 and RM1,700,000 (Instagram caption only) | Same page, price list of 10 Dec 2026 |
| The picture is the show gallery | Same page: "Show gallery · Dining and living" |
| 16 and 67 sq ft each; 80 shoes; 4 lift trips | Our own sums: 650 ÷ 40, 2,689 ÷ 40, 40 × 2, 40 ÷ 13 rounded up |
| A table-tennis table is 45 sq ft | The standard table: 2.74 m by 1.525 m, 9 ft by 5 ft |
| A single mattress is about 18.7 sq ft | A common Malaysian single, about 190 cm by 91 cm |

The two floors are drawn to scale, one unit to a foot: 27.1 by 24 ft and 51.25 by 52.5 ft, each cut into forty equal places. They are areas, not floor plans. Built-up area counts walls, so nobody would really get 67 sq ft of open floor.

**Not claimed:** price growth, rental, how many homes are left, walking times, that the smaller layout fits forty. Other websites give other storeys, completion years and layouts for ASA; the film uses only what our own page says.

## Rebuild
`tools/tts.py` (bm_george, 1.22) → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/build.py` (voice start times) → `tools/music.py` (reads them) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
