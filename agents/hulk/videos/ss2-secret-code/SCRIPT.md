# What does the SS in SS2 stand for?

**Status: built 24 Dec 2026, on the calendar for 8 February 2027** (owner approved the date on 25 Dec 2026).

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, with the birds of `who-builds-best` and `the-other-14`. World, characters and copy are our own. Logo top right for the whole video.

38 s (19 bars of music), loops into its first frame.

**One object: the letters.** They are blocks with eyes and legs. In frame 0 the two S wear hats and dark glasses: they are hiding something.

- **Hook (0-2 s):** "What does the SS in SS2 stand for?" On screen from frame 0: WHAT DOES THE "SS" STAND FOR?
- **Open loop:** what is behind the letters? A locked vault sits under the street.
- **Second loop:** SS2 and SS15 share the letters. Why not the city?
- **Close:** the letters came from two places, and they do not tell you which city you are in.
- **What the buyer takes away:** check the city council, not only the letters in the address.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | What does the SS in SS2 stand for? | WHAT DOES THE "SS" STAND FOR? | Two letters in disguise on a sign, the hornbill with a glass, a vault door turning under the street |
| vo02 | Not sub section. It's two places. Sungai Way, and Subang. | NOT "SUB SECTION", then IT'S 2 PLACES | Inside the vault: the wrong word gets a cross, each S opens into its place, a picture lights up for each |
| vo03 | PJ kept growing along the Way River, towards Subang. So the new sections got both names. | PJ KEPT GROWING, then SO THEY GOT BOTH NAMES | From above: the goose rows down the river and houses follow it, each place gives one S |
| vo04 | PJS? Petaling Jaya, Selatan. South. PJU? Utara. North. | PJS = SOUTH, PJU = NORTH | The letters open into words, a compass swings under them |
| vo05 | Now it gets strange. SS2 is in PJ. SS15 isn't. | NOW IT GETS STRANGE, then SS2 IS IN PJ, SS15 ISN'T | An island with 26 numbered signs. One tick, one cross, and the island cracks |
| vo06 | Sections 12 to 19 belong to Subang Jaya. | the same | Signs 12 to 19 break off and land on a second island: Subang Jaya |
| vo07 | And USJ? The U hides a company. United Estates Projects, the developer. | AND USJ?, then THE U HIDES A COMPANY | The U opens like a cupboard: U, E, P, each opens into its word. A building site below |
| vo08 | So before you buy, check the city, not just the letters. | BUYING A HOME?, then CHECK THE CITY | Two neighbours at night. Their bills go down two pipes to two different city halls |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back on the street. The hats go on again: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/build.py` joins `tools/kit.js` (shared drawings), `tools/scenes.js` (this film) and `tools/kit-end.js` into `assets/lib/world.js`, and writes the word timings, captions, sounds and `index.html`. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`, makes the music. Never edit `world.js` by hand. Voice: `tools/tts.py`, then `tools/align.py`.

## Where each claim comes from

The two Wikipedia pages were opened on 24 Dec 2026, after the film was made, and they confirm it: SS is Sungei Way-Subang, PJS is Selatan, PJU is Utara, SS12 to SS19 come under the Subang Jaya City Council, and USJ is UEP Subang Jaya. The Star's articles were read through search results only, **not opened**.

| Claim | Source |
|---|---|
| SS is Sungai Way-Subang, not "sub section" | [The Star, QuickCheck, 24 Mar 2023](https://www.thestar.com.my/news/true-or-not/2023/03/24/quickcheck-does-the-039ss039-in-ss2-mean-sungai-way-subang) |
| PJ grew along the Way River until it nearly reached what became Subang Jaya; the sections run SS1 to SS26 | the same article |
| PJS is Selatan (south), PJU is Utara (north); SS12 to SS19 come under Subang Jaya's council | [Wikipedia, list of Petaling Jaya city sections](https://en.wikipedia.org/wiki/List_of_Petaling_Jaya_city_sections) |
| USJ is UEP Subang Jaya; UEP was United Estates Projects, the developer | [Wikipedia, UEP Subang Jaya](https://en.wikipedia.org/wiki/UEP_Subang_Jaya), [The Star, 17 Jan 2004](https://www.thestar.com.my/business/business-news/2004/01/17/sime-uep--classic-case-of-turning-challenges-into-opportunities) |

**Not claimed:** that one council is better or cheaper than the other, or that a home changes price at the border.
**Weakest fact:** the list of which sections belong to which council rests on Wikipedia. A quick look at the Subang Jaya council's site would settle it.
