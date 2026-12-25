# Don't trust your property agent. Scan them

**Status: built 25 Dec 2026, not queued.** Suggested: any free day in February 2027.

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own. Logo top right for the whole video.

38 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Don't trust your property agent. Not even ours. Scan them. | DON'T TRUST YOUR PROPERTY AGENT, NOT EVEN OURS, SCAN YOUR AGENT | A goose with a fox's tail at an airport belt. A phone scan shows the fox inside |
| vo02 | In Malaysia, every real negotiator carries a tag. A photo. A number. And a QR code. | REAL AGENTS carry a tag, A PHOTO, A NUMBER, A QR CODE | A hornbill gets a tag, filled in word by word |
| vo03 | Scan it. It should open the official register. Same face. Same name. Same agency. | SCAN IT, SAME FACE, SAME NAME, SAME AGENCY | A phone reads the tag, three ticks |
| vo04 | But check the web address. Scammers make QR codes too. The real one ends in .gov.my. | SCAMMERS make QR codes too, THE REAL ONE ends in .gov.my | A fox runs a QR machine. Two made-up addresses are crossed out, one is ticked |
| vo05 | No tag? No number? That's an illegal broker. The fine is up to RM300,000. Or 3 years in jail. Or both. | NO TAG? NO NUMBER? THAT'S AN ILLEGAL BROKER, RM300,000 at most, 3 YEARS IN JAIL | The fox in a line-up, a pile of coins, bars come down |
| vo06 | And your deposit? Never into the agent's own account. | YOUR DEPOSIT? never the agent's own account | An envelope passes the fox and goes into a safe marked "client account" |
| vo07 | So scan first. Pay later. | SCAN FIRST, PAY LATER | Two cards |
| vo08 | Follow senanghomes, for more info. | Follow senanghomes, for more info | The belt again: first frame |

Small print, as on screen: "Our own drawing, not a real tag or code." "The register of the Board of Valuers, Appraisers, Estate Agents and Property Managers." "Up to RM300,000, up to 3 years, or both. Act 242, Section 30." "It goes to the agency's client account, the lawyer or the developer."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

"Read" means the page itself was opened. "Search summary" means only the search result was read, because the site is closed to this machine.

| Claim | Source |
|---|---|
| Registered negotiators carry a tag with a photo, a number and a QR code | [MIEA](https://miea.com.my/node/2101), [StarProperty](https://www.starproperty.my/news/property-news/stern-warning-issued-to-unlicensed-real-estate-agents/93692) (search summaries) |
| Fine up to RM300,000, up to 3 years in jail, or both (Act 242, section 30) | same two; the copy of the Act on lom.agc.gov.my is older than the 2018 change, so the amount rests on them |
| The deposit goes to the agency's client account, the lawyer or the developer | [PropertyGuru](https://www.propertyguru.com.my/property-guides/what-is-an-earnest-deposits-815) (search summary) |
| Fake QR codes are used in scams | [The Star, Sept 2026](https://www.thestar.com.my/news/nation/2026/09/03/cops-qr-code-scams-on-the-rise) (search summary) |
