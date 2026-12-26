# Someone can freeze your house sale

**Status: built 26 Dec 2026, queued for 10 March 2027, 20:30 MYT.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the penguin and the counter robot are new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Someone can freeze your house sale. Just by saying, "that's mine!" | SOMEONE CAN FREEZE YOUR HOUSE SALE, JUST BY SAYING "that's mine!" | A hornbill hands a goose the key under a SOLD sign. A snowball lands and freezes everything. A penguin plants a MINE! flag |
| vo02 | In Malaysia, it's called a private caveat. One form, at the land office. | IT'S CALLED a private caveat, ONE FORM at the land office | The penguin slides a form to a robot clerk. A waiting room of penguins with the same form |
| vo03 | And here's the scary part. The land office won't check if the claim is true. | THE SCARY PART, THE LAND OFFICE WON'T CHECK if the claim is true | The form rides past a sleeping "is it true?" robot, the gate opens, it is stamped ENTERED |
| vo04 | Once it's in, your sale can't be registered. No new name on the title. For up to six years. | YOUR SALE can't be registered, NO NEW NAME on the title, UP TO 6 YEARS | The land title in ice: the pen bounces off. Six ice cubes, the goose snowed in, with a beard |
| vo05 | So how do you melt it? Apply to remove it. They get two months. No court order? The freeze is gone. | HOW DO YOU MELT IT?, APPLY to remove it, THEY GET 2 MONTHS, NO COURT ORDER?, GONE! | A hair dryer marked Form 19H, two months tear off, the ice bursts |
| vo06 | And if they had no good reason? They must pay for your loss. | NO GOOD REASON?, THEY MUST PAY for your loss | "umm…", then coins fly from the penguin into a sack marked LOSS |
| vo07 | But if you're the buyer, the ice is yours. Your lawyer can freeze the home, so nobody else can take it. | YOU'RE THE BUYER?, THE ICE IS YOURS, YOUR LAWYER can freeze it, SO NOBODY ELSE can take it | A kingfisher lawyer puts an ice dome over the goose and the house. Three penguins bounce off |
| vo08 | Follow senanghomes, for more info. | Follow senanghomes, for more info | The sale again: first frame |

Small print, as on screen: "With a fee, and a sworn statement of why they have a right to the home." "It enters the caveat without asking if the claim is valid. Act 828, Section 324." "Unless it is removed sooner. Section 328." "Form 19H. A court can give them more than two months. Section 326." "For a caveat with no reasonable cause. Section 329." "After you sign to buy. Ask your lawyer first. Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

All from the National Land Code (Revised 2020), Act 828, sections 322 to 329 and the start of 385 read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf). The government site lists no change to the Act itself since then.

| Claim | Section |
|---|---|
| Someone who claims a right to the home can ask for a private caveat, in Form 19B, with a fee and the grounds sworn in a statutory declaration | 323(1) to (3) |
| The land office enters it "without being concerned to enquire into the validity of the claim" | 324(1) |
| While it stands, a sale signed by the owner can't be registered on the title; the land office must reject it | 322(2) and (6) |
| It lapses six years after it took effect, if nothing removed it sooner | 328(1) |
| The owner can apply in Form 19H to have it removed. It lapses after two months unless a court extends the time | 326(1) to (2) |
| Whoever enters or keeps a caveat "wrongfully or without reasonable cause" is liable to pay for the damage or loss | 329(1) |
| A buyer can enter one: a person claiming "any right to such title or interest" | 323(1)(a) |
| A land search shows what is entered on the title (caption only) | 385(2) |

Left out of the film: a sale already handed in before the caveat still goes through (322(4)), and a court can also remove it at any time (327).
