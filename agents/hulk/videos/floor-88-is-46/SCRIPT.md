# Floor 88 is really floor 46

**Status: built 25 Dec 2026, on the calendar for 23 February 2027** (owner approved the date on 25 Dec 2026). Keep it out of 6 to 20 February 2027 (Chinese New Year): the film says why four is unlucky.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `crane-on-the-roof`. World, characters and copy are our own. Logo top right for the whole video.

38.4 s (18 bars of music), loops into its first frame.

- **Hook (0-2 s):** "This is floor eighty eight. Except, it isn't." On screen from frame 0: THIS IS FLOOR 88, a smug goose above the clouds, a toy plane on a string, one cloud already falling over
- **First payoff (3 s):** the clouds are scenery on sticks. They drop, the 88 swings off the wall, and next door a hornbill brushes its teeth on floor 46
- **Open loop:** where did the other numbers go?
- **What the buyer takes away:** the number on the button is a name. Ask how many floors are really under you
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This is floor eighty eight. Except, it isn't. It's floor forty six. | THIS IS FLOOR 88, EXCEPT IT ISN'T, IT'S REALLY FLOOR 46 | Goose on a balcony over fake clouds, then the neighbour at eye level |
| vo02 | It's a real tower, in Hong Kong. In 2009, its floors went from sixty eight, straight to eighty eight. | A REAL TOWER IN HONG KONG, IN 2009 AFTER FLOOR 68, STRAIGHT TO FLOOR 88 | A lift climbs a cut-open tower by the harbour. One floor up, the sign jumps |
| vo03 | More than forty numbers, just gone. | 40+ NUMBERS JUST GONE | Buttons with eyes fall out of the lift panel |
| vo04 | Some go missing because they're unlucky. In Chinese, four sounds a lot like death. | SOME ARE UNLUCKY, FOUR SOUNDS LIKE DEATH | A sad 4 under a small rain cloud, the others shuffle away |
| vo05 | So here in Malaysia, four sometimes wears a disguise. Three A. | IN MALAYSIA 4 WEARS A DISGUISE, 4 IS NOW 3A | 4 goes behind a screen and comes out as 3A with glasses and a moustache |
| vo06 | And your title counts its own way. The ground floor is floor one. So ten in the lift, can be eleven on paper. | YOUR TITLE COUNTS ITS OWN WAY, GROUND FLOOR IS FLOOR 1, 10 IN THE LIFT CAN BE 11 ON PAPER | One building, two rulers: lift on the left, title on the right |
| vo07 | High floors cost more. So don't trust the button. Ask, how many floors are really under me? | HIGH FLOORS COST MORE, DON'T TRUST THE BUTTON, HOW MANY FLOORS ARE REALLY UNDER ME? | Coins grow with the floor, a golden 88 button gets a cross, then 45 floors light up one by one |
| vo08 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back on the balcony: the clouds rise, the 88 swings back, first frame |

Voice: local Kokoro `bm_george`, 1.2x. Music: our own, a small lift-music bossa (`tools/music.py`).

## Rebuild

`python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.2`, then `python3 tools/align.py` (needs `pip install pocketsphinx`; it lines the words up with the sound, better than the old estimate from word length), `python3 tools/build.py`, `python3 tools/music.py bed.wav`, `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`, `python3 tools/build.py` again, `npm run check`, `npm run render -- -q looks`.

## Where each claim comes from

| Claim | Source |
|---|---|
| A 46-storey tower in Hong Kong launched in October 2009 with a top floor called 88. 42 floor numbers were left out: 14, 24, 34, 64 and all of 40 to 59 are named, and the number after 68 was 88 | [Wikipedia, 39 Conduit Road](https://en.wikipedia.org/wiki/39_Conduit_Road), opened. [Skyscraper Center](https://www.skyscrapercenter.com/building/39-conduit-road/2989) gives 46 floors above ground, opened |
| "Four" sounds a lot like "death" in Chinese, and buildings skip it | [Wikipedia, Tetraphobia](https://en.wikipedia.org/wiki/Tetraphobia), opened |
| In Malaysia floor 4 is sometimes left out or called 3A (14 becomes 13A) | same page, opened. Malay Mail, 24 Oct 2025, search results, **not opened** |
| A strata title numbers floors in order from the ground up, and floor 1 is the lowest one with a main entrance, so the title can say one more than the lift | JUPEM circular KPUP 1/2015 and a Selangor Bar circular, search results, **not opened**. Two owners on the Lowyat forum describe the same thing, also search results |
| A higher floor usually costs more | EdgeProp and EPIQ, search results, **not opened** |

**On screen for honesty:** "Sold as "88". The tower has 46 floors." / "A drawing, not the real lift panel." / "Floor 1 on a strata title: the lowest floor with a main entrance."
**Told in the past tense on purpose:** a 2017 article (search result, not opened) says the developer later put the real numbers back. The film says "in 2009" and never says the tower is numbered like this today.
**Not named:** the tower and its developer, on screen or in the captions.
**Not claimed:** that every condo skips four, that every title is one floor higher than the lift, or that anyone was cheated.
**Simplified:** the lift panel shows 43 empty holes, the numbers the source names plus 69 to 87. The source's own total is 42.
**Weakest fact:** how titles number floors. The official circular could only be read through search results.
