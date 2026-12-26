# You won this house at an auction. Now, run!

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the angry clock, the auction crowd and the piggy bank are new. Logo top right for the whole video.

30 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You just won this house, at an auction. Now, run! | YOU WON THIS HOUSE, Now, run! | A goose gets the key at the auction. An angry clock steps in and chases it |
| vo02 | Auction homes can look cheap. But here's the catch. | AUCTION HOMES can look cheap, BUT HERE'S the catch | A house on a fishing hook, with a CHEAP? tag |
| vo03 | When the hammer falls, a clock starts. One hundred and twenty days, to pay the rest. | THE HAMMER FALLS, A CLOCK STARTS, 120 DAYS to pay the rest | The hammer hits, the clock wakes up, the days count down |
| vo04 | Need more time? The law says, no extension. | NEED MORE TIME?, THE LAW SAYS, NO EXTENSION | The goose pulls the clock's hand back. A law book stamps NO EXTENSION |
| vo05 | One day late, and your deposit is gone. Ten percent, of the starting price. | ONE DAY LATE, YOUR DEPOSIT is gone, 10 PERCENT of the starting price | It trips at DAY 121. The piggy bank flies away. One coin of ten |
| vo06 | And guess where it goes? It helps pay off the old owner's loan. | GUESS WHERE?, IT PAYS OFF the old owner's loan | The deposit shrinks the old owner's ball and chain marked LOAN |
| vo07 | So talk to a bank first. Then raise your hand. | BANK FIRST, THEN RAISE your hand | The bank first, then the number goes up. The clock is small and calm |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The key again: first frame |

Small print, as on screen: "Court and land office auctions. Other auctions have their own terms." "'No extension of the period.' National Land Code, Sections 257, 263." "The starting, or reserve, price." "After the costs of the sale. Section 267A." "Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

All from the National Land Code (Revised 2020), Act 828, read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf).

| Claim | Section |
|---|---|
| The order for sale sets a reserve price. A bidder needs ten percent of it to bid, and it becomes the deposit | 257(1), 263(2) |
| The rest must be paid within 120 days of the sale, with "no extension" | 257(1), 263(2) |
| Not paid in time: the deposit is forfeited | 257(1), 263(2), 267A |
| The forfeited money first pays the costs of the sale, then goes against what the old owner owes the bank | 267A, 268(1) |

Left out of the film: homes without their own title yet are sold by the bank under its own terms, so the days and the deposit can differ. The small print says so.
