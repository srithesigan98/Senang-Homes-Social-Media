# This rainforest is man-made

**Status: built 25 Dec 2026, not queued.** Suggested: any free day in February 2027.

**Style:** thick ink lines, flat colours, hard cuts and slab labels in the manner of The Infographics Show (owner: "The infographic show style"). Characters and copy are our own. Logo top right for the whole video.

45.6 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This rainforest is man-made. And it's 12 kilometres from KLCC. | THIS RAINFOREST IS MAN-MADE, 12 KM FROM KLCC | A worker in front of giant trees. A car drives the map |
| vo02 | In 1926, this was wasteland. Old tin mine ponds, vegetable farms, and almost no trees. | 100 YEARS AGO, WASTELAND | Ponds, cabbages, one lonely seedling: "Hello?" |
| vo03 | Then a botanist called Foxworthy had a wild idea. Grow a rainforest, from scratch. | A WILD IDEA, GROW A RAINFOREST | A botanist at a desk full of seed drawers |
| vo04 | One problem. Baby rainforest trees need shade. And there was none. | ONE PROBLEM | A mean sun, sweating seedlings, a shade meter at 0% |
| vo05 | So first, he planted babysitters. Other trees, to give them shade and food. | TREE BABYSITTERS | Nurse trees with caps and milk bottles |
| vo06 | By 1928, 42 hectares. That's 59 football fields. By 1957, 220. | BY 1928, 59 FOOTBALL FIELDS, BY 1957 | A counter, a field of pitches, a bar chart |
| vo07 | And in 2025, UNESCO put it on the World Heritage list. | 2025, UNESCO WORLD HERITAGE | A tree gets a medal |
| vo08 | So, about your condo's green view. Trees can be planted. They can also be cut. | YOUR GREEN VIEW? | A balcony with a coffee and a view |
| vo09 | Before you pay for a view, check who owns the trees. And check the city plan. It's public. | WHO OWNS IT? CHECK THE CITY PLAN | A magnifier, then the plan on a laptop |
| vo10 | Follow senanghomes, for more info. | FOLLOW SENANGHOMES, FOR MORE INFO | The forest again: first frame |

Small print, as on screen: "The FRIM forest park, Kepong." "Our own drawing, not a portrait." "42 hectares. One field is about 0.7 hectare." "Forest Research Institute Malaysia Forest Park, listed in July 2025." "A tip for any condo, not about this forest." "For KL: ppkl.dbkl.gov.my"

Voice: local Kokoro, `am_michael`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

"Read" means the page itself was opened. "Search summary" means only the search result was read, because the site is closed to this machine.

| Claim | Source |
|---|---|
| 1926, Foxworthy, tin ponds, vegetable terraces, nurse trees, 42 ha by 1928, 220 ha by 1957, 12 km from KLCC, UNESCO in July 2025 | Wikipedia: [Forest Research Institute Malaysia](https://en.wikipedia.org/wiki/Forest_Research_Institute_Malaysia) (read) |
| 59 football fields | 42 ha / 0.714 ha |
| The KL Local Plan 2040 is public | [ppkl.dbkl.gov.my](https://ppkl.dbkl.gov.my/) (opened) |
