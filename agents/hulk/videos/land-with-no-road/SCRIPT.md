# You can't get to this land

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 2 April 2027, the owner has not approved one.

**Style:** hand-painted Japanese animated film, as the owner asked on 26 Dec 2026 ("next content batch in ghibli style"). Only the feeling is borrowed: characters, places and copy are our own, and posts do not name any studio. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

41.5 s, loops into its first frame.

**The cast:** a young buyer with round glasses and a map, a neighbour who is only being kind, an officer who has to think about it, and a goat.

- **Hook (0-2 s):** "This land is for sale. But nobody can reach it." On screen from frame 0: You can't get to this land
- **Open loop:** what is wrong with it?
- **Second loop:** can anything be done?
- **Close:** if the road on the plan does not touch the land, you are buying an island
- **What the buyer takes away:** look at the plan, find the road, and check that it touches the land
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This land is for sale. But nobody can reach it. | You can't get to this land | A bright meadow, fenced in on every side |
| vo02 | It has a stream. It has a mango tree. It even has a goat. | A stream, A mango tree, Even a goat, one after another | The meadow, the goat looks at us |
| vo03 | So what's missing? A road. Every side belongs to somebody else. | No road, then Neighbours all round | He scratches his head over the plan, his own plot is boxed in red |
| vo04 | You can walk in, sure. Through the neighbour's garden. He's just being kind. | The neighbour's path | An old man waves him through |
| vo05 | But gardens get sold. And walls go up. | Then a wall | A brick wall and a locked gate in the rain, a chicken on top |
| vo06 | You can ask the land office for a right of way. They'll look into it. And they can say no. | Right of way: you can ask for one, then They can say no | An officer studies the plan, he waits |
| vo07 | So before you fall for the view, look at the plan. Find the road. Does it touch your land? | Find the road, then Does it touch? | On the plan the road is marked in yellow, his plot in red, and there is a plot in between |
| vo08 | If it does, lovely. Bring the goat. | Road? Yes! | He cycles in on a red earth road, the goat trots along |
| vo09 | If it doesn't, you're buying an island. | An island | The mango tree and the goats on an island, he looks across from a jetty |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- National Land Code, Peninsular Malaysia.
- A made-up map. Ask a licensed surveyor or lawyer.

Voice: local Kokoro, the house voice, a little slower than usual.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.1` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| An owner or occupier can ask the Land Administrator for a right of way, who holds an enquiry and only orders it if satisfied it is expedient | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), sections 388 to 391, especially 390, **read** |
| A path through a neighbour's land by kindness is not a right and can end | [House Buyers Association, "Landlocked landlords"](https://www.hba.org.my/articles/salleh_buang/2006/landlocked.htm), [Legal That Works on rights of use](https://www.legalthatworks.com/blog/right-of-use-and-wayleave-agreements-malaysia), search results, **not opened** |
| Check on the plan that the land touches a road | same two search results |

**Close to another video:** `path-through-your-garden` (queued for 20 March 2027) tells the right of way from the neighbour's side. This one is the buyer's side: check before you pay.

**Not claimed:** how often the land office says yes, how long it takes, or what is paid to the neighbour.

**Simplified:** neighbours can also agree and register an easement between them. Sabah and Sarawak have their own land laws.

A road you can see is not always a public road. That is why the small print sends people to a surveyor or a lawyer.
