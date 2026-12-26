# This tiny bill can eat your house

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the hungry little land rent bill is new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This tiny bill, can eat your house. | THIS TINY BILL can eat your house | A tiny bill with a knife and fork opens like a mouth, eats the house and burps out the key |
| vo02 | It's called land rent. Cukai tanah. It comes once a year, and it's very easy to forget. | LAND RENT Cukai tanah, ONCE A YEAR, EASY TO FORGET | The bill waves, a year wheel turns, junk mail buries it |
| vo03 | But from June, you're late. Then the land office can send a notice. Pay it all, in three months. | FROM JUNE, YOU'RE LATE, THE LAND OFFICE sends a notice, PAY IT ALL in three months | The bill bursts out as a monster. A robot clerk holds up a notice, three months land |
| vo04 | Want to pay half? They can't take half. | WANT TO PAY HALF?, THEY CAN'T take half | A hornbill snaps a coin in two. The clerk shakes its head |
| vo05 | And if you still don't pay? The state can take the land. And the house on it. You get nothing. | STILL DON'T PAY?, THE STATE CAN take the land, AND THE HOUSE on it, YOU GET nothing | Two giant gloves lift the land like a carpet, with the house on it. A zero and a moth |
| vo06 | Live in a condo? In some states, your home gets its own bill. Same rule. | LIVE IN A CONDO?, IN SOME STATES you get your own bill, SAME RULE | Little bills behind every condo door. All turn into monsters |
| vo07 | Just bought a home? Check that the bill has your name. And pay it before June. | JUST BOUGHT?, CHECK THE BILL has your name, PAY IT before June | OLD OWNER flips to YOUR NAME. Fed one coin, the monster shrinks and purrs |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The tiny bill again: first frame |

Small print, as on screen: "Due on 1 January every year. National Land Code, Section 94." "Form 6A. Sections 94 and 97." "Not a sen less than the notice says. Section 100." "No compensation. You can ask for it back, with a penalty. Sections 100, 131, 133." "Parcel rent, cukai petak. Strata Titles Act, Sections 23C to 23H." "Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

From the National Land Code (Revised 2020), Act 828 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf)) and the Strata Titles Act 1985, Act 318 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/1694341_BI/Act%20318%20Muktamad_28122021.pdf)), both read on 26 Dec 2026.

| Claim | Section |
|---|---|
| Land rent is due on 1 January, and late from 1 June if not paid by the end of May | Act 828, 94(2) |
| The land office can send a notice in Form 6A: pay everything within three months | Act 828, 97 |
| The full sum must be paid. Less is not accepted, and then the land is forfeited | Act 828, 100 |
| Forfeited land goes to the state with the buildings on it, without compensation | Act 828, 131 |
| The old owner can ask to have it undone, on terms that include a penalty | Act 828, 133 |
| In states that have switched it on, each strata home gets its own bill, parcel rent, with the same dates | Act 318, 4C, 23C(6) |
| Same three months, same rule about paying less, same end | Act 318, 23E, 23H |

Left out of the film: the bank or a tenant may pay the notice to save the land (Act 828, 98). We do not name the states with parcel rent, as the list changes by gazette.
