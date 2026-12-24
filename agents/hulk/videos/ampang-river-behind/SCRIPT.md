# There's a river behind this word (Ampang)

34.9 s · 9:16 · 30 fps · paper collage, Vox style (owner's rule) · loops: the last frame is the first ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**Series:** How KL got its names, part 4. After `bangsar-two-names`, `brickfields-dont-pull` and `sentul-you-can-eat`.
**For:** anyone who has sat in traffic on Jalan Ampang, and buyers looking around it.
**Hook (0:00):** the word AMPANG is nailed to a plank wall with a river behind it, and the wall has sprung a leak over a traffic jam. "There's a river behind this word."
**Open loop:** what river, and why is it behind a word? It closes at 0:21 (the wall is a dam) and 0:25 (the word means dam). The traffic is explained only by the last line: "next time you're stuck on Jalan Ampang".
**Close:** the homes we list there. Comment "AMPANG".

| Time | Voice | Picture |
|---|---|---|
| 0:00 | There's a river behind this word. | One leak, then two more |
| 0:02 | Don't worry. It's holding. | A cork, another cork, a finger. Then a fourth leak |
| 0:04 | In 1857, 87 men came up the Klang river, looking for tin. | Eight boats of ten hats and one of seven: 87 |
| 0:09 | They landed where two rivers meet, and walked into the jungle. | The Klang and the Gombak from above, then the trees close in |
| 0:12 | Within a month, most of them had died of malaria. | 87 hats; 69 go out, one by one. No joke, no bounce |
| 0:16 | But more men came. And they found it. | A river full of boats, then a pan of tin ore |
| 0:18 | Tin has to be washed, in a lot of water. So the miners built dams. | The water rises; three plank walls slam down and hold it |
| 0:22 | In Malay, a dam is an empangan. Over the years, that became Ampang. | EMPANGAN on the wall: AN falls off, the E is knocked out by an A |
| 0:26 | The mines are gone. The name stayed. | The wall falls, the river drains, condos rise, the word does not move |
| 0:29 | Comment AMPANG, for the homes we list there. | The word lands in a tin can's speech bubble |
| 0:32 | And next time you're stuck on Jalan Ampang, remember... | Back to the wall, from inside the traffic |

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| The name comes from the Malay *empangan*, a dam, after the miners' dams | [Wikipedia, Ampang](https://en.wikipedia.org/wiki/Ampang,_Kuala_Lumpur), [Going Places](https://goingplaces.malaysiaairlines.com/kuala-lumpur-mines-to-metropolis/), [EdgeProp](https://www.edgeprop.my/content/1581116/what-do-names-these-places-mean), [Penang Travel Tips](https://www.penang-traveltips.com/malaysia/selangor/ampang.htm). *Empangan* = dam: [Wiktionary](https://en.wiktionary.com/wiki/empang), [KBBI](https://kbbi.web.id/empang) |
| How *empangan* became Ampang | Not settled. [Heritage Malaysia](https://heritagemalaysia.my/Kl-Ampang.html) credits the way Chinese miners said it ("Ampangan"); others point to an older spelling. The voice says only "over the years"; the small print gives both |
| 1857: 87 men sent by Raja Abdullah of Klang and Raja Juma'at of Lukut; they landed where the Klang and the Gombak meet and walked to Ampang | [History of Kuala Lumpur](https://en.wikipedia.org/wiki/History_of_Kuala_Lumpur), [Medan Pasar](https://wikiwand.com/en/articles/Medan_Pasar) |
| Most died of malaria within a month: 69 of the 87 | [History of Kuala Lumpur](https://en.wikipedia.org/wiki/History_of_Kuala_Lumpur), [Heritage Malaysia](https://heritagemalaysia.my/Kl-Ampang.html). Lonely Planet has all but 17, so the film says "most" and "about 69" |
| More men were sent, and the first tin was exported in 1859 | [History of Kuala Lumpur](https://en.wikipedia.org/wiki/History_of_Kuala_Lumpur) |
| Homes there | senanghomes.com, checked 2026-12-24: Trinity Sensoria (Ampang), Cappella Embassy (off Jalan Ampang), Armani Hallson KLCC and The Ashbourne (Jalan Ampang) |

**Left out on purpose:** whether Kuala Lumpur itself began with these men. Historians argue about it ([Malaysiakini](https://www.malaysiakini.com/news/783626), [Malay Mail](https://www.malaymail.com/news/what-you-think/2017/04/27/on-the-founder-of-kuala-lumpur-ranjit-singh-malhi/1365477)). So does the exact place of the dam, which only weak sources give.

Drawn, not known: the plank wall, the boats and how many men sat in each, and the fish.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.18 && python tools/align.py   # voice, word timings
python3 tools/build.py        # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
