# Live in an empty house for 40 years. It's still not yours.

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the snail who grows a beard, his tent and the land title are new. Logo top right for the whole video.

38 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Live in an empty house, for forty years. It's still not yours. | 40 YEARS in an empty house, STILL NOT YOURS | A snail sits on a porch while the calendar runs to 40. His beard grows, the house grows weeds |
| vo02 | In England, it could be. Stay in someone's empty home for ten years, and you can ask to become the owner. | IN ENGLAND? it could be, STAY 10 YEARS, YOU CAN ASK to become the owner | The snail in a bowler hat, in the rain. He asks at the land registry |
| vo03 | In Malaysia? Not after ten years. Not after forty. Not ever. | IN MALAYSIA?, NOT AFTER 10, NOT AFTER 40, NOT EVER | Three calendars, three crosses |
| vo04 | Fix the roof. Plant a garden. Paint it pink. The real owner can still take it back. | FIX THE ROOF, PLANT A GARDEN, PAINT IT PINK, THE REAL OWNER can take it back | He does all three. Then the owner turns up with the key |
| vo05 | Government land? Same thing. Nobody gets it, just by staying. | GOVERNMENT LAND?, SAME THING, NOBODY GETS IT just by staying | The state's glove picks up his tent |
| vo06 | Because here, one thing counts. The name on the title. | ONE THING COUNTS, THE NAME on the title | SNAIL is knocked off the title. GOOSE lands on it |
| vo07 | So check that name, before you pay. And if you own an empty house, go and look. Someone may be watering the plants. | CHECK THAT NAME before you pay, OWN AN EMPTY HOUSE? go and look, SOMEONE MAY BE watering the plants | A magnifying glass on the name. Then the snail, watering somebody's flowers |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | Year 1 on the porch again: first frame |

Small print, as on screen: "Staying there does not make you the owner." "Registered land, and the owner can object. Source: gov.uk" "'For any length of time whatsoever.' National Land Code, Section 341." "Through the court. Section 341." "National Land Code, Section 48." "Except in cases like fraud. National Land Code, Sections 89, 340." "Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

National Land Code (Revised 2020), Act 828, read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf). England: [gov.uk, squatters' rights to property](https://www.gov.uk/squatting-law/squatters-rights-to-property), as shown in a search result on 26 Dec 2026; the page itself was not opened.

| Claim | Section |
|---|---|
| Staying on somebody's land for any length of time does not end the owner's title | 341 |
| No title to state land by staying on it | 48 |
| The register is what proves who owns the land | 89 |
| The registered title is safe, with exceptions such as fraud | 340 |
| England: after 10 years on registered land (12 if not registered), acting as the owner, a person can apply to own it | gov.uk |

Left out of the film: an owner still has to go to court to remove the person, and moving in without permission can be an offence of its own.
