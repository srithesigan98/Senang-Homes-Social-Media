# Found gold in your garden? It's not yours.

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the gold, tin and iron lumps under the grass are new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Found gold in your garden? Sorry. It's not yours. | FOUND GOLD IN YOUR GARDEN? It's not yours, SORRY | A hornbill digs up a shy lump of gold behind the house |
| vo02 | In Malaysia, you own the land. But the metals and minerals inside it? Those belong to the state. | YOU OWN THE LAND, BUT THE METALS and minerals inside it?, BELONG TO the state | The land lifts like a lid. The state's glove takes what is inside |
| vo03 | Gold. Tin. Iron. Even if it's right under your tomatoes. | GOLD, TIN, IRON, EVEN UNDER your tomatoes | Three lumps pop up, the last one under the tomatoes |
| vo04 | And the soil? Dig it. Move it. Use it in your garden. But it can't leave your gate. | AND THE SOIL?, DIG IT, MOVE IT, USE IT in your garden, BUT IT CAN'T leave your gate | A wheelbarrow goes round the garden and stops at the gate |
| vo05 | Selling it by the lorry, without a permit? That can mean up to five years in jail. | SELLING IT? by the lorry, NO PERMIT?, 5 YEARS IN JAIL at most | A lorry full of soil drives out and into a cell |
| vo06 | So what do you own? The top. And as much sky, and ground, as you really need. | SO WHAT IS YOURS?, THE TOP, SOME SKY and some ground | A slice of land with a bit of sky above and ground below |
| vo07 | Found something shiny? Ask the state first. Tell your friends later. | FOUND IT?, ASK THE STATE first, TELL FRIENDS later | The gold goes to the counter first |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The dig again: first frame |

Small print, as on screen: "Minerals not already given away in the title. National Land Code, Section 40." "Taking it out needs a permit. Sections 45 and 70." "A fine, up to 5 years in jail, or both. Section 426." "'As is reasonably necessary.' Section 44." "Start with the land office. Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

All from the National Land Code (Revised 2020), Act 828, read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf).

| Claim | Section |
|---|---|
| Minerals in the ground belong to the state, unless they were already given away | 40 |
| An owner may use the sky above and the ground below as far as "is reasonably necessary" | 44(1)(a) |
| An owner may dig and use soil inside the land's own boundaries | 45(1) |
| Taking it beyond the boundaries needs a permit | 45(2), 70 |
| Taking it out without one: a fine up to RM500,000, up to five years in jail, or both | 426(1) |

Left out of the film: treasure and very old objects have their own laws. We only talk about what is naturally in the ground.
