# Don't pull this brick (Brickfields)

34.3 s · 9:16 · 30 fps · paper collage, Vox style (owner's rule) · loops: the last frame is the first ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**Series:** How KL got its names, part 2. Part 1 is `bangsar-two-names`, part 3 is Sentul.
**For:** anyone who knows KL Sentral, and buyers looking around it.
**Hook (0:00):** a clock-tower building stands on one brick, and a hand is pulling it out. "Don't pull this brick."
**Open loop:** how can one brick hold up a city? It closes at 0:20, when the bricks spell BRICKFIELDS.
**Close:** the homes we list nearby. Comment "BRICKFIELDS".

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Don't pull this brick. | The building tips each time the hand tugs |
| 0:01 | It's holding up old Kuala Lumpur. | The brick strains, the building looks down |
| 0:04 | In 1881, the town was wood and palm leaves. | Huts pop up; "wood" and "palm leaves" are pointed out |
| 0:07 | That year, it burned. Then it flooded. | An oil lamp tips over, roofs burn, the water rises and the huts float |
| 0:09 | So the order came. Build in brick. | The British Resident (a brick for a head): wood and leaves crossed out, brick ticked |
| 0:11 | But who had enough bricks for a whole town? | One brick looks up at a town drawn in chalk |
| 0:14 | Kapitan Yap Ah Loy bought some land just outside, | A sod of land lands under the town: SOLD |
| 0:17 | and started baking them. | A brick kiln puffs; bricks fly out |
| 0:19 | A field, full of bricks. | The field fills, row by row |
| 0:20 | So people called it exactly that. | BRICKFIELDS, one letter to a brick. "very creative." |
| 0:22 | Later, a factory there helped build this. It took about four million bricks. | Bricks fly up into a wall; the clock tower rises; the counter runs to 4,000,000 |
| 0:27 | The kilns are gone. The name stayed. | Kilns drop out, condos rise, the word does not move |
| 0:29 | Comment BRICKFIELDS, for the homes we list near there. | The word lands in a comment bubble |
| 0:32 | And whatever you do, please... | Back to the brick |

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| Brickfields is named after its brick industry | [The Star QuickCheck, 2022](https://www.thestar.com.my/news/true-or-not/2022/08/02/quickcheck-is-brickfields-in-kuala-lumpur-really-named-after-bricks), rated true |
| 1881: a fire in January and a flood in December destroyed much of a town of wood and palm leaf (attap) | [Sin Sze Si Ya Temple history](https://thessssytemplekl.com/artifact/kapitan-yap-ah-loy-and-the-early-years-of-kuala-lumpur/), The Star QuickCheck. The oil lamp is "reportedly" |
| The British Resident (Frank Swettenham) had the town rebuilt in brick and tile | The Star QuickCheck, [Wikipedia, Brickfields](https://en.wikipedia.org/wiki/Brickfields,_Kuala_Lumpur) |
| Kapitan Yap Ah Loy bought land there for brick making | The same two, [EdgeProp](https://www.edgeprop.my/content/buoyant-brickfields). Some accounts put kilns there in the 1870s, or give the first kiln to Yap Kwan Seng |
| About four million bricks; a government brickworks in Brickfields supplied bricks for the clock-tower building | [Wikipedia, Sultan Abdul Samad Building](https://en.wikipedia.org/wiki/Sultan_Abdul_Samad_Building), [The Brick-making Industry in Kuala Lumpur](https://www.researchgate.net/publication/318111102_The_Brick-making_Industry_in_Kuala_Lumpur_in_the_Late_Nineteenth_Century). Some red bricks may have come from India, so the voice says "helped" |
| KL Sentral stands on Brickfields' old railway yard | [Wikipedia, KL Sentral](https://en.wikipedia.org/wiki/Kuala_Lumpur_Sentral_station) |
| Homes nearby | senanghomes.com, checked 2026-12-24: Sentral Suites (KL Sentral) and One Seputeh Residence (Tun Sambanthan monorail, about 860 m) |

Drawn, not known: what the two men looked like (they have bricks for heads for that reason), the shape of the kiln, and the "order" on paper. "Holding up old Kuala Lumpur" is a picture, not a claim about one brick.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.18 && python tools/align.py   # voice, word timings
python3 tools/build.py        # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
