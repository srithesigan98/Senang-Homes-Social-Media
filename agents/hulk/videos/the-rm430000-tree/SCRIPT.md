# This tree cost RM430,000

45.9 s · 9:16 · 30 fps · flat-vector science-explainer look (picked by the owner as "Kurzgesagt look"; drawing kit grown from `count-the-lifts`) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** buyers who pay extra for a green view.
**Hook (0:00):** a tree with a price tag. THIS TREE COST RM430,000.
**Turn:** one tree was saved, and nearly half the forest around it is gone.
**Close:** check the land under the trees, on KL's public Local Plan 2040. Then 'Follow Senang Homes for more info' (owner, 2026-12-24).

| Time | Voice | Picture |
|---|---|---|
| 0:00 | This tree cost RM430,000. | The tree wears a price tag; coins rain down |
| 0:03 | It's a jelutong, about 100 years old. And in the 1990s, KL Tower was coming up right next to it. | Its 100th birthday; KL Tower grows next door |
| 0:10 | So the builders worked around it. They paid all that extra, just to save one tree. | The tower tiptoes around the sleeping tree; the coins pile up |
| 0:15 | But look at the forest around it. When it was first protected, it covered 17.5 hectares. Today, about 9. | The forest from above: 175 small trees, then stumps and buildings |
| 0:23 | One tree saved. Nearly half a forest gone. | A medal for one tree, stumps all around |
| 0:26 | So if you're paying extra for a green view, don't just check the trees. Check the land under them. | The goose on the balcony; under the trees, a tower is asleep |
| 0:32 | KL has a public map for that. The Local Plan 2040. It shows what can be built next door. | The planning map unfolds; the plot next door wakes up |
| 0:39 | So, what's outside your window? | The view from the window: trees, then a new neighbour |
| 0:41 | Follow Senang Homes for more info. | The title says FOLLOW SENANG HOMES FOR MORE INFO; a pointer taps Follow |

To scale: 1 small tree = 0.1 hectare: 175 trees = 17.5 ha, about 94 left = 9.37 ha. 9.37 / 17.5 = 54%, so nearly half is gone.

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| RM430,000 extra to keep a jelutong of about 100 years | [The Star, copy at FRIM](https://www.frim.gov.my/v1/fin/file/MY_899_20170721_N_Star_MT_pg1TO3_1672f.pdf), [Wikipedia](https://www.Wikipedia.org/wiki/KL_Tower) |
| The tree is still mentioned in 2026 | [Bernama](https://bernama.com/en/news.php?id=2417127) |
| Bukit Nanas: 17.5 ha when first protected, about 9.37 ha now | [Wikipedia](https://en.wikipedia.org/wiki/Bukit_Nanas), [MyBIS](https://www.mybis.gov.my/pa/1) |
| KL Local Plan 2040, in force 11 June 2025, maps are public | [DBKL](https://ppkl.dbkl.gov.my/en/ppkl2040), [The Star](https://www.thestar.com.my/metro/metro-news/2025/05/30/kl-local-plan-to-be-gazetted-june-11) |

Left out on purpose: Sources differ on how the tree was kept (the tower moved, or a wall was built), so the film only says the builders worked around it. The map in the film is a drawing and says so on screen.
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
