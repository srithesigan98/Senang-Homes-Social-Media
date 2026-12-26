# Your baby can't own a house.

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the baby chick with a dummy, the crayon and the piggy-bank house are new. Logo top right for the whole video.

38 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your baby, can't own a house. Not even a very rich baby. | YOUR BABY can't own a house, NOT EVEN a very rich baby | A chick in a nappy reaches out with a key. Then it gets a crown, sunglasses and a pile of coins. Still no |
| vo02 | A company can own land. Even a foreign embassy can. But not a baby. | A COMPANY CAN, AN EMBASSY CAN, NOT A BABY | An office tower and an embassy get a tick. The baby cries |
| vo03 | You have to be eighteen. Before that, your name can't go on the title. | YOU MUST BE 18, NO NAME on the title | The baby stands on its blocks, far below the line. Its name bounces off the title |
| vo04 | And a baby can't sign a contract. Nice try, crayon. | BABIES CAN'T SIGN, NICE TRY crayon | The crayon draws a house on the contract. The stamp comes down |
| vo05 | So a grown-up holds the house for them. That's called a trustee. The word goes right on the title. | A GROWN-UP HOLDS IT, THE TRUSTEE, IT'S ON THE TITLE | The goose carries the house on its head. The words "as trustee" fly onto the title |
| vo06 | But careful. From then on, it's the child's house. Not your piggy bank. The land office can even put a lock on it. | BUT CAREFUL, IT'S THE CHILD'S, NOT YOUR piggy bank, THE LAND OFFICE can lock it | The house turns into a pig. Chains and a padlock go on |
| vo07 | Then on birthday number eighteen, the house can be theirs. Best present ever. And impossible to wrap. | BIRTHDAY 18, IT CAN BE THEIRS, BEST PRESENT, IMPOSSIBLE to wrap | The chick grows up over the cake. The wrapping paper tears |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The baby and the key: first frame |

Small print, as on screen: "Not in their own name." "Under conditions. National Land Code, Sections 43, 205." "Age of Majority Act 1971, Section 2." "National Land Code, Sections 43, 205." "Contracts Act 1950, Section 11." "Registered 'as trustee'. National Land Code, Section 344." "Get a lawyer to write the trust deed." "A Registrar's caveat, to protect a minor. Section 320." "If the trust says so. It takes a transfer. Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

National Land Code (Revised 2020), Act 828 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf)), Age of Majority Act 1971, Act 21 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%2021.pdf)) and Contracts Act 1950, Act 136 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20136.pdf)), read on 26 Dec 2026.

| Claim | Section |
|---|---|
| Land can go to people who are not minors, to companies with the power to hold land, and to foreign governments and organisations allowed to hold it | Act 828, 43(a) to (c) |
| The same list decides who can receive land in a sale or transfer | Act 828, 205(2) |
| A person is a minor until 18 | Act 21, 2 |
| A minor cannot make a binding contract | Act 136, 11 |
| Land can be registered in someone's name "as trustee", and the words go on the title | Act 828, 344(1) |
| The land office can enter a Registrar's caveat to protect a minor's interests | Act 828, 320(1)(b)(ii) |

Left out of the film: when a child inherits, the share is held by a trustee or the person running the estate until the child is old enough. At most four trustees can hold one home, Section 344(4) and the Trustee Act 1949. Tax is a separate question.
