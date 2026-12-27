# The sea took this garden

**Status: built 26 Dec 2026, not scheduled.** The owner approved 10 April 2027 on 27 Dec 2026, but another video took that day first, so a new date is needed.

**Style:** hand-painted Japanese animated cinema, as the owner asked on 26 Dec 2026. Only the feeling is borrowed: big skies, wind, a gentle giant, quiet moments. Characters, places and copy are our own, and posts do not name any studio or director. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

44.61 s, loops into its first frame.

**The cast:** a girl, her grandfather who keeps the swing, and a leatherback turtle old enough to have known the garden (the turtle Terengganu is famous for).

- **Hook (0-2 s):** "The sea took Grandpa's garden. And by law, it can keep it." On screen from frame 0: The sea took this garden
- **Open loop:** how can the law let the sea keep it?
- **Second loop:** and if the sea goes out again?
- **Close:** what the sea covers becomes State land and does not come back by itself; but nobody said anything about the swing
- **What the buyer takes away:** buying by the sea: take the plan to the beach, with a land surveyor, and find every boundary stone on dry land
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The sea took Grandpa's garden. And by law, it can keep it. | The sea took this garden | Grandfather and granddaughter from behind, hand in hand; the fence posts walk into the sea |
| vo02 | There used to be a gate here. And a swing. | (picture only) | Evening: a garden gate and a swing standing in the water |
| vo03 | One evening, an old turtle took her down, to look. | (picture only) | Moonlight: a turtle bigger than a car comes out of the sea and bows to the girl |
| vo04 | The gate was still there. The well. And the boundary stone. | (picture only) | She rides the turtle through the drowned garden, over the gate and the well |
| vo05 | But when the sea covers your land, that part stops being yours. It belongs to the State. | That part stops being yours / It belongs to the State | She touches the boundary stone on the sea floor |
| vo06 | And if the sea goes out again? Your land does not grow. | The sea goes out again? / Your land does not grow | The sea has gone far out; the gate stands alone on wet sand |
| vo07 | So, buying a house by the sea? Don't only read the plan. Walk it. | Don't only read the plan / Walk it | A couple on the beach holds the plan in the wind while the waves reach their shoes |
| vo08 | Bring a land surveyor. Find every boundary stone. On dry land. | Find every boundary stone / on dry land | A land surveyor at her instrument, the girl holds the pole on a boundary stone in the grass |
| vo09 | The sea kept the garden. Grandpa kept the swing. | (picture only) | The swing now hangs from the big tree behind the house; the grandfather pushes |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- National Land Code, section 49.
- Same section. A lawful sea wall can be an exception.

Voice: local Kokoro, the house voice, slower than usual, with room for the pictures.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.05` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| When the sea covers part of your land, that part stops being yours and belongs to the State | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 49, **read**: the area "shall thereupon cease to form part of that land, and shall become State land" |
| If the sea goes out again, your land does not grow | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 49, **read**: the boundaries shall not "be affected by any retreat of the shoreline" |
| A lawful sea wall can be an exception | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 353, subsection (2), proviso (ii), **read**: it can bring a lawfully built sea wall inside the boundary, unless the land would grow substantially |
| The coast really is moving | [Utusan, January 2025](https://www.utusan.com.my/berita/2025/01/hakisan-ubah-landskap-peta-malaysia/): about 175 km of the east coast in one year, search result, **not opened, not said in the video** |

**Simplified:** the same rule holds for river banks. Sabah and Sarawak have their own land laws.

**Not claimed:** that there is or is not any help or compensation for the owner. Ask the land office.

**For a lawyer or surveyor to look at before it posts:** the wording "it can keep it".

**Close to other videos:** `the-wall-remembers` and `road-turns-into-river` are about floods.
