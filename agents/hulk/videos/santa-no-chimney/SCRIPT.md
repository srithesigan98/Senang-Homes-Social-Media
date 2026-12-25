# How does Santa get into a condo?

**Status: built 25 Dec 2026 as the Christmas wish for that day.** The owner asked for "a Christmas wishing video for the Senang Homes users", about any property topic, in the "Kurzgesagt animation style", posted immediately.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

34 s, 17 bars of music, loops into its first frame.

**The idea:** a condo has no chimney, so Santa has to come in like every other visitor. Everyone who lives in or visits a KL condo knows the four stops: guard house, visitor parking, access card, stairs.

- **Hook (0-2 s):** "How does Santa get into a condo?" The sleigh is already flying over the roof.
- **Turn (18 s):** someone left a light on.
- **Point (23 s):** a home was never about the chimney. It's about who opens the door.
- **Wish (28 s):** own, rent or still looking: Merry Christmas. The tower's windows light up as a Christmas tree.
- **No ask:** it is a greeting, so there is no follow button, keyword or WhatsApp line.

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | How does Santa get into a condo? There's no chimney. | HOW DOES SANTA GET INTO A CONDO? then THERE'S NO CHIMNEY | A goose Santa and nine kingfishers in antlers circle a tower in front of the moon. Where a chimney should be: a dotted outline, then an X |
| vo02 | First, the guard house. Name. Unit number. Purpose of visit. | FIRST, THE GUARD HOUSE | The visitor form fills in: SANTA, ALL OF THEM, HO HO HO. Stamped OK, the barrier goes up |
| vo03 | Then, parking. Nine reindeer, one visitor bay. | NINE REINDEER, ONE VISITOR BAY | They drop in one by one, counted to nine, and pile up between two cars. An alarm goes off |
| vo04 | The lift? Access card only. | THE LIFT? ACCESS CARD ONLY | Santa tries a candy cane. Red light |
| vo05 | So, he takes the stairs. To level 38. | HE TAKES THE STAIRS TO LEVEL 38 | Two floors on foot, then a blur, then 38 |
| vo06 | But up there, someone left a light on. | SOMEONE LEFT A LIGHT ON | A dark corridor. The lamp by the door comes on |
| vo07 | Because a home was never about the chimney. It's about who opens the door. | A HOME WAS NEVER ABOUT THE CHIMNEY, then IT'S ABOUT WHO OPENS THE DOOR | Santa's thought of a chimney goes up in a puff. The door opens: a hornbill family, a tree, confetti |
| vo08 | So, whether you own, rent, or you're still looking, | OWN, RENT OR STILL LOOKING | Three windows light up: one with a key, one with moving boxes, one with a magnifying glass and listings |
| vo09 | Merry Christmas, from all of us at Senang Homes. | MERRY CHRISTMAS, from all of us at senanghomes | We pull back. The windows become a tree, a star lands on the roof, the sleigh flies past. Back to the first frame |

**Drawn to count:** nine reindeer in every shot, and a floor counter that runs from 1 to 38.
**Claims to source:** none. "No chimney" is a joke about condos in general; level 38 and unit 38-2 are made up.

Voice: local Kokoro `bm_george`, 1.12x, a little slower than the explainers.
Music: our own synth arrangement of "Jingle Bells" (James Pierpont, 1857, public domain).

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.12` and `python3 tools/align.py` make the voice; `python3 tools/sfx.py` makes the sleigh bells, alarm, door and chimes; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.
