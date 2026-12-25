# There's a Batu Caves inside your condo

43.2 s · 9:16 · 30 fps · paper collage, Vox style (owner, 2026-12-25) · loops: the last frame is the first ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** anyone who lives in or is looking at a condo, and buyers looking north of the city centre.
**When:** Thaipusam, Friday 22 January 2027, 20:30 MYT.
**Hook (0:00):** a giant hand pulls the front off a condo, and the hill is inside. "There's a Batu Caves inside your condo."
**Open loop:** how? It closes at 0:20, when 16 floors come to the same 272 steps, and pays off at 0:22: it's the fire staircase.
**Close:** the homes we list on that side of KL. Comment "BATU". Then a blessed Thaipusam.

| Time | Voice | Picture |
|---|---|---|
| 0:00 | There's a Batu Caves inside your condo. | A hand pulls off the front of a tower. The hill is in there, and a macaque waves |
| 0:03 | This is the real one. 272 steps. | The steps are painted from the bottom up while a counter runs to 272 |
| 0:07 | People have climbed this hill for Thaipusam since 1892. | Night, a full moon, lamps, and a steady line of paper people going up |
| 0:11 | Now, a condo. By law, one step can't be higher than 18 centimetres. | A step grows past the monkey; BY LAW; a fist brings it down to 18 on the ruler |
| 0:16 | So a 3 metre floor needs 17. | Seventeen numbered steps rise, the monkey runs up them |
| 0:18 | Go up 16 floors. 272. | Each colour band of the hill flies off and becomes one floor of a tower |
| 0:22 | It's your fire staircase. And when the lift stops, it's your way home. | Lift OUT OF ORDER, shopping bags, the door under the KELUAR (exit) sign |
| 0:26 | So before you buy, open that door. It should close by itself. | The door is opened, and shuts by itself. Tick |
| 0:30 | And the stairs should be empty. | A hand sweeps off a shoe rack, a bicycle, a box and a pot. Tick |
| 0:32 | And living near the real one? The train stops right at the hill. | A line map from Sentul to Batu Caves; the train pulls in under the hill |
| 0:35 | Comment BATU, for the homes we list on that side of KL. | BATU as four steps; Sentul, Titiwangsa, Jalan Kuching, 635 to 1,442 sq ft |
| 0:39 | And a blessed Thaipusam, to everyone making the climb. | The hill at night again, then the front goes back on the condo |

## Where each claim comes from (25 December 2026)

"Opened" means the page itself was read. "Search only" means it was read in search results, because the page is blocked here.

| Claim | Source | How read |
|---|---|---|
| Thaipusam 2027 is on Friday 22 January; a holiday in Selangor and KL | officeholidays.com, publicholidays.com.my, cutisekolah.com.my | search only |
| 272 concrete steps, built in 1940; wooden steps in 1920; Thaipusam celebrated there since 1892; the hill is about 13 km north of KL | [Wikipedia: Batu Caves](https://en.wikipedia.org/wiki/Batu_Caves) | opened |
| The steps were painted in August 2018 (picture only) | CNN and others | search only |
| A step may rise 180 mm at most (Uniform Building By-Laws 1984, by-law 106) | [KPKT, the housing ministry's copy](https://jkt.kpkt.gov.my/wp-content/d/sites/default/files/2019-06/1a.%20Uniform%20Building%20By-Laws%201984-K.GN_.5178_1984.pdf) | search only |
| 3,000 mm / 180 mm = 16.7, so 17 steps; 17 x 16 = 272 | our own sum. 3 m, floor to floor, is our example: no Malaysian source was found for a usual height, and the small print says so | our own |
| Fire doors need door closers (by-law 164, headed "Door closers for fire doors") | index of the by-laws | search only |
| Things on a fire staircase are a problem: Bomba (the fire department) treats blocked exits as an offence under the Fire Services Act 1988 | Malay Mail and others | search only |
| KTM Komuter stops: Sentul, Batu Kentonmen, Kampung Batu, Taman Wahyu, Batu Caves. First station at Batu Caves: 1905 | [Wikipedia: station](https://en.wikipedia.org/wiki/Batu_Caves_Komuter_station), [line](https://en.wikipedia.org/wiki/Batu_Caves%E2%80%93Pulau_Sebang_Line) | opened |
| Homes: Minest (Sentul), 1,050 sq ft, freehold, completed 2024, about 700 m from the Sentul Timur LRT; Alaia (Titiwangsa), 635 to 1,012 sq ft, leasehold, Q4 2026; Tuju Residences (Jalan Kuching), 710 to 1,442 sq ft, leasehold, Q2 2027 | senanghomes.com listings | opened |

"Sixteen floors up" means sixteen flights of 17 above the ground: a home on floor 16 when the ground floor is counted as G.
Batu Caves was measured by nobody here: 272 is the number of steps, not the height. The real steps are not 18 cm each, and the film does not say they are.

Drawn, not known: the hill, the train and the tower are simplified. The stairs have 16 colour bands of 17 steps so the sum can be seen; the real colours run in another order. The Murugan statue is left out on purpose, so that a comic film does not play around a deity.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.2 && python tools/align.py   # voice, word timings
python3 tools/music.py out.wav   # then ffmpeg to assets/bgm/track.mp3
python3 tools/build.py           # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
