# The council can knock down your new kitchen. And send you the bill.

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the hammer in a council cap and the kitchen with a worried oven are new. Logo top right for the whole video.

38 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The council can knock down your new kitchen. And send you the bill. | THE COUNCIL CAN knock down your kitchen, AND SEND YOU the bill | A hammer in a cap flattens the kitchen, then hands over the bill |
| vo02 | Because to build at home, you need a yes from the council first. On paper. | TO BUILD AT HOME, YOU NEED A YES from the council, ON PAPER | The goose hides behind its plan. A kingfisher stamps YES |
| vo03 | And it's not just kitchens. A new roof over the porch, can count too. | NOT JUST KITCHENS, A NEW ROOF over the porch, CAN COUNT TOO | A yellow roof drops over the car |
| vo04 | No yes? They can send a letter. Take it down yourself, by this date. | NO YES?, THEY SEND A LETTER, TAKE IT DOWN yourself, BY THIS DATE | A letter with wings, then a calendar with a red circle |
| vo05 | Ignore it, and they can come and do it. Then you pay. For the hammer. The lorry. Even for storing your fridge. | IGNORE IT?, THEY CAN DO IT, THEN YOU PAY, FOR ALL OF IT, EVEN STORAGE | The goose sleeps on the letters. The hammer comes. A receipt grows: hammer, lorry, fridge |
| vo06 | Now, the scary part. Maybe you didn't build it. The old owner did. The letter, can still come to you. | THE SCARY PART, MAYBE YOU didn't build it, THE OLD OWNER DID, THE LETTER still comes to you | Lightning over the kitchen. The hornbill leaves with a suitcase, and the letter flies to the new owner |
| vo07 | So before you buy, ask for the approved plan. And count the rooms. One too many? Ask why. | BEFORE YOU BUY, ASK FOR THE PLAN, COUNT THE ROOMS, ONE TOO MANY?, ASK WHY | The approved plan has five rooms. The house has six |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The kitchen and the hammer: first frame |

Small print, as on screen: "If it went up without the council's approval." "Street, Drainage and Building Act 1974, Section 70." "Section 70(16). Rules for small works differ, so ask your own council." "A notice to the owner of the land. Section 72(1)." "People inside get at least 30 days' notice. Section 72(6)." "Taking it down, moving things, storing them. Section 72(3), (5)." "The notice goes to the owner of the land. Section 72(1)." "Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

Street, Drainage and Building Act 1974, Act 133 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20133%20(2019).pdf)), read on 26 Dec 2026. The 2025 amendment, Act A1773, does not touch Sections 70 to 72.

| Claim | Section |
|---|---|
| Nobody may put up a building without written permission from the council first | Act 133, 70(1) |
| New foundations, or a new or bigger roof on existing walls or foundations, count as putting up a building when it comes to asking first | 70(16)(b)(i), (ii) |
| The council can serve a notice on the owner of the land to take it down within a set time | 72(1)(b) |
| If the owner does not, the council can do it, and the owner pays | 72(5) |
| The bill covers taking it down, removing the things inside and storing them | 72(3)(a)(i) to (iii) |
| People inside get at least 30 days' notice before the council takes it down | 72(6) |
| The notice goes to the owner of the land, whoever built it | 72(1) |

Left out of the film: the daily fine for ignoring the notice, and the rule that the council's own certificate of the cost is final. Councils also have simpler permits for small works, and the rules differ from council to council.
