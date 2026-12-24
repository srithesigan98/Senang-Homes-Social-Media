# They moved the Twin Towers 60 metres

47.1 s · 9:16 · 30 fps · flat-vector science-explainer look (picked by the owner as "Kurzgesagt look"; drawing kit grown from `count-the-lifts`) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** condo and house buyers, and anyone who likes KL stories.
**Hook (0:00):** a giant hand slides the towers across the ground. THEY MOVED THE TWIN TOWERS.
**Turn:** the first site hid a cliff underground, so the plan moved to one kind of ground.
**Close:** ask one question before you buy: what is it standing on? Then "Follow Senang Homes for more info" (owner, 2026-12-24).

| Time | Voice | Picture |
|---|---|---|
| 0:00 | They moved the Twin Towers. 60 metres. | A giant hand pushes the towers 60 metres |
| 0:03 | Relax. Nobody lifted anything. The towers were still a drawing. | It was a drawing on a wall; the goose relaxes |
| 0:07 | But under the first site, engineers found a hidden cliff. Soft rock on one side. Crumbling limestone on the other. | The ground scanner finds the cliff: limestone with holes, and soft rock |
| 0:14 | Build across that, and one side could sink more than the other. | What could happen: one side sinks (marked as never built) |
| 0:18 | So they slid the whole plan over, until both towers sat on the same kind of ground. | The dashed plan slides over to the soft rock side |
| 0:23 | Then they went down. 120 metres. The deepest foundations of any building on Earth. | Down with the drill to 120 m |
| 0:29 | That's like burying a 35 storey condo, upside down. | A 35 storey condo hangs upside down in the hole |
| 0:34 | Your condo doesn't need that. But before you buy, ask one question. What's it standing on? | The small condo looks down at a question mark |
| 0:39 | An old mine? A slope? Or solid ground? | Three kinds of ground: old mine, slope, solid |
| 0:42 | Follow Senang Homes for more info. | The title says FOLLOW SENANG HOMES FOR MORE INFO; a pointer taps Follow |

To scale: 120 m / 35 floors = 3.4 m a floor (our own sum, said on screen). All 35 floors are drawn.

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| The towers were moved about 60 m before construction, so both sit on the same soft rock | [Wikipedia, via Wikiwand](https://wikiwand.com/en/Petronas_towers), [Illumin, USC](https://illumin.usc.edu/the-petronas-towers/) |
| The first site: half decayed limestone, half soft rock, like the edge of a cliff | same, and [Case histories in geotechnical engineering](https://scholarsmine.mst.edu/icchge/4icchge/4icchge-session00/3) |
| Deepest foundations of a building: 120 m | [Guinness World Records](https://www.guinnessworldrecords.com/world-records/102889-deepest-foundations-for-a-building) |

Left out on purpose: The exact figure is given as 60 or 61 m in different places, so the film says 60. The sinking scene says on screen that the towers were never built there.
Before it posts: nothing.

## Rebuild
```bash
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`tools/film.py` holds the words, gaps and sounds. `assets/lib/world.js` is the whole film, written by hand; it reads its timing from `cues.js`.
rumble.ogg made here from filtered noise; the other sound effects are CC0 (Kenney, Freesound).
