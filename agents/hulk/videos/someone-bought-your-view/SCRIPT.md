# Someone just bought your view

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 19 March 2027, the owner has not approved one.

**Style:** paper cut, Vox style, as the owner asked on 25 Dec 2026 ("do another 5 contents in paper cut vox style"). **Topic:** Malaysian real estate only, as the owner asked the same day ("make sure they within the scope"). World, characters and copy are our own. Logo top right for the whole video.

37.8 s (19 bars of music), loops into its first frame.

**The cast: a buyer on a balcony,** a view that is carried off like a poster, an empty field that is only pretending to sleep, and a tower that waves back.

- **Hook (0-2 s):** "Someone just bought your view." On screen from frame 0: SOMEONE JUST BOUGHT YOUR VIEW
- **Open loop:** how could you have known?
- **Second loop:** what do the colours on the map mean?
- **Close:** the city's plan gives every plot a colour, and the colour says what can be built
- **What the buyer takes away:** before paying extra for a view, look up the colour of the land it stands on, and check again later
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Someone just bought your view. And there was a map that could have warned you. | SOMEONE JUST BOUGHT YOUR VIEW, A MAP COULD HAVE WARNED YOU | The view, marked SOLD, is pulled away. Behind it: a tower full of neighbours |
| vo02 | You paid extra for this. Trees, sky, and a nice empty field. | YOU PAID EXTRA FOR THIS | Trees and sun pop up one by one, the field snores |
| vo03 | But empty land isn't always a park. Sometimes, it's just waiting. | EMPTY LAND ISN'T ALWAYS A PARK. IT'S WAITING | A sign, NOT A PARK. The field opens an eye, and a crane looks over the hill |
| vo04 | In Kuala Lumpur, every piece of land has a colour, on the city's plan. | EVERY PLOT HAS A COLOUR | A blank map fills with colour: YOUR CONDO, and THE FIELD? |
| vo05 | This colour? Houses, up to three floors. You keep your view. | THIS ONE: HOUSES. UP TO 3 FLOORS | Pale yellow: terrace houses, 1, 2, 3, and you see over them |
| vo06 | This one? Shops and towers. Up to eight times the land, in floors. | THIS ONE: TOWERS. UP TO 8X THE LAND | Blue: the plot is stacked eight times until the view is gone |
| vo07 | Green means park. That's the safest view. But plans can change, so check again. | GREEN = PARK. THE SAFEST VIEW. PLANS CAN CHANGE. CHECK AGAIN | A park, a ball, and then a rubber that wipes it blue |
| vo08 | So before you pay for a view, ask what colour it's sitting on. | PAYING FOR A VIEW? WHAT COLOUR IS IT SITTING ON? | The grass is rolled back like a carpet. Underneath: blue |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the start: first frame |

Small print, as on screen:

- Kuala Lumpur Local Plan 2040. This little map is made up.
- Zone "Residential 1". Other cities have their own plans.
- "Major Commercial", base plot ratio 1:8. Some sites can get more.
- Zone "Public Open Space 1".
- See the plan at DBKL, or ask the city planning department.

Voice: local Kokoro, the house voice.

## Rebuild

`python3 tools/tts.py <model> <voices>` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Every plot has a land use zone, shown as a colour, and can only be developed according to it | [Kuala Lumpur Local Plan 2040, Volume 1, Part 1](https://ppkl.dbkl.gov.my/wp-content/uploads/2025/06/1.-VOLUME-1-PART-1_DEVELOPMENT-CONTROL_.pdf), page B1-11 and the map on page B1-12, **read** |
| Residential 1: up to three storeys (pale yellow) | [Kuala Lumpur Local Plan 2040, Volume 1, Part 1](https://ppkl.dbkl.gov.my/wp-content/uploads/2025/06/1.-VOLUME-1-PART-1_DEVELOPMENT-CONTROL_.pdf), **read**; landed strata homes have their own height rule there |
| Major Commercial: base plot ratio up to 1:8 (blue) | [Kuala Lumpur Local Plan 2040, Volume 1, Part 1](https://ppkl.dbkl.gov.my/wp-content/uploads/2025/06/1.-VOLUME-1-PART-1_DEVELOPMENT-CONTROL_.pdf), Table 3.2.1, page B1-26, **read**; the city centre goes higher and incentives can add more |
| Public Open Space 1 is green | [Kuala Lumpur Local Plan 2040, Volume 1, Part 1](https://ppkl.dbkl.gov.my/wp-content/uploads/2025/06/1.-VOLUME-1-PART-1_DEVELOPMENT-CONTROL_.pdf), **read**; small park buildings are allowed |
| The plan is in force and can be amended | [Bernama](https://bernama.com/en/news.php?id=2633363), [The Star](https://www.thestar.com.my/metro/metro-news/2025/05/08/vivekananda-ashram-land-zoned-as-main-commercial-under-kl-local-plan) and [the plan's own page](https://ppkl.dbkl.gov.my/en/ppkl2040), search results, **not opened** |

**Not claimed:** that a yellow or green plot can never change, or that every blue plot will get a tower. The little map is made up, and the small print says so.

**Simplified:** "eight times the land, in floors" is plot ratio: total floor area against the size of the plot. A thin tower would be taller than eight floors. Only Kuala Lumpur's plan was read; other cities have their own.
