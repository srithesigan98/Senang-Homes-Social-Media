# KL is lying to you today

**Status: built 25 Dec 2026, queued for 7 February 2027, 20:30 MYT.** Only for Chinese New Year 2027 (6 to 8 February), because the film says "today". The calendar in the film shows 7, then Tuesday 9.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and `jail-wall-rainforest`. World and characters are our own. Logo top right for the whole video.

40 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | KL is lying to you today. | KL IS LYING TO YOU TODAY | The KL skyline grows a long wooden nose. A goose sunbathes in the middle of an empty road |
| vo02 | It's Chinese New Year, and the roads are empty. | CHINESE NEW YEAR, and the roads are empty | The goose naps on the road, lanterns roll by |
| vo03 | In the old story, a monster comes every New Year. | THE OLD STORY, a monster comes every New Year | The Nian rises over a village at night, firecrackers |
| vo04 | In KL, the monster leaves. His name is Traffic. | IN KL... the monster LEAVES, HIS NAME IS TRAFFIC | A red monster with luggage on its head follows the "Kampung" sign out of town |
| vo05 | So today, every condo looks perfect. Town in 10 minutes. The lift, all yours. The pool, all yours. | TODAY every condo looks perfect, 10 MINUTES to town, THE LIFT all yours, THE POOL all yours | A stopwatch, the goose alone in the lift, then alone in the rooftop pool |
| vo06 | Then the holiday ends. And he comes home. | HOLIDAY OVER, HE'S BACK | The calendar turns from 7 to 9. The monster looks over the pool |
| vo07 | In 2025, a KL driver lost 84 hours to rush hour. That's 3 and a half days. | 2025, one KL driver lost 84 HOURS to rush hour, 3½ DAYS | Five lanes of cars, days and nights pass, the goose grows a beard. Three and a half suns |
| vo08 | So never fall in love on a holiday. Go back on a weekday. At 6 p.m. | NEVER FALL IN LOVE on a holiday, GO ON A WEEKDAY at 6 PM | A smiling condo, crossed out. Then Wednesday, 6 o'clock, traffic |
| vo09 | Drive it. Wait for the lift. Find parking. Still in love? | DO 3 TESTS, STILL IN LOVE? | Three strips tick off while a heart collects plasters |
| vo10 | Follow senanghomes, for more info. | Follow senanghomes, for more info | The empty road again: first frame |

Small print, as on screen: "Near empty, not zero." "The legend of Nian, the New Year beast." "An example drive on a quiet day." "Average time lost in rush hour in one year. Source: TomTom Traffic Index 2025, KL." "Morning works too: 8 AM on a workday."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

"Read" means the page itself was opened. "Search summary" means only the search result was read, because the site is closed to this machine.

| Claim | Source |
|---|---|
| 84 hours lost in rush hour in 2025 in KL, 43.4% congestion | [TomTom Traffic Index](https://www.tomtom.com/traffic-index/city/kuala-lumpur/) (search summary) |
| Klang Valley roads go near empty at Chinese New Year | [The Star 2023](https://www.thestar.com.my/news/nation/2023/01/22/roads-fall-silent-as-folks-return-home-for-reunion-dinner), [The Sun](https://thesun.my/going-viral/omaigod-puchong-so-empty-netizens-react-as-cny-balik-kampung-empties-klang-valley/) (search summaries) |
| 84 hours is 3.5 days | 84 / 24 |
