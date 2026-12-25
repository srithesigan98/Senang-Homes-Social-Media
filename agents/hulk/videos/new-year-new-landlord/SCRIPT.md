# New year, new me: landlord

43.2 s · 9:16 · 30 fps · paper collage, Vox style · loops: the last frame is the first · logo top right throughout ·
voice: Kokoro bm_george (local, free) · English voice and captions

**For:** people who make "buy a place and rent it out" their New Year resolution, and have never done the sum.
**When:** New Year's Day, Friday 1 January 2027, 20:30 MYT (owner, 2026-12-25: "one for new year as well. new year new me, getting into property investment is the theme content").
**Hook (0:00):** a hand puts a house on someone's shoulders. "New year, new me: landlord."
**Open loop:** "The tenant pays my loan. Easy, right?" It closes at 0:20: eight months of rent against a loan that wants almost twelve.
**Close:** three resolutions, then comment "LANDLORD". The eight pages of rent that are left turn over and spell the word.
**Replay loop:** "Happy New Year! Now, say it again." runs into the hook.

| Time | Voice | Picture |
|---|---|---|
| 0:00 | New year, new me: landlord. | The party-hat head goes, the house lands, fireworks |
| 0:02 | The tenant pays my loan. Easy, right? | Deckchair, sunglasses, coconut; rent flies overhead into the bank |
| 0:05 | Let's check. Take a half million ringgit condo, rented at two thousand a month. | A price tag, a FOR RENT sign |
| 0:10 | Twelve months. Twelve rents. | Twelve calendar pages go up |
| 0:12 | One month, it sits empty. Gone. | June gets a cobweb and blows away |
| 0:14 | Three more go on fees, assessment and repairs. | Three hands take three pages |
| 0:17 | Eight left. And the loan wants almost twelve. | The same months to scale, above the loan |
| 0:20 | So the gap is yours. About six hundred ringgit a month. | YOU; twelve coins from the landlord's purse fill it |
| 0:24 | It's not all lost. In year one, about six thousand three hundred comes off the loan. | Scissors cut the end off the loan paper |
| 0:29 | So keep the resolution. And add three. | A list: "Gym (again)" crossed out, "Be a landlord" ticked |
| 0:31 | Look up what similar homes really rent for. | ASKING RENT crossed out, REAL RENT |
| 0:34 | Do the sum with a month empty. And save up for the gap. | June again; coins drop into the purse |
| 0:38 | Comment LANDLORD, and we'll do the sum on a home you like. | The eight pages spell it |
| 0:41 | Happy New Year! Now, say it again. | Fireworks, and the head comes off again |

## The sum (25 December 2026)
One made-up example, the same one as "Rental yield in one line" (1 December 2026). No real home, area or typical rent is claimed.

| Step | Figure |
|---|---|
| Price, loan | RM500,000; 90% loan = RM450,000 at 3.8% a year for 35 years (the rate the senanghomes.com calculator uses) |
| Instalment | RM1,938.86 a month, RM23,266 a year = 11.63 months of rent ("almost twelve") |
| Rent | RM2,000 x 12 = RM24,000 |
| One month empty | - RM2,000 |
| Fees, assessment (with quit rent) and repairs | - RM6,000 a year, our example = three months of rent |
| Left | RM16,000 = eight months of rent |
| Gap | RM23,266 - RM16,000 = RM7,266 a year = RM605 a month ("about RM600") |
| Off the loan in year one | RM6,275 (spoken "about six thousand three hundred"); the loan goes from RM450,000 to RM443,725 |

At other rates, with everything else the same, the gap is about RM530 a month at 3.5% and RM730 at 4.25%.
Left out, and said so in the Instagram caption: the deposit, stamp duty, legal fees, income tax on rent, and any change in price, rent or rate.
The bars at 0:18 are to scale: one month of rent is 78 px, the loan 907 px, the gap 283 px. The strip cut off the loan at 0:28 is not to scale.

## Where the rest comes from
"Search only" means it was read in search results, not on the page.

| Claim | Source | How read |
|---|---|---|
| Owners pay maintenance fees and sinking fund, assessment, quit rent and repairs | the sources in videos/rental-yield/SCRIPT.md | earlier film |
| Asking rents can be higher than the rent similar homes really get | same | earlier film |
| 35 years is the longest home loan | [Bank Negara Malaysia](https://www.bnm.gov.my/news/measures-to-further-promote-a-sound-and-sustainable-household-sector/), 2013, repeated 2016 | search only |
| The central bank kept its rate at 2.75% in November 2026; some analysts expect a rise in early 2027 (not said in the film; if home loan rates move a lot, redo the sum) | [Bank Negara Malaysia, 5 November 2026](https://www.bnm.gov.my/-/monetary-policy-statement-05112026) and news reports | search only |
| Rent is taxed as income (caption: "tax on rent") | property portals citing LHDN Public Ruling 12/2018 | search only |

Never say: that the price will rise, that rent is guaranteed, that a tenant "pays off" the home, or what return to expect.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.2 && python tools/align.py   # voice, word timings
python3 tools/props/sprites.py <dir> && node tools/props/shoot.cjs <dir> assets/fonts && python tools/props/print.py <dir> assets/img   # cut-outs
python3 tools/music.py out.wav   # then ffmpeg to assets/bgm/track.mp3
python3 tools/build.py           # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
