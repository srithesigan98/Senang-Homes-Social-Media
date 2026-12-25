# KL lost 30 minutes

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 13 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

35 s (17 bars of music), loops into its first frame.

**The cast: a clock and its lost half.** The half hour runs away from the clock tower in frame 0. Later the clock races the sun.

- **Hook (0-2 s):** "One night, KL lost 30 minutes." On screen from frame 0: KL LOST 30 MINUTES
- **Open loop:** where did they go?
- **Second loop:** it was not the first jump. How far off is the clock now?
- **Close:** 73 minutes ahead of the sun, so half past six is still bright
- **What the buyer takes away:** view a home after work: that is the light you will live in
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | One night, KL lost thirty minutes. | KL LOST 30 MINUTES | Half of the clock face runs away from the tower, three birds in party hats watch |
| vo02 | New Year's Eve, nineteen eighty one. Eleven thirty. And suddenly, it's midnight. | NEW YEAR'S EVE 1981, 11.30 PM, SUDDENLY MIDNIGHT | The hands jump from 11.30 to 12.00, the calendar turns to 1 January 1982, fireworks |
| vo03 | Happy New Year! Nobody got the last half hour. | HAPPY NEW YEAR! NOBODY GOT THE LAST HALF HOUR | The minutes 11.31 to 11.59 are crossed out, the lost half runs past them |
| vo04 | The clocks had jumped, so the whole country could share one time with Sabah and Sarawak. | THE CLOCKS JUMPED, ONE COUNTRY ONE TIME | A map and two clocks: 11.30 jumps to 12.00 and both agree |
| vo05 | It wasn't the first jump. Our clock has been moved seven times. | NOT THE FIRST JUMP, OUR CLOCK MOVED 7 TIMES | Seven steps, 1901 to 1982, the clock hops along them |
| vo06 | So today, it runs seventy three minutes ahead of the sun. | TODAY IT RUNS 73 MINUTES AHEAD OF THE SUN | A race: the clock in front, the sun behind |
| vo07 | That's why half past six still looks like afternoon. All year round. | HALF PAST SIX STILL BRIGHT, ALL YEAR ROUND | 6.30 PM on a bright balcony, twelve suns for twelve months |
| vo08 | So view your next home then, after work. That's the light you'll live in. | VIEW YOUR HOME AFTER WORK, THE LIGHT YOU'LL LIVE IN | The viewing moves from 2.00 to 6.30 PM and the room turns golden |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The firework and the spring come from `tools/sfx.py`. The music quotes two bars of Auld Lang Syne, a traditional tune in the public domain.

## Where each claim comes from

| Claim | Source |
|---|---|
| 23:30 on 31 December 1981 became 00:00 on 1 January 1982 in Peninsular Malaysia, to share one time with Sabah and Sarawak | [Wikipedia, Time in Malaysia](https://en.wikipedia.org/wiki/Time_in_Malaysia), opened, and the time-zone database computers use |
| Seven changes: 1901, 1905, 1933, 1941, 1942, 1945, 1982 | the same two; Wikipedia says the exact dates around the Tokyo-time change are not certain |
| 73 minutes ahead of the sun | KL's own sun time is GMT+6:46:46, the clock is GMT+8, so 73 minutes on average over the year (it swings by about a quarter of an hour either way) |
| KL sunset from 6.56 pm in November to 7.28 pm in February; the sun is up at 6.30 pm all year | our own calculation for 2027 |

**On screen for honesty:** the sun-time figures behind the 73 minutes, and the earliest and latest sunset.
**Not claimed:** that nobody noticed, or that the dates of all seven changes are settled.
**Left out:** what each change was for. The steps show the year and the minutes only.
**Weakest fact:** the count of seven, which depends on where the count starts (1901).
