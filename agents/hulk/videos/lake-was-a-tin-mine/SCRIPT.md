# This lake was a tin mine

**Status: built 25 Dec 2026, not queued.** Suggested: any free day in February 2027.

**Style:** a real pop-up book (owner: "pop up paper style"), built live in 3D with three.js: turn a page and one spread folds flat while the next stands up. Paper textures from `cheras-trousers`; book, scenes and copy are our own. Headline font: Lilita One (open licence, in `assets/fonts`). Logo top right for the whole video.

40 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This lake was the biggest open tin mine in the world. | THIS LAKE, WAS A TIN MINE | The lake page. A miner pops out of the water |
| vo02 | They dug, and they dug. More than 100 metres down. | THEY DUG, AND DUG, 100+ METRES DEEP | The page turns. The paper ground drops, step by step |
| vo03 | Deep enough to hide a 30-storey condo. | IT COULD HIDE A 30-STOREY CONDO | A condo is lowered on strings until only its roof is left |
| vo04 | In the 1980s, the tin ran out. The digging stopped. And water filled the hole. | THE 1980s, THE TIN RAN OUT, THEN IT FILLED UP | A "No more tin" sign, rain, paper water rises. The condo floats up in a swim ring |
| vo05 | Today, it's hotels, a mall, a golf course, and homes. | TODAY, HOTELS, A MALL, GOLF, AND HOMES | Each one pops up on its word |
| vo06 | But KL was full of tin mines. Under a third of the city, the ground is deep, and soft. | BUT KL WAS FULL OF TIN MINES, UNDER 1/3 OF KL, DEEP, SOFT GROUND | Nine blocks: nine pits, then nine groups of buildings. Three sink into mud |
| vo07 | So good buildings stand on legs. Piles, that go down through the mud. Some in KL go 90 metres down. | GOOD BUILDINGS STAND ON LEGS, PILES, SOME IN KL GO 90 METRES DOWN | The condo stands up in red boots. The boots become piles that go down to the rock |
| vo08 | So before you buy, ask one question. How deep do the piles go? | ASK ONE QUESTION, HOW DEEP DO THE PILES GO? | The curtain lifts off the condo's legs. The agent: "Errr..." |
| vo09 | Follow senanghomes, for more info. | FOLLOW SENANGHOMES, FOR MORE INFO | The lake page again: first frame |

Small print, as on screen: "The Hong Fatt mine at Sungai Besi, now the Mines lake." "Measured at about 114 m in 1979." "About a third of KL, by engineers' estimates. Each site is different." "Some tall towers. Every site is different." "Ask for the soil report and the piling record."

Voice: local Kokoro, `bm_george`, 1.15x. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

"Read" means the page itself was opened. "Search summary" means only the search result was read, because the site is closed to this machine.

| Claim | Source |
|---|---|
| The mine at Sungai Besi, once the largest open-cast tin mine in the world, now a lake with hotels, a mall, a golf course and homes | Wikipedia: [Sungai Besi](https://en.wikipedia.org/wiki/Sungai_Besi), [Mines Wellness City](https://en.wikipedia.org/wiki/Mines_Wellness_City) (read) |
| 114 m deep in 1979, planned to 146 m | [Inspection report, Mineral Resources Tasmania](https://www.mrt.tas.gov.au/mrtdoc/tasxplor/download/79_1373/79-1373.pdf) (read) |
| Closed in the 1980s | [The Diggings / USGS](https://thediggings.com/mines/usgs10303764) (search summary) |
| About a third of KL has deep, very soft ground over limestone; foundations up to 90 m | [OneMine synopsis](https://onemine.org/documents/foundations-on-karstic-limestone-in-kuala-lumpur-malysia-synopsis) (search summary) |
| 30 storeys is about 100 m | about 3.2 m a floor |
