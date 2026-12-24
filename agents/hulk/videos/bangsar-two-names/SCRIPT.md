# Bangsar is two men's names

34.5 s · 9:16 · 30 fps · paper collage, Vox style (owner's rule) · loops: the last frame is the first ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** anyone who knows Bangsar, and buyers looking there.
**Hook (0:00):** the word BANGSAR tears into two halves, one for each man.
**Turn (0:18):** the workers find the name too long, and cut it.
**Close:** nine projects we list there. Comment "BANGSAR".

The word is one strip of paper from 0:18 to 0:32: scissors take out E-GRI, a hand swaps the U for an A, the trees fall behind it and the condos rise, and then it is what you type.

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Bangsar is two men's names. | Two paper gentlemen with tyres for heads hold a street sign; it tears; hats tip |
| 0:02 | Both from Europe. | They look at each other |
| 0:04 | It's 1906. Cars are new, and they all need tyres. | An 1898 car rolls in, tyres follow |
| 0:08 | So a London company plants rubber trees around Kuala Lumpur. | A ship runs down the strait; trees come up round the dot |
| 0:11 | Two names on its first board. Edouard Bunge, and Alfred Grisar. | Each pops up behind his name plate |
| 0:15 | So the estate is called Bunge-Grisar. | The estate board drops between two posts |
| 0:18 | But the workers tapping the trees found that too long. They cut it down to Bungsar. | A tapping knife on a rubber tree; scissors |
| 0:23 | Later, one letter changed. Bangsar. | U off, red A on |
| 0:26 | The trees are gone. The name stayed. | Trees fall, condos rise, the word does not move |
| 0:28 | Today, we list nine projects there. Comment BANGSAR for the list. | The nine names; the word lands in a comment bubble |
| 0:32 | And next time you say it, remember... | Back to the two men |

Small print from 0:04 to 0:25: "The most widely documented story. Some researchers disagree."

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| Named after Edouard Bunge and Alfred Grisar; Bunge-Grisar, then Bungsar, then Bangsar | [The Star QuickCheck](https://www.thestar.com.my/news/true-or-not/2026/07/17/quickcheck-did-two-european-planters-give-bangsar-its-name) (rated true), [SAYS](https://says.com/my/lifestyle/bangsar-got-its-name-from-two-european-men-in-the-early-1900s), [Time Out](https://www.timeout.com/kuala-lumpur/things-to-do/decoding-kl-street-names) |
| Kuala Lumpur Rubber Co., London, May 1906; both men on its first board | [The Star, plantation names](https://www.thestar.com.my/business/business-news/2025/07/07/unpacking-the-legacy-in-plantation-names), [Wikipedia, Bangsar Park](https://en.wikipedia.org/wiki/Bangsar_Park) |
| Some researchers disagree | The Star QuickCheck reports another explanation from UKM researchers |
| "From Europe" | Sources disagree on each man's country, so the film does not name one |
| Nine projects | senanghomes.com, area "Bangsar", checked 2026-12-24: 33 layouts in 9 projects |

Drawn, not known: what the two men looked like (they have tyres for heads for that reason), and who cut the word and when. The map leaves out everything but Sumatra and the peninsula, and London is not on its scale.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python3 tools/props/prep7.py <photo folder> assets/img    # only to cut the museum photos again (assets/CREDITS.md)
python3 tools/build.py        # film.html, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
