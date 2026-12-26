# Don't knock down this wall

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 21 March 2027, the owner has not approved one.

**Style:** paper cut, Vox style, as the owner asked on 25 Dec 2026 ("do another 5 contents in paper cut vox style"). **Topic:** Malaysian real estate only, as the owner asked the same day ("make sure they within the scope"). World, characters and copy are our own. Logo top right for the whole video.

35.8 s (18 bars of music), loops into its first frame.

**The cast: two walls with faces,** the buyer with a very big hammer, and everybody who lives upstairs.

- **Hook (0-2 s):** "Don't knock down this wall. It's holding up your neighbours." On screen from frame 0: DON'T KNOCK DOWN THIS WALL.
- **Open loop:** which wall is it?
- **Second loop:** how do you tell, if they look the same?
- **Close:** you can't tell by looking: the building's plans can, and the management has to say yes
- **What the buyer takes away:** buying to renovate: ask which walls can go before you sign, and get a yes in writing before you hack
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Don't knock down this wall. It's holding up your neighbours. | DON'T KNOCK DOWN THIS WALL. IT'S HOLDING UP YOUR NEIGHBOURS | TOK! The whole family upstairs jumps |
| vo02 | You just bought a condo. And you want one big, open living room. | NEW CONDO! ONE BIG ROOM? | A dream cloud with a sofa, a dog and a window |
| vo03 | Two walls are in the way. They look exactly the same. | TWO WALLS. SAME-SAME? | A magnifying glass, WALL 1 and WALL 2 |
| vo04 | This one is only a divider. Take it out, and nothing above it moves. | JUST A DIVIDER. NOTHING MOVES | Wall 1 peels to bricks and walks off |
| vo05 | This one goes all the way down to the ground. Every floor is sitting on it. | THIS ONE GOES TO THE GROUND. EVERY FLOOR SITS ON IT | The building opens like a doll's house: one wall, six floors, six homes |
| vo06 | You can't tell by looking. So don't guess. | CAN'T TELL. DON'T GUESS | Two walls smile, two question marks |
| vo07 | Ask the management for the building's plans. And get a yes, in writing, before you hack. | ASK FOR THE BUILDING PLANS. GET A YES, IN WRITING | At the MANAGEMENT desk: CAN GO, STAYS, then a signed YES |
| vo08 | Buying a place to renovate? Ask which walls can go, before you sign. | BUYING TO RENOVATE? WHICH WALLS CAN GO? ASK BEFORE YOU SIGN | The pen waits over the agreement |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the start: first frame |

Small print, as on screen:

- Even a divider needs written approval from the management first.
- Pipes and wires can hide in any wall, too.
- Strata by-law 27 (2015). Some works need the city council too.

Voice: local Kokoro, the house voice.

## Rebuild

`python3 tools/tts.py <model> <voices>` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Renovating a strata home needs written approval first, and nothing may weaken the structure, shear walls included | Strata Management (Maintenance and Management) Regulations 2015, Third Schedule, by-law 27(1) and (6), read on lom.agc.gov.my on 24 Dec 2026 for `half-this-wall` |
| Some walls only divide rooms, others carry the building; the plans show which | [iProperty on renovation rules in Kuala Lumpur](https://www.iproperty.com.my/guides/what-buyers-should-know-about-kuala-lumpur-strata-renovation-rules-pjx-102155), [SAYS on condo renovation](https://says.com/my/lifestyle/home-and-living/condo-renovation-malaysia), [AskLegal on management approval](https://asklegal.my/p/renovate-condo-malaysia-allowed-management), search results, **not opened** |

**Not claimed:** that the management alone decides. The small print says some works need the city council too. An engineer should confirm any wall before it is hacked.

**Simplified:** many homes stand on columns, or on every wall. The film shows one of each kind so the difference can be seen. An engineer has not read this script.

**Close to other videos:** `half-this-wall` (3 February) has one line about asking before you knock down a wall you share with a neighbour.
