# Meet your neighbours. All 110 of them. One Eleven Menerung, Bangsar

37.2 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro af_heart (local, free) · original music

**Open loop (0:00):** all 110 of them? How do you meet 110 neighbours?
**First close (0:06):** one minute a door, home in under two hours.
**Second loop (0:07):** and in a condo of a thousand homes? **Close (0:10):** nearly 17 hours. Bring more biscuits.
**Third loop (0:01, the one yellow door in the wall):** whose is it? **Close (0:33):** yours.
**Loop (0:36):** "Go on. Open it." The door opens on the wall of neighbours, which is frame 0.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | Meet your neighbours. All one hundred and ten of them. | A wall of 110 paper doors, a different face in each. They wave | MEET YOUR NEIGHBOURS · ALL 110 OF THEM |
| 0:03 | Say hello at every door, one minute each, and you're home in under two hours. | Someone in red dungarees goes down the corridor with a plate of biscuits: the aunt, the person on a video call in boxer shorts, somebody far too tall, a cat. Then the doors blur | SAY HELLO AT EVERY DOOR, 1 MINUTE EACH · 110 DOORS = 1 H 50 MIN · HOME |
| 0:07 | Now try that in a condo with a thousand homes. | A window cleaner's gondola climbs a grey block that does not end. Day, night, day | NOW TRY THAT IN A CONDO WITH 1,000 HOMES |
| 0:10 | Nearly seventeen hours. Bring more biscuits. | They lie flat. A box of 1,000 biscuits lands. A giant hand takes the whole block away | 999 DOORS = 16 H 39 MIN · MORE BISCUITS |
| 0:13 | This is One Eleven Menerung, in Bangsar. One tower. One hundred and eleven homes. | A small paper tower; 111 doors light up, one yellow | ONE ELEVEN · MENERUNG, BANGSAR · 1 TOWER · 111 HOMES |
| 0:18 | And that's everyone you share the rooftop pool with. | The roof: a pool, floats, and faces we have met | EVERYONE YOU SHARE THE POOL WITH |
| 0:21 | The MRT is right next door. And the land is freehold. | A train slides in next to the tower. A hand hammers in a sign | MRT RIGHT NEXT DOOR · AND THE LAND? FREEHOLD |
| 0:24 | It's by BRDB. They built Bangsar Shopping Centre, back in nineteen ninety. | The picture is taped on; then a paper shopping centre with the same neighbours carrying bags | IT'S BY BRDB · ARTIST'S IMPRESSION · THEY BUILT THIS · BACK IN 1990 |
| 0:29 | Comment Eleven for the details, and follow Senang Homes. | The keys | COMMENT "ELEVEN" FOR THE DETAILS · FOLLOW |
| 0:32 | And door number one hundred and eleven? That one's yours. Go on. Open it. | The corridor again, door 111. Key, handle, open: the wall of neighbours | AND NO. 111? · THAT ONE'S YOURS · GO ON. OPEN IT. |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print changes with the scene: "Made-up neighbours, made-up block. The sum: 1 minute at each of the other doors." / "Paper model, simplified. Not to scale, not the real layout. Under construction (Dec 2026)." / "Freehold land, commercial title under HDA. Details may change. Ask us for the latest."

## Where each claim comes from

| Claim | Source |
|---|---|
| 111 homes in one tower, freehold, commercial title under HDA, rooftop pool, BRDB Developments, Jalan Menerung in Bangsar, under construction | senanghomes.com/projects/one-eleven-menerung/, read 25 Dec 2026 |
| 990 to 3,714 sq ft; from RM1,605,400 for 990 sq ft after rebate, price list of 23 Nov 2026; keys expected in the first quarter of 2027 (caption only) | Same page |
| The MRT is right next door: Pusat Bandar Damansara station | EdgeProp and The Edge on the project |
| BRDB built Bangsar Shopping Centre, opened in 1990 | The Star on BRDB and the shopping centre |
| 110 neighbours, 1 h 50 min; 999 neighbours, nearly 17 hours | Our own sum: 111 or 1,000 homes, less yours, one minute at each door. 999 minutes = 16 h 39 min |

Not claimed: why the building is called One Eleven, how many homes are left, rental or price growth, walking minutes to the train, a view. The neighbours and the thousand-home block are invented, and the small print says so. Documents marked for internal use were not used.

## Rebuild
`tools/tts.py` (af_heart, 1.12) → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
