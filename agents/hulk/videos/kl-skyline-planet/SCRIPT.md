# Offices or homes? (the KL skyline as a planet)

**Style (owner, 2026-12-24): flat, colourful science-cartoon look, "i wanted kurzgesagt style".** World, tower faces, birds and copy are our own. Logo top right for the whole video.

28 s, loops into its first frame. This is the main version. The paper-collage version of the same script is `../kl-skyline-tug-of-war`; it is a trial reel on Instagram and a normal post elsewhere, on another day.

**One floor of a tower = one skyscraper.** The two towers have faces and race each other by year; the small lilac one is the 18 mixed towers, so it holds the flag and takes no side. The planet carries 204 towers, one for each skyscraper, coloured by use.

- **Hook (0-3 s):** "KL's skyscrapers. More offices, or more homes?" On screen from frame 0: "OFFICES OR HOMES? WHICH DOES KL HAVE MORE OF?"
- **Open loop:** which side wins?
- **Second loop:** so when did homes win?
- **Close:** 2023.
- **What the buyer takes away:** the view you pay for can be the next tower's plot.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | KL's skyscrapers. More offices, or more homes? | OFFICES OR HOMES? | A home tower and an office tower with faces pull a rope; each one tugs on its own word |
| vo02 | Start of two thousand? Twenty five to one. | START OF 2000, 1 floor = 1 skyscraper. 25, 1 | The office tower shoots up to 25 floors, the home tower shrinks to one |
| vo03 | Then came a hundred and seventy eight more. | 178 MORE skyscrapers since 2000 (counts up) | The street falls away into a whole planet, 178 towers sprout around it |
| vo04 | Offices and hotels still led, for over twenty years. | 2000 to 2022, OFFICES + HOTELS LEAD, both counts running | Both towers grow year by year, the camera pulls back up to space |
| vo05 | So when did homes win? | 20?? WHEN DID HOMES WIN? 73, 76 | Everything stops, the two eye each other, the flag wavers |
| vo06 | Twenty twenty three. The year KL finished twenty two. | 2023, HOMES TAKE THE LEAD, then 22 FINISHED IN ONE YEAR. +14, +3, +5 | The home tower jumps past, confetti, the flag flips |
| vo07 | Today? A hundred and five, to eighty one. | TODAY, HOMES LEAD BY 24. 105, 81, mixed 18 | The final gap |
| vo08 | So before you pay for a view, check what's coming next door. | PAYING FOR A VIEW? then CHECK NEXT DOOR. Tag: PAY EXTRA | Through a window into a flat; a new tower rises outside in four steps and looks in |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The planet with all 204 towers, then a dive back to the first frame |

Small print, vo02 to vo07: "KL towers of 150 m+, by main use. Homes include serviced apartments, SOHO. Mixed takes no side. Source: Skyscraper Center, Dec 2026." It has to stay: the year depends on how homes are counted.

**Where each claim comes from, what is not claimed and what to recheck on the day:** `../kl-skyline-tug-of-war/SCRIPT.md`. Same figures, read from the same table (`tools/counts.json`). `python3 tools/recount.py` reads the live page and says whether they still hold.

## Rebuild

- Voice: local Kokoro `bm_george`, 1.2x. `python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py`, then `python tools/build.py`.
- Music: original, `python tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. Bar 8 lands on "2023".
- Sounds, font and birds: the ones in `../trx-vs-merdeka-118`.
- Render: `npm run render -- -q looks`, then `ffmpeg -i raw.mp4 -c:v libx264 -preset slow -crf 24 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -c:a copy -movflags +faststart out.mp4`

Post captions: `post.yaml`.
