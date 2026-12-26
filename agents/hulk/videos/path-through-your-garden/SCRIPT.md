# Your neighbour can get a path through your garden

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the goats, the goose on a bicycle and the map are new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your neighbour can get a path, right through your garden. Even if you say no. | YOUR NEIGHBOUR'S PATH through your garden, EVEN IF YOU say no | A path rolls out past a hornbill in a deck chair. A goose on a bicycle, then goats |
| vo02 | Here's why. Some land has no road. It's stuck, behind other people's land. | HERE'S WHY, SOME LAND has no road, IT'S STUCK behind other people's land | A map from above: the goose's plot has neighbours on every side |
| vo03 | So the owner asks the land office. And they can draw a path, to a public road. Or a river. Or even, a railway station. | ASK THE LAND OFFICE, THEY DRAW A PATH, TO A ROAD, OR A RIVER, OR EVEN a railway station | A form at the counter, then a big pencil draws the three ways out |
| vo04 | They also have to decide. Can cars use it? Can animals? | THEY DECIDE, CARS?, ANIMALS? | The robot clerk thinks about a car sign and a goat sign while both wait |
| vo05 | Then it goes on your title. Sell the land, and the path stays. | IT GOES ON your title, SELL THE LAND, the path stays | The path rolls across the land title. SOLD, and the goats still come |
| vo06 | The good news? You get paid for it. | THE GOOD NEWS, YOU GET PAID | A money bag lands next to the hornbill |
| vo07 | So before you buy land, check two things. Is there a road in? And is there a path through? | BUYING LAND?, CHECK 2 THINGS: a road in? a path through? | A goose with a magnifying glass ticks both |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The deck chair again: first frame |

Small print, as on screen: "Called a Land Administrator's right of way." "Only after an enquiry. National Land Code, Sections 387 to 390." "Section 390." "Sections 388, 391." "The land office sets the amount. Section 393." "Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

All from the National Land Code (Revised 2020), Act 828, read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf).

| Claim | Section |
|---|---|
| The land office can create a right of way over someone's land, from another plot to a "public terminal" | 387 to 390 |
| A public terminal is the foreshore, a river, a railway station or a public road | 387 |
| The owner who needs it applies in Form 28A. The land office holds an enquiry and orders it if it is expedient | 389, 390 |
| The order must say if animals and vehicles may use it | 390 |
| It is entered on the title | 391 |
| It runs with the land, so a new owner keeps it | 388(2) |
| The owner of the land it crosses gets compensation, set by the land office | 393 |

Left out of the film: the path can also be ended later when it is no longer needed (395).
