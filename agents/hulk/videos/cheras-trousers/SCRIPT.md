# Cheras may be named after a pair of trousers

34.5 s · 9:16 · 30 fps · paper collage, Vox style (owner's rule) · loops: the last stride leads into the first ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**Series:** How KL got its names, part 5. After `bangsar-two-names`, `brickfields-dont-pull`, `sentul-you-can-eat` and `ampang-river-behind`.
**For:** anyone who lives in, eats in or drives through Cheras, and buyers looking there.
**Hook (0:00):** an empty pair of white silat trousers sprints down a street of shophouses at night. "Cheras may be named after a pair of trousers."
**Open loop:** how can trousers name a place? It closes at 0:21, when we run beside them and hear the sound: cheroh, cheras, cheroh, cheras.
**Close:** the home we list there. Comment "CHERAS".

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Cheras may be named after a pair of trousers. | The trousers run, leap a gap, and speed off |
| 0:03 | There are three suspects, and no proof. | A police line-up: a rice sack, a log, the trousers |
| 0:05 | Suspect one, rice. Paddy grew here, and rice in Malay is beras. One sound off. | The sack in a paddy field; the B is circled |
| 0:10 | Suspect two, a tree, stuck in a stream. The hard heart of a tree is teras. Also one sound off. | Seven men pull a log that will not move; the log is cut open; the T is circled |
| 0:16 | Suspect three, Tok Perimbun, a silat master. They say he ran so fast, his trousers went cheroh, cheras, cheroh, cheras. | The trousers kick, vanish, and we run beside them |
| 0:23 | So who did it? Nobody knows. But only one suspect says the whole name. | The line-up again: BERAS, TERAS, CHERAS. The trousers tiptoe off |
| 0:28 | Comment the word Cheras, for the home we list there. | The trousers pull a banner |
| 0:31 | And if something runs past you tonight, listen. | The empty street, then the trousers come back |

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

All three are stories people tell. **None is proven**, and the film says so out loud ("no proof", "nobody knows") and in small print.

| Claim | Source |
|---|---|
| Rice: from *beras*, said differently by Chinese settlers; paddy grew there (one source says widely, in the late 1880s) | [EdgeProp](https://www.edgeprop.my/content/1581116/what-do-names-these-places-mean), [TRX city guide](https://city.trx.my/cheras-where-charming-history-meets-modern-vibrancy) |
| A tree: a big trunk of hardwood stuck in a stream that nobody could move; *teras* is the hard heart of a tree; the stream was called Sungai Teras | [PropSocial](https://www.propsocial.my/topic/2051), [Penang Travel Tips](https://penang-traveltips.com/malaysia/kuala-lumpur/cheras.htm), [Jalan Cheras](https://kualalumpurcity.my/jalan-cheras), [Chinese Wikipedia](https://zh.wikipedia.org/wiki/%E8%95%89%E8%B3%B4) |
| Tok Perimbun, a silat master whose trousers went "cheroh cheras" when he ran | TRX city guide (above), [UEM Sunrise](https://www.uemsunrise.com/highlights/blog/unveiling-cheras-a-top-3-investment-hotspot), [iProperty](https://www.iproperty.com.my/property-insights/cheras-kl-or-cheras-selangor-which-is-better-for-investment-87351) |
| Nobody knows which is right | [StarProperty](https://best.starproperty.my/best/2018/featured/growth-potential-of-a-sought-after-district) |
| There are more: the Chera dynasty of India, a banana plantation | Small print only. Same sources |
| The home there | senanghomes.com, checked 2026-12-24: one project in Cheras, Binastra Cochrane (Jalan Cochrane), so the voice says "the home", not "homes" |

Drawn, not known: what the trousers looked like, how many men pulled the log, and the line-up.
Tok Perimbun is never shown: only the trousers, with no face and no body, so nobody is made fun of.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.18 && python tools/align.py   # voice, word timings
python3 tools/build.py        # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
