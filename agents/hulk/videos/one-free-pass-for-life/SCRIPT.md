# You get one free pass on this tax. In your whole life.

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the golden ticket, the taxman with his fork and the pie are new. Logo top right for the whole video.

36 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You get one free pass, on this tax. One. In your whole life. | ONE FREE PASS on this tax, ONE in your whole life | A golden ticket dances in a museum case |
| vo02 | Sell your home for more than you paid, and the taxman wants a slice. | SELL FOR MORE than you paid, THE TAXMAN wants a slice | The coins grow taller: GAIN. A kingfisher in a bowler hat arrives with a fork |
| vo03 | In the first three years, he takes thirty percent of the gain. Year four, twenty. Year five, fifteen. | FIRST 3 YEARS, 30% OF THE GAIN, YEAR 4: 20%, YEAR 5: 15% | The gain is a pie. The taxman's slice gets smaller each time |
| vo04 | And from year six? Nothing. | FROM YEAR 6?, NOTHING | The whole pie stays. The taxman cries |
| vo05 | Can't wait that long? That's what the pass is for. Use it on one home, and the tax on that gain is gone. | CAN'T WAIT?, THAT'S WHAT the pass is for, USE IT on one home, THE TAX IS gone | The ticket is stuck on the roof. The TAX sign goes up in smoke |
| vo06 | But then it's used up. You can't take it back. And you never get another. | IT'S USED UP, NO TAKING IT BACK, YOU NEVER GET another | USED is stamped on the ticket. It flies away, and the case is empty |
| vo07 | So don't waste it. If you've kept your home till year six, it's already free. Save the pass. | DON'T WASTE IT, KEPT YOUR HOME till year six?, ALREADY FREE, SAVE THE PASS | Six years go by, 0% TAX. The ticket goes to sleep in a safe |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The ticket in its case again: first frame |

Small print, as on screen: "Real property gains tax. For citizens and permanent residents." "Only on the gain, not the whole price." "Citizens and permanent residents. Real Property Gains Tax Act 1976, Schedule 5." "A home for living in, chosen in writing. Section 8 and Schedule 3." "Schedule 3, paragraph 9." "You still file the tax forms. General information, not tax advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

All from the Real Property Gains Tax Act 1976, Act 169, online version as at 1 Jan 2026, read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/3345906_BI/Act%20169%20(Online%202026).pdf). A web search found no change for citizens in Budget 2027. The Finance Bill itself was not read.

| Claim | Section |
|---|---|
| Citizens and permanent residents pay 30% of the gain in the first three years, 20% in the fourth, 15% in the fifth, nothing from the sixth | Schedule 5, Part I |
| Their private residence can be exempt | 8 |
| For one private residence only, chosen by the owner; no further exemption after that; the choice cannot be undone | Schedule 3, paragraph 9(1) |
| A private residence is a home owned by a person and lived in, or fit to live in | Schedule 3, paragraph 4 |

Left out of the film: companies, foreigners and gifts follow other rates and rules, and a small part of every gain is exempt anyway. The film says so only as "for citizens and permanent residents".
