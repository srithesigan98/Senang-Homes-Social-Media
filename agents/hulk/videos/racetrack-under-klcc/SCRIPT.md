# There's a racetrack under the Twin Towers

35.95 s · 9:16 · 30 fps · paper collage, Vox style (owner's rule) · loops: the last frame is the hook again ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** anyone who knows KLCC, and buyers looking around the city centre.
**Hook (0:00):** a hand lifts the Twin Towers off the ground, and horses are galloping underneath. "There's an old racetrack under the Twin Towers."
**Open loop:** where did the horses go? It closes at 0:16 (Sungai Besi). The race card at 0:27 opens the second: nine names, all covered.
**Close:** the homes we list around the city centre. Comment "HORSE".

| Time | Voice | Picture |
|---|---|---|
| 0:00 | There's an old racetrack under the Twin Towers. | A hand holds up the towers, the horses run beneath |
| 0:03 | From 1896, horses raced here. | A full grandstand, the horses thunder past |
| 0:05 | About a hundred acres of grass, just off Jalan Ampang. | The track from above: 100 ACRES |
| 0:09 | And while they ran in circles, the city grew up around them. | Buildings pop up all round the oval |
| 0:13 | Then, in August 1992, they ran the last race. | The horse breaks the ribbon: LAST RACE |
| 0:16 | The horses packed up, and moved to Sungai Besi. | A horse with a suitcase passes the SUNGAI BESI sign: MOVING DAY |
| 0:20 | The next March, the digging began. And up came the tallest buildings in the world. | A spade, then the towers rise |
| 0:24 | The horses left. The address stayed. | The two lines, over the towers |
| 0:27 | Today, our race card has nine names. | A race card with nine names, all covered. A small horse runs across |
| 0:29 | Comment Horse, for our homes around the city centre. | COMMENT HORSE, "for the nine names" |
| 0:32 | And if you ever hear hooves at the Twin Towers, remember... | The hand lifts the towers again |

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| The Selangor Turf Club raced off Jalan Ampang from 1896 | [Selangor Turf Club, history](https://www.selangorturfclub.com/corporate/history/): first meeting on the Ampang Road site in March 1896. [Wikipedia](https://en.wikipedia.org/wiki/Selangor_Turf_Club) |
| About 100 acres | [Says](https://pre.says.com/my/lifestyle/photos-klcc-site-was-once-occupied-by-a-horse-racing-track), [Wikipedia, KLCC](https://en.wikipedia.org/wiki/Kuala_Lumpur_City_Centre). One source says 70 acres, so the small print says so |
| The last race was in August 1992 | [Selangor Turf Club, history](https://www.selangorturfclub.com/corporate/history/), [The Rakyat Post, 2026](https://www.therakyatpost.com/trpbm/info/2026/09/21/tahukah-anda-tapak-klcc-dahulunya-sebuah-padang-lumba-kuda-bersejarah/) |
| The horses moved to Sungai Besi | The same club page (first race there in 1993). [Penang Travel Tips](https://www.penang-traveltips.com/malaysia/selangor/selangor-turf-club.htm) says 1992, so the film gives no year |
| Digging began in March 1993 | [Wikipedia, Petronas Towers](https://en.wikipedia.org/wiki/Petronas_Towers): 1 March 1993. A second search on the day did not find another source |
| The tallest buildings in the world | The same page: 1998 to 2004. The small print gives the years |
| Nine projects | senanghomes.com, area "KLCC / City Centre", checked 2026-12-24: 46 layouts in 9 projects. **Count again on the day it posts** |

**The nine, for the reply to "HORSE"** (never on screen or on TikTok): Armani Hallson KLCC, The Conlay, Quill Residences, Cappella Embassy, The Ashbourne, Pavilion Square, Golden Crown Residence, Beverly Residence, Sutera (KL City Gateway). The Ashbourne is in U-Thant and Beverly Residence in TRX, so the film says "around the city centre", not "at KLCC".

Not claimed: why the club moved. Sources mention traffic and the land's value, and none settles it.

Drawn, not known: the grandstand, the crowd, the ribbon and the suitcase are inventions. The horse is real: ten photos of a gallop by Eadweard Muybridge, taken in the USA in the 1880s, not in Kuala Lumpur. The small print says so.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.18 && python tools/align.py   # voice, word timings
python3 tools/build.py        # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
