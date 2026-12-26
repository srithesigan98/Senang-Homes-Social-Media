# Two parking bays, one way out

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 17 March 2027, the owner has not approved one.

**Style:** paper cut, Vox style, as the owner asked on 25 Dec 2026 ("do another 5 contents in paper cut vox style"). **Topic:** Malaysian real estate only, as the owner asked the same day ("make sure they within the scope"). World, characters and copy are our own. Logo top right for the whole video.

37.7 s (19 bars of music), loops into its first frame.

**The cast: a red car that wants to leave and a blue car that is asleep,** the owner who is late, a neighbour, a tenant, and an agent.

- **Hook (0-2 s):** "This condo has two parking bays. But only one car can leave." On screen from frame 0: TWO BAYS. ONE WAY OUT.
- **Open loop:** why can only one car leave?
- **Second loop:** can tandem bays still work?
- **Close:** one bay is behind the other. It works for one family, less so with a tenant
- **What the buyer takes away:** ask if the bays are side by side or tandem, ask if they are on the title, then go down and look
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This condo has two parking bays. But only one car can leave. | TWO BAYS. ONE WAY OUT | A red car honks at a sleeping blue one under a KELUAR sign |
| vo02 | It's eight in the morning. She's late. And his car is in the way. | 8 AM. SHE'S LATE. HIS CAR IS IN THE WAY | An alarm clock, a briefcase, and the other driver asleep on a sofa |
| vo03 | The advert said, two parking bays. It didn't say, one behind the other. | THE ADVERT: 2 PARKING BAYS! IT DIDN'T SAY HOW | A strip of paper is added to the advert: one behind the other |
| vo04 | That's called tandem. To get the back car out, the front car must move first. | THAT'S TANDEM. FRONT CAR OUT, THEN THE BACK CAR | The car park from above: car 1 leaves, then car 2 |
| vo05 | Side by side? Both cars leave any time. | SIDE BY SIDE? BOTH CAN LEAVE | Both cars drive off together |
| vo06 | Tandem can still work. Same family, same keys. But try sharing it with a tenant. | SAME FAMILY? FINE. WITH A TENANT? GOOD LUCK | One key board for the family; then call number 12 to a sleeping tenant |
| vo07 | So before you sign, ask. Side by side, or tandem? And is it on the title? | BEFORE YOU SIGN: WHICH KIND? ON THE TITLE? | Two drawings to tick, and a strata title with question marks by bays 23 and 24 |
| vo08 | Then take the lift down, and look at the bays yourself. | TAKE THE LIFT DOWN. LOOK AT THE BAYS | The lift opens at B2, and both cars look caught |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the start: first frame |

Small print, as on screen:

- Renting out one bay of a tandem pair? Check your building's rules first.
- On the strata title = yours. If not, ask who owns the bay.

Voice: local Kokoro, the house voice.

## Rebuild

`python3 tools/tts.py <model> <voices>` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Tandem means one car behind the other, so the front car has to move first; side by side is easier; ask which kind you are buying | [PropertyGuru on parking in Kuala Lumpur](https://www.propertyguru.com.my/property-guides/what-buyers-should-know-about-kuala-lumpur-parking-requirements-in-2026-pjx-80016) and [TimeTec on car park types](https://www.timeteccloud.com/blog/?p=5177), search results, **not opened** |
| Check that the bay is on the strata title (as an accessory parcel) | [StarProperty on accessory parcels](https://www.starproperty.my/news/the-accessory-parcel-oversight/135012), search results, **not opened** |

**Not claimed:** that tandem bays are bad or not allowed, or that a bay missing from the title is worthless; the small print says to ask who owns it.

**Close to other videos:** `one-flat-414-bays` (28 February) ends on the same advice, look for the bay on the title. This one is about how the bays are laid out. Keep two weeks between them.
