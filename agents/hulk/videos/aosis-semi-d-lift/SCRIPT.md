# This semi-D needs a lift.

**Status: built 31 Dec 2026.** Posts on 25 April 2027. The owner approved the script on the adminaccess page on 30 Dec 2026, so it goes on the calendar as `ready`.

**Type:** project promotion, **AOSIS Mont' Kiara**. **Style:** paper cut, as the owner asked for project films on 27 Dec 2026. Film 5 of round 1 in [`NEXT_10.md`](../NEXT_10.md). World, characters and copy are our own. Logo top right for the whole video.

48.5 s (24 bars of music), loops into its first frame.

**The cast:** a semi-D that is two homes with two faces, a cat that cares about nothing, a lift with an opinion, a gate with feelings, two snails who run the garden, a pencil that goes too far, twelve pairs of eyes.

- **Hook (0-2 s):** "This semi-D needs a lift." On screen from frame 0, with the house already pressing the button
- **Open loop:** too heavy, so what can stay behind? **Close (21-26 s):** everything, except the neighbour
- **Second loop:** does the lift take them? **Close (37 s):** yes, and the cat was already there
- **CTA:** Comment AOSIS to see the layouts, and follow senanghomes

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This semi-D needs a lift. | THIS SEMI-D NEEDS A LIFT. | A paper semi-D with two faces, a suitcase and a cat on the roof, in front of a lift |
| vo02 | Two homes, one wall, and a lovely view of somebody's laundry. | TWO HOMES. ONE WALL. ONE VIEW: LAUNDRY. | Both homes look up at giant paper underpants |
| vo03 | They want to go up. But the lift says: too heavy. | TOO HEAVY. RUDE. | The house squeezes in, the doors close on its cheeks, the display turns red, out it goes |
| vo04 | So, what can stay behind? The gate? The cat never cared about the gate. | THE GATE: BYE. | A packing list drops. The cat walks through the closed gate |
| vo05 | The roof? Up there, somebody else's floor is your roof. | THE ROOF: BYE. | The roof is tipped like a hat, with the cat on it. Two bald houses. A floor slides in above, with slippers on it |
| vo06 | The garden? The snails have been running it for years. | THE GARDEN: BYE. | The garden is rolled up like a carpet, the cat walks on the roll, snails in suits wave from their head office |
| vo07 | And the neighbour? No. The neighbour comes along. One neighbour is the whole idea of a semi-D. | THE NEIGHBOUR: STAYS. | The pencil goes for the last box and breaks. Then one heart in two halves |
| vo08 | Because the other way is one long corridor, and twelve doors that know when you come home. | 12 DOORS. 24 EYES. | A corridor without an end, somebody tiptoes with takeaway, the doors open a crack one by one |
| vo09 | AOSIS Mont' Kiara is planned with two homes to a wing. So this time, the lift says yes. | AOSIS MONT' KIARA: TWO HOMES TO A WING | The corridor folds up like an accordion and flies away, a tower unfolds, a magnifying glass finds the two homes, the lift says YES |
| vo10 | Ding. The cat was already there. | DING. | The lift opens high above the city. The cat lies on its back and does not look up |
| vo11 | It's freehold, and still being built. Comment AOSIS to see the layouts, and follow senanghomes, for more information like this. | FREEHOLD. STILL BEING BUILT. COMMENT "AOSIS". FOLLOW SENANGHOMES | A building site, a comment typed letter by letter, three layouts. Down in the lobby the next semi-D walks up |

**Small print in the film:** "A cartoon corridor, not a real building." / "Planned layout. The building here is only a drawing." / "Under construction. Layouts: our price list, 21 Nov 2026."

**Voice:** Kokoro `bm_george` at 1.2. AOSIS is said ay-OH-sis (`tools/say.tsv`), as the script on the page proposed.

## Where the facts come from

| Fact | Source |
|---|---|
| AOSIS Mont' Kiara, Jalan Kiara 5. Freehold, residential title. Under construction | https://senanghomes.com/projects/aosis-mont-kiara/ (read 30 and 31 Dec 2026, price list of 21 Nov 2026) |
| 244 homes, 8 penthouses, 1,648 to 3,856 sq ft, 2 car parks for each home, expected in Q3 2029 (captions only) | same page |
| Two homes to a wing | confirmed by the owner in the chat on 30 Dec 2026 |
| No long corridor there | an EdgeProp article (id 1917389), read through search results only. The film does not say it in words; it throws a cartoon corridor away |
| A semi-detached house shares one wall with its neighbour | https://en.wikipedia.org/wiki/Semi-detached (read 30 Dec 2026) |

**Drawn, not known:** the tower, its height and colours, the city view, the three layout sheets, the lift.

**Left out on purpose:** prices and instalments, the year (our page says Q3 2029, a portal says 2030), the number of floors, a private lift, a shared wall upstairs, the forest next door.

## Rebuild

`tools/tts.py` (voice), `tools/align.py` (word times), `tools/music.py` (tune), `tools/build.py` (joins it all), then `hyperframes render -q looks` and a second encode with x264 (crf 24, maxrate 9M), because paper grain makes big files.
