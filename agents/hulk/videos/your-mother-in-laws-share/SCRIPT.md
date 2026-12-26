# Your mother-in-law could own part of your home

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the mother-in-law, the half house on wheels and the inheritance cake are new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your mother-in-law, could own part of your home. Here's how. | YOUR MOTHER-IN-LAW could own part of your home, HERE'S HOW | She paints her part of the living room purple and hangs up a sign: HERS |
| vo02 | You and your husband buy a home. Half, half. Then one day, he's gone. And he never wrote a will. | YOU BUY A HOME, HALF, HALF, THEN ONE DAY he's gone, NO WILL | The house is split down the middle. The husband floats up. His will is blank |
| vo03 | You'd think his half comes to you. It doesn't. | HIS HALF IS YOURS?, IT DOESN'T COME to you | His half rolls in on wheels, stops, and rolls away |
| vo04 | The law cuts it, like a cake. Half for the children. A quarter for you. And a quarter, for his parents. | THE LAW CUTS IT, CHILDREN: HALF, YOU: A QUARTER, HIS PARENTS: a quarter | His half is a cake, cut in three |
| vo05 | No children? Then his parents get even more. Half. | NO CHILDREN?, HIS PARENTS get half | The cake is cut in two. The mother-in-law brings a bigger fork |
| vo06 | And here's the fun part. A co-owner can use the whole home. Yes. Even the kitchen. | THE FUN PART, A CO-OWNER CAN USE the whole home, YES. EVEN the kitchen | She walks through every room, then stirs a pot |
| vo07 | The fix is one piece of paper. A will. So write it. Both of you. | ONE PIECE OF PAPER, A WILL, SO WRITE IT, BOTH OF YOU | Two wills are signed side by side |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The living room before the paint: first frame |

Small print, as on screen: "If there is no will. For non-Muslims." "Both names on the title, in equal shares." "Not on its own. National Land Code, Section 343." "For non-Muslims, after his debts are paid. Distribution Act 1958, Section 6." "Half of his half. For non-Muslims. Muslim families follow different rules." "National Land Code, Section 343." "Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

Distribution Act 1958, Act 300 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20300.pdf)) and National Land Code (Revised 2020), Act 828 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf)), read on 26 Dec 2026.

| Claim | Section |
|---|---|
| When a co-owner dies, that share goes to their estate. It does not pass to the other owner by itself | Act 828, 343(1)(c) |
| No will, with a wife or husband, children and a parent: a quarter, a half and a quarter | Act 300, 6(1)(g) |
| No will, no children, with a wife or husband and a parent: half and half | Act 300, 6(1)(b) |
| It is shared out after the costs and debts of the estate | Act 300, 6(1) |
| The Act does not cover the estate of a Muslim | Act 300, 2 |
| A co-owner may use the whole of the land | Act 828, 343(1)(b) |

Left out of the film: if his parents have already died, the wife or husband gets a third and the children two thirds, 6(1)(e). In practice the family often sells or agrees who keeps the home.
