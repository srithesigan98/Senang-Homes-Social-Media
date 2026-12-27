# When are you buying a house?

**Status: built 27 Dec 2026, on the calendar for 10 March 2027 (Hari Raya Aidilfitri, day 1), 8:30pm.** The owner picked it from three stories. The date follows the moon sighting, so check it the week before.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, with the hornbill as the lead. World, characters and copy are our own. Logo top right for the whole video.

38 s, 120 beats a minute, loops into its first frame.

**The question every Malaysian knows.** An auntie with enormous glasses asks it every Raya. The hornbill hides, she finds him, and she hands him a green packet "for your deposit". There is RM10 in it. The rest of the film is the sum: how many green packets make a deposit, and how many Rayas is that?

- **Hook (0-1.4 s):** the auntie fills the frame. The hornbill is a small reflection in both lenses.
- **He hides (1.4-10 s):** behind the ketupat, under the table, inside the rendang.
- **The packet (10-16 s):** "For your deposit!" Inside: RM10, and a moth.
- **The sum (17-25 s):** a home sliced into ten, one slice is the deposit, and the slice is 5,000 packets. All 5,000 are really drawn. One lights up: 4,999 to go.
- **The wait (25-31 s):** one packet a Raya. The years run to 6877. He grows a beard and moves in on another planet.
- **Payoff (31-34 s):** a saucer lands. It's the auntie: "When are you buying the second one?"
- **Loop:** the camera flies into her glasses, which is frame 0.
- **CTA (owner, 28 Dec 2026):** only the wish, "Selamat Hari Raya. Maaf zahir dan batin.", and "Follow senanghomes for more information like this."

| id | voice | spoken | on screen |
|---|---|---|---|
| vo01 | auntie | When are you buying a house? | WHEN ARE YOU BUYING A HOUSE? |
| vo02 | narrator | Every Raya. Same auntie. Same question. | EVERY RAYA, SAME QUESTION |
| vo03 | narrator | So he hides. Behind the ketupat. Under the table. Inside the rendang. | SO HE HIDES / BEHIND THE KETUPAT / UNDER THE TABLE / INSIDE THE RENDANG |
| vo04 | narrator | She finds him. Every time. And gives him a green packet. | SHE FINDS HIM / A GREEN PACKET |
| vo05 | auntie | For your deposit! | FOR YOUR DEPOSIT! |
| vo06 | narrator | Inside: ten ringgit. | INSIDE RM10 |
| vo07 | narrator | A half million ringgit home usually needs ten percent down. That's five thousand green packets. | A HALF-MILLION HOME USUALLY NEEDS 10% DOWN / THAT'S 5,000 GREEN PACKETS |
| vo08 | narrator | One down. Four thousand, nine hundred and ninety-nine to go. | 1 DOWN, 4,999 TO GO |
| vo09 | narrator | At one packet a Raya, he moves in, in the year sixty-eight seventy-seven. | ONE A RAYA / MOVE-IN YEAR 6877 |
| vo10 | auntie | When are you buying the second one? | WHEN ARE YOU BUYING THE SECOND ONE? |
| vo11 | narrator | Follow Senang Homes, for more information like this. | SELAMAT HARI RAYA / Maaf zahir dan batin / FOLLOW SENANGHOMES for more information like this |

Small print, as on screen:

- vo02: "Selamat Hari Raya Aidilfitri!"
- vo07: "Our own example: a RM500,000 home with a 90% loan. Fees and stamp duty come on top." Then "10% of RM500,000 is RM50,000: 5,000 packets of RM10. All 5,000 are drawn here."
- vo09: "Our own sum: 4,999 more Rayas, one about every 354 days."

Voices: local Kokoro. Narrator `bm_george` at 1.2x, auntie `bf_emma` (columns 3 and 4 of `tools/lines.tsv`).

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q high`. The picture is one file, `assets/lib/world.js`. The sounds come from the earlier reels in this series.

## Where each claim comes from

| Claim | Source |
|---|---|
| A half million ringgit home usually needs ten percent down | Our own example, with a 90% loan, the same illustration as on our own project pages. In the standard sale contract for homes with strata title (Housing Development (Control and Licensing) Regulations, Schedule H) the buyer pays 10% at signing: [HBA copy](https://www.hba.org.my/laws/housing_reg/2002/schedule_h.htm), read for `late-keys`. "Usually", because banks can lend less, and some schemes more |
| 5,000 green packets | RM50,000 / RM10. The wall is 100 by 50 packets |
| The year 6877 | Our own sum. One Islamic year is 12 lunar months, 354.367 days on average. 4,999 more of them after March 2027 are 4,850.2 calendar years: 2027.2 + 4,850.2 = 6877.3 |
| Fees and stamp duty come on top | General knowledge, no amount given |

Not claimed: what a real auntie gives, how long saving really takes, any loan approval. The sum leaves out interest, savings and price changes on purpose; it is a joke about one packet a year.
