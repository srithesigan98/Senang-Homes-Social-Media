# KL might have the wrong name

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 22 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

36.7 s (18 bars of music), loops into its first frame.

**The cast: a city wearing a name sticker,** two rivers with faces, a goose in a paper boat and on a bicycle, and a frog asleep under the condos.

- **Hook (0-2 s):** "KL might have the wrong name." On screen from frame 0: KL MIGHT HAVE THE WRONG NAME
- **Open loop:** what should it be called?
- **Second loop:** then where did Lumpur come from?
- **Close:** nobody knows for sure. But place names remember the land: hill, valley, swamp
- **What the buyer takes away:** read the name of the road before a viewing, then ask where the rain goes
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | KL might have the wrong name. | KL MIGHT HAVE THE WRONG NAME | Three buildings with faces hold up a sticker: HELLO, MY NAME IS Kuala Lumpur, with a question mark |
| vo02 | Lumpur means mud. And a kuala is where two rivers meet. | LUMPUR MEANS MUD, KUALA MEANS TWO RIVERS MEET | The goose gets splashed by a heap of mud, two rivers meet below: 1, 2, KUALA |
| vo03 | But a kuala usually takes the name of the smaller river. The one that joins. | THE SMALL RIVER GIVES THE NAME, THE ONE THAT JOINS | The goose sails down the small river into the big one; the road sign fills in: KUALA, SMALL ONE |
| vo04 | Here, that's the Gombak. So this city should be called, Kuala Gombak. | HERE, THAT'S THE GOMBAK, SO IT SHOULD BE KUALA GOMBAK | GOMBAK and KLANG light up, a yellow board covers LUMPUR on the big sign |
| vo05 | So why Lumpur? Nobody knows for sure. Maybe a lost river, called Sungai Lumpur. | WHY LUMPUR? NOBODY KNOWS, MAYBE A LOST RIVER | Two bird detectives and a MISSING poster; the river on it turns brown: SUNGAI LUMPUR? |
| vo06 | Your address has a story too. Bukit means hill. Lembah means valley. And Paya? Swamp. | YOUR ADDRESS HAS A STORY, BUKIT = HILL, LEMBAH = VALLEY, PAYA = SWAMP | One bicycle ride over a hill, down a valley and into a swamp |
| vo07 | Those names are older than the condos. They remember the land. | OLDER THAN THE CONDOS, THEY REMEMBER THE LAND | Beside an old PAYA sign: forest, kampung house, shophouses, condos. The sign has roots, and a frog wakes up below |
| vo08 | So before your next viewing, read the name first. Then ask, where does the rain go? | READ THE NAME FIRST, THEN ASK ABOUT THE RAIN | The goose reads JALAN PAYA, a raindrop with a suitcase looks for the way out |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The splash comes from `pool-with-no-edge`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Lumpur means mud; a kuala is where two rivers meet, and it is usually named after the river that joins the bigger one, so "Kuala Gombak" would be expected | [Wikipedia, Kuala Lumpur](https://en.wikipedia.org/wiki/Kuala_Lumpur), opened |
| The origin is not certain; one idea is a river once called Sungai Lumpur | the same page |
| Paya is a swamp | [Wikipedia, Paya Lebar](https://en.wikipedia.org/wiki/Paya_Lebar), opened; bukit (hill) and lembah (valley) are everyday Malay |

**Said for honesty:** "might", "usually", "nobody knows for sure" and "maybe".
**Not claimed:** that the name is a mistake, that a home on a Jalan Paya floods, or that a hill name keeps a home dry. The film says ask.
**Weakest fact:** the naming custom and the lost river come from one Wikipedia page. It is an argument, not a settled matter.
