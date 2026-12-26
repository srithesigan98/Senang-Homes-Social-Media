# Something took a bite out of this shop

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 15 March 2027, the owner has not approved one.

**Style:** paper cut, Vox style, as the owner asked on 25 Dec 2026 ("do another 5 contents in paper cut vox style"). **Topic:** Malaysian real estate only, as the owner asked the same day ("make sure they within the scope"). World, characters and copy are our own. Logo top right for the whole video.

34.7 s (17 bars of music), loops into its first frame.

**The cast: a row of shophouses with faces** and a hole in each ground floor, a buyer in red dungarees, an agent, and everybody's feet.

- **Hook (0-2 s):** "Something took a bite out of this shop." On screen from frame 0: SOMETHING BIT THIS SHOP
- **Open loop:** what made the hole?
- **Second loop:** if it is inside your lot, can you use it?
- **Close:** it is the kaki lima. It can be on your lot, but people must get through
- **What the buyer takes away:** measure a shop twice, to the pillars and to the door, and ask the council before putting tables out
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Something took a bite out of this shop. And the next one. And the next. | SOMETHING BIT THIS SHOP, AND THE NEXT ONE, AND THE NEXT | Three shophouses with a bite out of the ground floor, and the teeth that did it |
| vo02 | Buying a shoplot in Malaysia? You may be buying this hole, too. | BUYING A SHOPLOT? YOU MAY BUY THIS HOLE, TOO | FOR SALE goes up, the buyer steps into the hole |
| vo03 | It's the kaki lima. The covered path, in front of the shops. | KAKI LIMA, THE COVERED PATH | Rain outside, people walking dry behind the pillars |
| vo04 | It's often inside your lot. But you can't wall it up. | OFTEN, YOUR LOT. BUT NO WALL HERE | A dotted line shows the lot reaching the pillars; a brick wall goes up and is crossed out |
| vo05 | No boxes. No racks. No stock. By law, people must get through. | NO BOXES, NO RACKS, NO STOCK, BY LAW: LET PEOPLE THROUGH | Three red crosses, then the crowd walks on |
| vo06 | Want tables outside? Ask the council for a permit first. | TABLES OUTSIDE? ASK THE COUNCIL | A table under a parasol, a clipboard, a stamp: LULUS |
| vo07 | So measure a shop twice. Once to the pillars. Once to the door. | MEASURE IT TWICE: 1. TO THE PILLARS, 2. TO THE DOOR | Two tape measures, two lengths |
| vo08 | The bit in between? That belongs to everybody's feet. | THE BIT IN BETWEEN? FOR EVERYBODY'S FEET | A wall of walking legs |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the start: first frame |

Small print, as on screen:

- Shoplot = a shop in a row. Not every row has a covered path.
- Often, not always. Check the title and the lot plan before you buy.
- Street, Drainage and Building Act 1974, section 46.
- Lulus = approved. Rules differ by council.

Voice: local Kokoro, the house voice.

## Rebuild

`python3 tools/tts.py <model> <voices>` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Boxes, goods and other obstructions left in a verandah-way or footway are an offence, and the council may remove them | [Street, Drainage and Building Act 1974, Kuala Lumpur City Hall copy](https://www.dbkl.gov.my/files/senarai-perundangan/akta/act-133-ajpb-1974-(bi)-merged.pdf), section 46(1) and (3), with "arcade", "footway" and "public place" in section 3, **read** |
| The council can require a covered footway along the part of a building lot that meets a street | [Street, Drainage and Building Act 1974, Kuala Lumpur City Hall copy](https://www.dbkl.gov.my/files/senarai-perundangan/akta/act-133-ajpb-1974-(bi)-merged.pdf), section 70(4)(k), **read** |
| The kaki lima is often inside the lot on the title, so the usable floor is shorter than the lot | [Commercial Hub on usable shop size](https://commercialhub.my/blog/shop-size-usable-area-20x70-to-40x80), search results, **not opened** |
| Tables outside need a council permit | [Clickbina on five-foot ways and outdoor dining](https://clickbina.com/guides/shoplot-five-foot-way-canopy-outdoor-dining-malaysia/) and [Conzlab on the Johor Bahru permit](https://www.conzlab.com/blog/useful-1/what-is-mbjb-kaki-lima-permit-391), search results, **not opened** |

**Not claimed:** that every shop has a kaki lima or that it is always inside the lot; the small print says to check the title and the lot plan. No fine is named.

**Simplified:** "you can't wall it up" stands for the whole of section 46 and the council's conditions. A lawyer has not read this script.
