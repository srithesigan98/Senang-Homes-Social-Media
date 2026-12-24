# Planes used to land here

44.0 s · 9:16 · 30 fps · flat-vector science-explainer look (picked by the owner as "Kurzgesagt look"; drawing kit grown from `count-the-lifts`) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** people looking at condos in the south of KL.
**Hook (0:00):** a plane comes in to land in the middle of KL. PLANES USED TO LAND HERE.
**Turn:** the plan for the old airport could take 50 years, told by a chick that becomes a grandfather.
**Close:** buy for what is there today. Comment "RUNWAY" for the list. Then "Follow Senang Homes for more info" (owner, 2026-12-24).

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Planes used to land here. | The plane drops over the condos and touches down |
| 0:02 | This was KL's main airport. Then, in 1965, the flights moved to Subang. | A small planet: the old airport on one side, Subang on the other, 1965 |
| 0:08 | The air force stayed until 2018. Then the runway went quiet. | The air force years, then a goose asleep on the empty runway |
| 0:13 | That left 486 acres inside the city. About 275 football pitches. | From above: the field in the city, then 275 football pitches drawn to scale |
| 0:20 | There's a plan to build a whole new district on it. But the government says finishing it could take 50 years. | The hornbill reads the plan; cranes and dashed towers |
| 0:27 | By then, this chick is a grandfather. | Day and night fly past, year 1 to 50; the chick grows old |
| 0:30 | So if you buy nearby, buy for what's there today. Not for the drawing. | The plan on a board, then the shops, clinic and train that are there now |
| 0:34 | We list 3 condos around Sungai Besi. Want the list? | Three projects from senanghomes.com with tenure and date |
| 0:39 | Follow Senang Homes for more info. | The title says FOLLOW SENANG HOMES FOR MORE INFO; a pointer taps Follow, under the comment sign |

To scale: 486 acres is 1,966,772 m²; a pitch is 105 x 68 m = 7,140 m²; that is 275 pitches. All 275 are drawn.

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| KL's main airport until flights moved to Subang on 30 Aug 1965 | [Wikipedia](https://en.wikipedia.org/wiki/RMAF_Kuala_Lumpur_Air_Base), [NST](https://nst.com.my/amp/news/nation/2020/08/616768/nst175-malaysian-aviation-through-years) |
| The air force base closed in March 2018 | [NST, 16 Mar 2018](https://www.pressreader.com/malaysia/new-straits-times/20180316/281887298833305) |
| 486 acres, now under KLCC Holdings | [FMT](https://www.freemalaysiatoday.com/category/nation/2024/12/23/klcc-holdings-acquires-486-acres-of-bandar-msia-land-for-development) |
| Full development could take about 50 years (Finance Ministry, Feb 2025) | [Malay Mail](https://www.malaymail.com/news/malaysia/2025/02/21/now-under-klcc-holdings-finance-ministry-says-full-development-of-bandar-malaysia-to-take-half-a-century/167458) |
| There is still a plan, work to start end 2026 | [The Star](https://www.thestar.com.my/news/nation/2025/11/13/bandar-malaysia-project-to-begin-end-2026-says-ministry) |
| Ambience Residence: freehold, Q4 2027. Aricia Residences: freehold, Q3 2029. One Residences: leasehold, completed | senanghomes.com listings, read 2026-12-24 |

Left out on purpose: No price, and no word on what the project could do to nearby prices.
Before it posts: check that the three projects are still listed, with the same dates; set up the keyword RUNWAY in LinkDM.

## Rebuild
```bash
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`tools/film.py` holds the words, gaps and sounds. `assets/lib/world.js` is the whole film, written by hand; it reads its timing from `cues.js`.
flyby.ogg and rumble.ogg made here from filtered noise; the other sound effects are CC0 (Kenney, Freesound).
