# This capybara just quit Japan. Beverly Residence, TRX

43.2 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro bm_george (local, free) · original music

**Open loop (0:00):** a capybara quits Japan? Why, and where does he go?
**Close (0:09):** he'd seen the plans. An onsen, in a tower in TRX.
**Second loop (0:28):** it isn't built yet. So what does he do? He waits. In a bucket.
**Loop (0:39):** "Back in Japan, they keep asking. Where did he go?" He comes up out of the water with his letter, and the first line starts again.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | This capybara just quit Japan. | A hot spring in the snow. He holds up a letter, then jumps out of the picture | THIS CAPYBARA JUST QUIT JAPAN · (letter) I QUIT |
| 0:02 | His job? Sitting in hot water. With eleven colleagues. | He sinks to his chin. Eleven more heads come up | HIS JOB? · SITTING IN HOT WATER · WITH 11 COLLEAGUES |
| 0:06 | His new office? Kuala Lumpur's financial district. | He walks in with a tie and a briefcase; the city stands up around him | HIS NEW OFFICE? · KUALA LUMPUR'S FINANCIAL DISTRICT |
| 0:09 | He'd seen the plans. An onsen, in a tower. | A blueprint. One floor of a tower slides out like a drawer. He's in it | HE'D SEEN THE PLANS · AN ONSEN IN A TOWER |
| 0:12 | Thirty eight degrees. Yours to book, all to yourself. | A cedar tub, a thermometer, a sign | 38°C · PERFECT · YOURS TO BOOK · ALL TO YOURSELF · (sign) RESERVED FOR 1 |
| 0:15 | The ice bath? Three degrees. He got cold feet. All four. | He's out again in half a second. Four blocks of ice | THE ICE BATH? · NOPE · HE GOT COLD FEET · ALL FOUR |
| 0:19 | The sauna? Ninety. Then the salt room. Basically, he's soup. | Towel, tongue out. A giant salt shaker. A bowl, vegetables, a spoon | THE SAUNA? · THEN THE SALT ROOM · BASICALLY, HE'S SOUP |
| 0:23 | This is Beverly Residence, in TRX. Freehold, two hundred metres from the mall. | The tower and the developer's picture. A map and a tape measure | BEVERLY RESIDENCE · ARTIST'S IMPRESSION · FREEHOLD · 200 METRES FROM THE MALL |
| 0:28 | But it's due in twenty thirty two. So he's waiting. In a bucket. | A building site. The calendar flies. A bucket slides in | BUT IT'S DUE IN 2032 · SO HE'S WAITING · IN A BUCKET |
| 0:32 | The same group finished One Equine fifteen months early. He checked. | A poster, fifteen calendar pages, a magnifying glass | ONE EQUINE · 15 MONTHS EARLY · HE CHECKED |
| 0:36 | Comment Beverly for the floor plans, and follow Senang Homes. | The ask | COMMENT "BEVERLY" FOR THE FLOOR PLANS · FOLLOW |
| 0:40 | Back in Japan, they keep asking. Where did he go? | Eleven colleagues look left and right. Then the water moves | BACK IN JAPAN THEY KEEP ASKING · WHERE DID HE GO? |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print changes with the scene: "A made-up story. But zoo capybaras in Japan really do bathe with yuzu in winter." / "Planned facilities, temperatures as listed for the project. Imagined rooms. May change." / "Not built yet. Paper model, simplified, not to scale. About 200 m, as listed for the project." / "Expected Q2 2032, may change. One Equine is a different project; the group's own statement."

## Where each claim comes from

| Claim | Source |
|---|---|
| Beverly Residence, TRX: freehold, expected Q2 2032, about 200 m from The Exchange TRX, private wellness retreat with onsen, ice bath, sauna and salt room | senanghomes.com/projects/beverly-residence-trx/, read 26 Dec 2026 |
| Onsen 38°C, ice bath 3°C, sauna 90°C, can be reserved for individual use | An agent's listing (trxestate.com), read through search only. **Confirm with the developer** |
| One Equine finished 15 months ahead of schedule | The group's own statement, in StarProperty and Sinar Harian. A joint venture with Surbana Jurong |
| From RM1,712,270 for 700 sq ft, price list of 10 Dec 2026 (Instagram caption only) | senanghomes.com, same page |
| Zoo capybaras in Japan bathe with yuzu in winter | Izu Shaboten Zoo, who began it in 1982; read through search only |

Not claimed: which floor the onsen is on, a view, a promised completion date, returns, short stays, that pets (or capybaras) are allowed.

## Rebuild
`tools/tts.py` (bm_george, 1.17) → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
