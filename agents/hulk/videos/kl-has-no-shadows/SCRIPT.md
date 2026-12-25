# The day KL has no shadows

**Status: built 24 Dec 2026, on the calendar for 22 March 2027** (owner approved the date on 25 Dec 2026). **Post it before 29 March 2027**: it names that day as the next one.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `ss2-secret-code`. World, characters and copy are our own. Logo top right for the whole video.

36 s (18 bars of music), loops into its first frame.

**Running joke: the shadows are on leave.** They sit on a beach under the street in frame 0.

- **Hook (0-2 s):** "On this day, KL has no shadows." On screen from frame 0: KL HAS NO SHADOWS
- **Open loop:** which day?
- **Second loop:** if the sun moves north, which side of your condo gets cooked?
- **Close:** not north, not south: east in the morning, west in the afternoon, and the roof most of all
- **What the buyer takes away:** view the unit at four in the afternoon and touch the wall
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | On this day, KL has no shadows. | KL HAS NO SHADOWS | A street with no shadows, the sun in sunglasses, the shadows on a beach below: ON LEAVE |
| vo02 | Twice a year, the sun stands right on top of us. Your shadow hides under your feet. | TWICE A YEAR, then SUN ON TOP, SHADOW UNDER YOU | The sun climbs, the shadow shrinks at its true length and ducks under the hornbill. March and September light up |
| vo03 | Next one? The 29th of March. About 1.18 in the afternoon. | NEXT ONE? 29 MARCH, 1.18 PM | A calendar flips to 29 March, a clock turns to 1.18 |
| vo04 | Then it gets strange. For almost half the year, the midday sun shines from the north. | NOW IT'S STRANGE, HALF THE YEAR, THE NOON SUN IS IN THE NORTH | The sun crosses from S to N at its true angles. 170 of 365 squares light up |
| vo05 | So which side of your condo gets cooked? Not north. Not south. | WHICH SIDE GETS COOKED? NOT NORTH, NOT SOUTH | Two cool blocks with fans. A meter with five bars starts to fill |
| vo06 | East, at breakfast. And west, at teatime, when the air is already hot. | EAST AT BREAKFAST, WEST AT TEATIME | One flat cut open, the sun walks from left to right, the hornbill melts over its tea |
| vo07 | But the roof gets the most of all. Hello, top floor. | THE ROOF GETS THE MOST, HELLO, TOP FLOOR | The kingfisher sweats under the roof. The roof bar shoots up |
| vo08 | So view the unit at four in the afternoon. And touch the wall. | VIEW THE UNIT AT 4 PM, TOUCH THE WALL | A viewing at four. Below, a wing touches the hot bricks: HOT! |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the street: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `ss2-secret-code`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Twice a year the sun stands straight overhead in the tropics and upright things lose their shadow | [Wikipedia, Lahaina Noon](https://en.wikipedia.org/wiki/Lahaina_Noon), opened |
| In KL: 29 March 2027, 1.18 pm; then 15 September, 1.08 pm | our own sums, `tools/sun.py`, KL at 3.139 N, 101.69 E. The sun is 0.15 degrees off straight up: the shadow of a 1.7 m person is about half a centimetre |
| The midday sun is in the north for almost half the year | same sums: about 170 days, late March to mid September |
| East and west get far more sun than north and south, the roof the most | same sums, clear sky, direct sun on each square metre a day over a year: north 1.0, south 1.3, east 2.4, west 2.4, roof 6.3 kWh. Two Malaysian studies agree that east and west faces take the most and that west overheats in the afternoon: [double-skin facade study](https://www.sciencedirect.com/science/article/pii/S2214157X1930019X), [IJLCT paper](https://academic.oup.com/ijlct/article-pdf/12/3/263/19522281/ctw025.pdf), both read through search results, **not opened** |

**Left out:** clouds, haze and the shade of the block next door. Real days are cloudier, most of all in the afternoon, so the bars show the pattern, not a bill. The small print says the sums are ours.
**Not claimed:** a temperature for any wall, or that every west-facing unit is hot.
**Weakest fact:** the bars. They come from our own clear-sky model.
