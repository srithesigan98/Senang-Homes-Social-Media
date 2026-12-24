# You own half of this wall

**Status: built 24 Dec 2026, not scheduled.** Waiting for the owner's date.

**Style:** the flat, colourful science-cartoon look of `who-builds-best`, `the-other-14` and `weakest-shower`, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music, loops into its first frame.

**One object: a golden line.** It cuts the wall in two, runs round the whole flat, and stays behind when the building falls away.

- **Hook (0-2 s):** "You own half of this wall." On screen from frame 0, while the line starts to cut.
- **Open loop:** so where does my home really end?
- **Close:** your box, everybody's building.
- **What the buyer takes away:** ask the management in writing before you change windows, colours or walls, and keep nails 30 cm away from hidden pipes and wires.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You own half of this wall. Your neighbour owns the other half. | YOU OWN HALF OF THIS WALL. THE OTHER HALF? YOUR NEIGHBOUR'S | Two flats cut open. A golden line cuts the wall between a hornbill and a goose. The goose knocks three times and the halves part |
| vo02 | By law, your condo ends in the middle. The middle of the walls, the floor, and the ceiling. | YOUR CONDO ENDS IN THE MIDDLE. THE MIDDLE OF THE WALLS, THE FLOOR, THE CEILING | The halves close. The line goes round the flat, one side for each word |
| vo03 | So what did you really buy? A box of air. | WHAT DID YOU BUY? A BOX OF AIR | The building falls away. The line, a lamp, a sofa and a flapping bird stay in the sky |
| vo04 | Everything outside the boxes is shared. The lifts, the pool, the roof. | OUTSIDE THE BOXES? IT'S ALL SHARED | The box drops back into its place. All that is not a box turns mint green: lifts, pool, roof |
| vo05 | Even the outside half of your wall. New windows? New colour? Ask first, in writing. | THE OUTSIDE HALF? SHARED TOO. NEW WINDOWS? NEW COLOUR? ASK FIRST, IN WRITING | The outside wall cut open, a neighbour washes the shared half. Then the front: a porthole, a splash of pink, two staring neighbours, a letter |
| vo06 | Knocking down a wall inside? Ask first, too. It could be holding up the building. | KNOCK IT DOWN? ASK FIRST, TOO. IT MAY HOLD UP THE BUILDING | One swing, one crack, and dust from above. The camera pulls out: the wall runs up through every floor |
| vo07 | Hanging a picture? Stay thirty centimetres away from hidden pipes and wires. | HANGING A PICTURE? STAY 30 CM AWAY | X-ray of the wall: the nail is on a water pipe. The picture moves to a safe place |
| vo08 | Your box. Everybody's building. | YOUR BOX. EVERYBODY'S BUILDING | The whole building waves |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the two flats. The line runs back up. First frame |

Small print, as on screen:

- vo01: "Condos and flats, Peninsular Malaysia, unless your building's plans say otherwise."
- vo02: "Strata Titles Act 1985, section 13(3): “the centre of the floor, wall or ceiling”"
- vo03: "On paper, your home is the space inside those lines. A parking bay or a store can come with it."
- vo04: "The law calls it common property. The building's management looks after it."
- vo05: "Outside wall, cut open." and "Strata by-laws 11, 28 and 29 (2015). Some changes need the city council's approval too."
- vo06: "Strata by-law 27: any renovation needs written approval, and must not weaken what holds the building up."
- vo07: "Strata by-law 29: nails, screws and drilling. Drawn to scale. Not sure where they run? Ask the management for the plans."

**Drawn to scale:** the picture scene, 5 pixels to a centimetre: the red zone starts 30 cm from the pipe.

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the cutting line, knocks, rumble and pen (the splash comes from `weakest-shower`); `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

Read in full on 24 Dec 2026 on the official law site, [lom.agc.gov.my](https://lom.agc.gov.my).

| Claim | Source, word for word |
|---|---|
| Your condo ends in the middle of the wall, floor and ceiling | Strata Titles Act 1985 (Act 318, as at 1 April 2021), section 13(3): "the boundary of any parcel of a building with any other parcel, or with any part of the building which is not included in any of the parcels, shall, except in so far as it may have been otherwise provided in the relevant storey plans, be taken to be the centre of the floor, wall or ceiling" |
| Everything outside the boxes is shared | Act 318, section 4: "common property" is "so much of the lot as is not comprised in any parcel (including any accessory parcel)" |
| New colour or new look outside: ask first, in writing | Strata Management (Maintenance and Management) Regulations 2015, P.U. (A) 107/2015, Third Schedule, by-law 11: no change to "the appearance, colour code and façade to any part on the exterior of his parcel without the prior written approval of the management corporation". By-law 29(2): the façade includes "external windows, balconies, terraces" |
| Moving a window | By-law 28(1)(b): "relocate any external door or window" needs written approval from the authority and the management |
| Knocking down a wall inside: ask first too | By-law 27(1): no renovation works "without first obtaining a prior written approval from the management corporation". By-law 27(6): works must not "affect or weaken any structural member support, including shear walls or structural load-bearing beams or columns" |
| 30 cm from hidden pipes and wires | By-law 29(1): "Hacking, drilling and punching of nails or screws into walls are strictly prohibited within 300 mm of any concealed or embedded pipes and electrical conduits" |

**Not claimed:** that you may do what you like with your half of the wall (you may not: it needs approval too), or that every inside wall holds up the building.
**Softened:** "by law" has one way out, the building's own plans can draw the line somewhere else. It is in the small print from the first second.
**"Box of air":** our words, not the law's. The law's words are on screen just before it.
**Not checked:** court cases about walls between flats, and by-laws a building has added itself.
**Overlap:** `your-ceiling-is-dripping` (28 Jan 2027) is about leaks between floors. This one is about where a home ends.
