# You can eat Sentul

34.9 s · 9:16 · 30 fps · paper collage, Vox style (owner's rule) · loops: the last frame is the first ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**Series:** How KL got its names, part 3. Part 1 is `bangsar-two-names`, part 2 is `brickfields-dont-pull`.
**For:** anyone who knows Sentul by its trains, and buyers looking around it.
**Hook (0:00):** a gentleman with an enormous mouth is about to bite a station sign. "You can eat Sentul."
**Open loop:** how can you eat a place? Half of it closes at 0:04 (it is a fruit). "Probably." at 0:11 opens the second: is that really where the name comes from?
**Close:** the homes we list nearby. Comment "SENTUL".

| Time | Voice | Picture |
|---|---|---|
| 0:00 | You can eat Sentul. | He bites the end off the SENTUL sign |
| 0:02 | It's yellow, it's sour, and it's sweet. | He chews; his face does each one |
| 0:04 | Sentul is a fruit. | A yellow fruit drops in, and one cut open: "soft and white inside" |
| 0:06 | The tree can grow as tall as a ten-storey block. | A tree and a block grow side by side, floor by floor |
| 0:08 | They used to grow here. So that's where the name comes from. | A grove pops up; six fruits fall and spell SENTUL |
| 0:11 | Probably. | A rubber stamp: PROBABLY. |
| 0:12 | Because then, the trains came. | A steam engine rushes down the track, the trees lean away |
| 0:14 | In 1905, the railway built its workshops here. | Brick sheds drop in, engines move in, people arrive |
| 0:18 | 5,000 people worked in the dust. | A crowd fills the page, then the dust covers it |
| 0:20 | And some say the name is Tamil, for exactly that. Dust. | A card: "senggul tul" means DUST. A pile of rocks looks on |
| 0:24 | So. Fruit, or dust? Most people say fruit. | Team Fruit against Team Dust. Fruit cheers, the engine sulks |
| 0:27 | The workshops closed. The name stayed. | The doors are boarded up, condos rise, the word does not move |
| 0:29 | Comment SENTUL, for the homes we list near there. | The word lands in a comment bubble |
| 0:32 | And next time you're hungry, remember... | Back to the open mouth |

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| Sentul is believed to be named after the sentul (santol) tree, once often found there | [EdgeProp](https://www.edgeprop.my/content/1581116/what-do-names-these-places-mean), [Free Malaysia Today, 2025](https://www.freemalaysiatoday.com/category/leisure/2025/06/16/tracing-sentuls-tracks-kls-overlooked-neighbourhood), [Time Out KL](https://www.timeout.com/kuala-lumpur/things-to-do/tales-from-the-streets-origins-of-sentul-street-names). None gives an old record, hence "Probably." |
| The fruit: yellow skin, white flesh, sour and sweet; the tree reaches about 30 m | [FRIM](https://www.frim.gov.my/quicklinks/sentul-a-nearly-forgotten-but-nutritious-fruit/). Some sources say up to 45 m. Ten storeys at about 3 m each is 30 m |
| 1905: the railway's central workshops | [Says](https://says.com/my/lifestyle/did-you-know-that-the-110-year-old-sentul-depot-was-attacked-in-world-war-ii), [Wikipedia](https://en.wikipedia.org/wiki/Sentul_Komuter_station). Some give 1904 as the start of building |
| About 5,000 workers at the height | [YTL](https://www.ytl.com/shownews.asp?newsID=4797&cID=3&category=analysts), [The Star, 2010](https://www.thestar.com.my/lifestyle/features/2010/10/09/sentul--a-historic-railway-town). A peak, not the number in 1905: the small print says "at their height" |
| Some say the name is Tamil, "Senggul Tul", for the dust of the workshops | EdgeProp only: "rock dust" in the [English page](https://www.edgeprop.my/content/1581116/what-do-names-these-places-mean), "dust" in the [Chinese page](https://www.edgeprop.my/content/1604270/房屋趣：七个地名的由来). No second source found |
| The workshops closed; the old depot is used for events and food | [Malay Mail, 2018](https://www.malaymail.com/amp/news/life/2018/09/13/110-year-old-sentul-depot-opens-doors-to-public/1672188). Sources differ on the year they closed, so the film gives none |
| Homes nearby | senanghomes.com, checked 2026-12-24: Minest (Sentul), LRT Sentul Timur about 700 m |

**Ask a Tamil speaker before it posts:** the everyday Tamil words nearest to "senggul tul" are *sengal* (brick, [Shabdkosh](https://shabdkosh.com/dictionary/tamil-english/செங்கல்/செங்கல்-meaning-in-english)) and *thool* (dust or powder), so "brick dust" may be closer than EdgeProp's "rock dust". The film says only "dust" in the voice and in large type, and puts "rock dust" in EdgeProp's name in the small print.

Drawn, not known: the gentleman, the engines and the sheds are inventions. The trees stepping aside for the train is a picture, not a claim that the railway cut them down.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.18 && python tools/align.py   # voice, word timings
python3 tools/build.py        # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
