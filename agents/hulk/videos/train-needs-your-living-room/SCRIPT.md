# The train needs your living room

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the train with a face, the lifted plot of land and the full carriages are new. Logo top right for the whole video.

38 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The train, needs your living room. Can they just take it? | THE TRAIN NEEDS your living room, CAN THEY TAKE IT? | A train looks in through the wall. The tea goes flying |
| vo02 | Yes. If the land is needed for the public, the state can take it. Even if you say no. | YES, IF THE PUBLIC needs the land, THE STATE CAN take it, EVEN IF YOU say no | The state's glove lifts the whole plot, with the goose on it holding NO! |
| vo03 | But they have to pay you. The market price. And the cost of moving house. | THEY MUST PAY, THE MARKET PRICE, + MOVING HOUSE | A house on a scale against coins. Then the sofa leaves on a lorry |
| vo04 | First, there's a hearing. You say what your home is worth. But ask for too little, and that's the most you'll get. | FIRST, A HEARING, YOU SAY WHAT your home is worth, ASK TOO LITTLE?, THAT'S THE MOST you'll get | The owl listens. Then a ceiling drops: YOUR ASK. The other coins bounce off it |
| vo05 | And don't build a new kitchen now. After the official notice, it usually won't count. | DON'T BUILD a new kitchen now, AFTER THE NOTICE, IT USUALLY won't count | A shiny new kitchen. The notice lands on it: + 0 |
| vo06 | Extra, because you love the place? The law says no. | EXTRA FOR LOVE?, THE LAW SAYS NO | The goose hugs the house. The hammer says no |
| vo07 | Don't like the price? You can object. But the clock is ticking. You may only have six weeks. | DON'T LIKE IT?, YOU CAN OBJECT, THE CLOCK is ticking, MAYBE ONLY six weeks | OBJECT is stamped on the offer. An alarm clock runs, six weeks fill up |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | A quiet living room again: first frame |

Small print, as on screen: "Land Acquisition Act 1960, Sections 3 and 8." "Reasonable costs, if you have to move out. First Schedule, paragraph 2." "Said at the hearing or in writing. First Schedule, paragraph 4." "After the land is declared as needed. Basic upkeep is different. Paragraph 3." "First Schedule, paragraph 3." "From the award, if you were there. Section 38. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

All from the Land Acquisition Act 1960, Act 486, as at 1 Oct 2022, read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/1745150_BI/011022%20Act%20486_Final.pdf). We did not find a later change, but did not check every amendment since.

| Claim | Section |
|---|---|
| The State Authority may acquire land needed for a public purpose, and declares it | 3(1)(a), 8 |
| The market value counts, and reasonable costs of having to move | First Schedule 2(a), (e) |
| There is an enquiry to hear the claims | 10(1), 12 |
| The award is never more than the amount the person stated or claimed, at the enquiry or in the written statement | First Schedule 4(a), 11(2) |
| Improvements made after the declaration do not count, except what is needed to keep a building in repair | First Schedule 3(f) |
| No extra because the owner does not want to part with the land | First Schedule 3(b) |
| An objection goes to the court within six weeks of the award if the person was there; in other cases six weeks from the notice, or six months | 37, 38(3) |

Left out of the film: an objection about money needs an award above a small amount, 37(2), and strata owners have extra rules.
