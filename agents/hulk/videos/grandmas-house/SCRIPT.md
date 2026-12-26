# We can't sell Grandma's house

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 27 March 2027, the owner has not approved one.

**Style:** hand-painted Japanese animated film, as the owner asked on 26 Dec 2026 ("next content batch in ghibli style"). Only the feeling is borrowed: characters, places and copy are our own, and posts do not name any studio. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

40.9 s, loops into its first frame.

**The cast:** a small girl, her mother, a family that agrees on everything except what comes next, and a grandmother who, it turns out, is on the phone.

- **Hook (0-2 s):** "Grandma left us her house. But we can't sell it. Not yet." On screen from frame 0: We can't sell Grandma's house
- **Open loop:** why not, if it is theirs?
- **Second loop:** what does the family have to do first?
- **Close:** the title still says Grandma until the land office writes in the person who may act for her
- **What the buyer takes away:** when buying an inherited house, ask whose name is on the title today
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Grandma left us her house. But we can't sell it. Not yet. | We can't sell Grandma's house | A girl looks up at an old kampung house under a tall cloud |
| vo02 | The clock still ticks. The mangoes still fall. | (no label) | An empty rocking chair rocks, a mango rolls in |
| vo03 | And the title, in the biscuit tin, still says Grandma. | Owner: Grandma | A blue biscuit tin with buttons, keys, old photographs and the title |
| vo04 | Everybody agrees to sell. But nobody can sign for her. | Nobody can sign for her | The family round the dinner table, the unsigned paper in the middle |
| vo05 | First, the family needs a paper that says who may act for her. | A paper that says who may act for her | Mother receives a sealed paper over a counter |
| vo06 | Then the land office writes that person's name on the title. | A new name on the title | In the register Grandma is struck out and Mother is written in |
| vo07 | Only after that, can the house be sold. Or kept. | Sell it. Or keep it. | Mother and daughter push the shutters open |
| vo08 | Buying an inherited house? Ask whose name is on the title, today. | Whose name, today? | A young couple reads the title on the steps |
| vo09 | And if your grandma is still around? Call her tonight. Not about the house. | Call her tonight | Grandma laughs into the phone, fireflies |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- With a will: probate. Without: letters of administration.
- Some sales need more steps. Ask a lawyer first.

Voice: local Kokoro, the house voice, a little slower than usual.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.1` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Nobody can deal with the land for a person who has died until they are registered on the title as representative | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 346, subsection (5), **read** |
| To be registered they need a grant of probate or letters of administration | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 346, **read** |
| Small estates can go through the land office instead | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 348, which refers to the Small Estates (Distribution) Act 1955, **read**; that other Act itself was not |
| Probate is with a will, letters of administration without one; how a family sells an inherited house | [IQI guide](https://iqiglobal.com/blog/sell-inherited-property-in-malaysia-2026/), [MGomez Law](https://www.mgomezlaw.com/post/how-to-sell-the-estate-of-a-deceased-in-malaysia), search results, **not opened** |

**Not claimed:** how long it takes or what it costs. Some sales by an administrator also need the court's permission, which is why the small print says to ask a lawyer first.

**Not covered:** who inherits what. For Muslim families faraid also applies, and joint owners have their own rules.

**Close to another video:** `pay-with-love` is about giving a house to family while alive. This one is about after.
