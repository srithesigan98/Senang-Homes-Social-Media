# Your tenant stopped paying. Don't touch the locks.

**Status: built 26 Dec 2026, not queued. 23 March 2027 went to `boss-gets-the-roof`; waiting for a new date from the owner.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the padlocks with teeth, the sleeping tenant and the court officer are new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your tenant stopped paying. So you change the locks. Big mistake. | YOUR TENANT stopped paying, YOU CHANGE the locks, BIG MISTAKE | A goose reaches for the door. The padlock wakes up and bites |
| vo02 | Even after the tenancy ends, only a court can make them leave. | THE TENANCY ENDS, ONLY A COURT can make them leave | The goose pulls at the tenant's armchair. The court rolls in |
| vo03 | Throw them out yourself? They can sue you, to get back in. | THROW THEM OUT?, THEY CAN SUE to get back in | The tenant flies out, and comes back with court papers |
| vo04 | So what can you do? Ask the court for a warrant. A court officer visits, and lists the furniture. | WHAT CAN YOU DO?, GET A WARRANT, A COURT OFFICER lists the furniture | An owl stamps the warrant. A kingfisher numbers the furniture |
| vo05 | They get five days to pay. If they don't, he can sell it. | FIVE DAYS to pay, NOT PAID?, HE CAN SELL IT | A calendar counts down, then the sofa and TV go under the hammer |
| vo06 | But some things are safe. Their clothes. Their bed. Even the thing in their hand. | SOME THINGS are safe, THEIR CLOTHES, THEIR BED, EVEN THE THING in their hand | The tenant fries an egg in bed and holds on to the pan |
| vo07 | It only covers twelve months of rent. So don't wait. And don't call a locksmith. Call a lawyer. | 12 MONTHS OF RENT, SO DON'T WAIT, NOT A LOCKSMITH, CALL A LAWYER | Twelve months fill up, 13 and 14 fall off. The mole locksmith is swapped for a lawyer |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The goose at the door again: first frame |

Small print, as on screen: "Specific Relief Act 1950, Section 7(2)." "Specific Relief Act 1950, Section 8." "For unpaid rent. Distress Act 1951, Sections 5 to 9." "Unless the court stops the sale. Distress Act 1951, Section 9." "Clothes and bedding they need. Distress Act 1951, Section 8." "The 12 months before you apply. Section 5. Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

Specific Relief Act 1950, Act 137 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/15702_BI/137%20SPECIFIC%20RELIEF%202006.pdf)) and Distress Act 1951, Act 255 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20255.pdf)), read on 26 Dec 2026.

| Claim | Section |
|---|---|
| When a tenancy has ended and the tenant stays, the owner can only get the place back through the court | Act 137, 7(2) |
| A person put out without consent, and not by law, can sue to get back in | Act 137, 8 |
| The landlord can ask the court for a warrant of distress for unpaid rent | Act 255, 5(1) |
| The bailiff seizes and lists the property | Act 255, 7 and 9 |
| The tenant has five days to pay. The sale date is at least six days away. The court can stop it | Act 255, 9 |
| Not seizable: things in actual use in a person's hands, and necessary clothing and bedding | Act 255, 8(a), (c) |
| Only rent for the 12 months before the application | Act 255, 5(1) |

Left out of the film: Malaysia has no separate tenancy law for homes yet. The government was still finalising that bill in August 2026 ([The Edge](https://theedgemalaysia.com/node/813271)). If it passes before the posting date, check this film again.
