# Termites ate your land title. Is the house still yours?

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the land title with a face and the termites with bibs and forks are new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Termites just ate your land title. Is the house still yours? | TERMITES ATE your land title, IS THE HOUSE still yours? | Four termites eat the title in its wooden box, and burp |
| vo02 | Yes. Breathe. Your title has a twin. | YES, BREATHE, IT HAS A TWIN | The goose breathes out. A second title comes in with a crown |
| vo03 | The one you keep at home, is only a copy. The real one sleeps at the land office. | THE ONE AT HOME, IS ONLY A COPY, THE REAL ONE sleeps here | The chewed one in the drawer; the real one tucked in at the land office |
| vo04 | And that's the one that counts. Your name is in there, safe. | THIS ONE COUNTS, YOUR NAME is safe | The real title goes in a vault. The termites bounce off |
| vo05 | So ask for a new copy. In writing. Show them what happened, and pay a fee. | ASK FOR A COPY, IN WRITING, SHOW THEM what happened, PAY A FEE | The goose at the land office counter, with the leftovers |
| vo06 | Then they announce it, in the government gazette. And they tell your bank. In case someone is hiding the old one. | THEY ANNOUNCE IT, THEY TELL YOUR BANK, IS SOMEONE hiding the old one? | A spinning newspaper, a letter to the bank, and a hornbill caught by a torch |
| vo07 | But until the new one is ready, selling is hard. So keep it somewhere dry. And please. Not in a wooden box. | UNTIL IT'S READY selling is hard, KEEP IT DRY, NOT IN A wooden box | The house behind bars, then a dry box under an umbrella. The wooden one is full of termites |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The title and the termites: first frame |

Small print, as on screen: "National Land Code, Sections 85 to 87." "Except in cases like fraud. National Land Code, Sections 89, 340." "For a title that is lost, or destroyed in whole or in part. Sections 166, 169." "And everyone else with a registered interest. Section 168." "A transfer needs the title document. Sections 294, 306." "Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

National Land Code (Revised 2020), Act 828 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf)), read on 26 Dec 2026.

| Claim | Section |
|---|---|
| Every title has a register document, kept by the land office, and an issue document for the owner, which is a copy of it | Act 828, 85 to 87 |
| The registered one is conclusive evidence of who owns the land, subject to things like fraud | 89 and 340 |
| The owner can apply for a new title when the issue document is lost, or destroyed in whole or in part | 166(1)(d), (2), (3) |
| The applicant pays the fee before it is issued | 169 |
| A notice goes in the Gazette, and to everybody with a registered interest, such as the bank | 168 |
| A transfer has to come with the issue document of title | 294(2)(a), 306(a)(i) |

Left out of the film: with a home loan, the bank usually keeps the title, so your copy is rarely in a drawer. Newer titles are kept on a computer; the same idea applies.
