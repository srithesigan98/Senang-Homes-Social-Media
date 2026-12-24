# This road turns into a river

46.4 s · 9:16 · 30 fps · flat-vector science-explainer look (picked by the owner as "Kurzgesagt look"; drawing kit grown from `count-the-lifts`) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** condo buyers in KL.
**Hook (0:00):** a wave chases the cars through the tunnel. THIS ROAD TURNS INTO A RIVER.
**Turn:** the tunnel cannot reach every street.
**Close:** three questions before you buy: has the street flooded, is the car park underground, where is the electrical room. Then "Follow Senang Homes for more info" (owner, 2026-12-24).

| Time | Voice | Picture |
|---|---|---|
| 0:00 | This road turns into a river. On purpose. | The wave takes over the road; the owl pulls the lever in the control room |
| 0:03 | It's the SMART Tunnel, under KL. On a normal day, cars on top, water below. | Down from the KL skyline into the tunnel, cut open: cars, cars, water |
| 0:08 | But when a big storm hits, the cars go out, the gates shut, and they let the flood in. | The storm, the cars leave, the gates shut, the water comes in |
| 0:14 | They've done it 11 times since 2007. | Eleven drops, one for each time |
| 0:18 | In December 2021, it carried away 5 million cubic metres. That's 2,000 Olympic pools. | The tunnel carries the water; then 2,000 pools |
| 0:25 | But it can't reach every street. In 2022, floods hit areas outside its coverage. | The sad tunnel cannot stretch to the flooded shops |
| 0:31 | So before you buy, ask 3 things. Has this street flooded? Is the car park underground? And where's the electrical room? | A condo cut open, with the three questions numbered on it |
| 0:38 | Because if that one floods, everyone sits in the dark. | The water reaches the electrical room and every window goes dark |
| 0:42 | Follow Senang Homes for more info. | The title says FOLLOW SENANG HOMES FOR MORE INFO; a pointer taps Follow |

To scale: 5 million m³ / 2,500 m³ a pool (50 x 25 x 2 m) = 2,000 pools. All 2,000 are drawn. 11 drops = 11 openings.

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| Road decks opened to floodwater 11 times since 2007 (as of 29 Oct 2026) | [Malay Mail](https://www.malaymail.com/amp/news/malaysia/2026/10/29/a-road-when-its-dry-a-river-when-it-pours-how-kls-smart-tunnel-switches-from-highway-to-flood-channel/240340), [Malay Mail](https://www.malaymail.com/amp/news/malaysia/2026/10/29/inside-kls-smart-tunnel-the-hidden-work-behind-its-flood-fighting-operation/240836) |
| 5 million m³ carried away in December 2021 | [The Star](https://www.thestar.com.my/news/nation/2021/12/22/smart-tunnel-stretched-beyond-the-max) |
| How the tunnel works: two road decks, water below | [Wikipedia](https://en.wikipedia.org/wiki/SMART_Tunnel) |
| March 2022: the flooded rivers were outside its coverage (operator) | [The Vibes](https://www.thevibes.com/articles/news/55984/Floods-in-Klang-Valley-out-of-Smart-Tunnel-coverage-area-operator) |
| Flooded electrical equipment is switched off until it is safe (background for the last line; no condo named) | [The Star](https://thestar.com.my/news/nation/2022/03/07/floods-tnb-shuts-down-numerous-substations-around-klang-valley-for-safety-reasons), [Business Today](https://www.businesstoday.com.my/2021/12/21/tnb-power-will-not-be-restored-immediately/) |

Left out on purpose: No condo, street or developer is named, and the film does not say the tunnel failed.
Before it posts: check the count of 11 openings; another storm makes it 12.

## Rebuild
```bash
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`tools/film.py` holds the words, gaps and sounds. `assets/lib/world.js` is the whole film, written by hand; it reads its timing from `cues.js`.
rain.ogg, rumble.ogg and splash.ogg made here from filtered noise; the other sound effects are CC0 (Kenney, Freesound).
