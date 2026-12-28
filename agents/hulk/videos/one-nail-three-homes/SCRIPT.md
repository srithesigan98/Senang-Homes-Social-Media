# One nail can flood three homes

**Status: built 28 Dec 2026, waiting for a date.** Not on the calendar, not on `main`.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music at 120 beats a minute, loops into its first frame.

**One picture inside the other.** The hero is a nail with a captain's hat who wants to go to work. Every scene hangs as a picture on the wall of the scene before it. The camera flies into that picture six times, and the last picture is the first scene again. The building's plans are the treasure map, the only one where the X means: don't.

- **Hook (0-3.4 s):** the owner, a hornbill, hits the nail. The wall answers with water: first his home, then the goose below (the bed is a boat now), then the kingfisher below that. The goldfish is happy.
- **Behind the paint (4.1-10.9 s):** the paint comes off like a blind. Pipes and wires hold their breath: "SHH!" The captain runs at them, a 30 cm ruler with angry eyebrows jumps in between. In the safe spot he holds a picture.
- **Step one (11.8-20.1 s):** the living room is a beach. The contractor knocks: "HELLO?" "NOBODY HERE!" The metal detector finds the copper pipe, BEEP! The plastic pipe wears sunglasses and whistles: "NOT METAL!"
- **Step two (20.9-25.1 s):** the management office is a ship's cabin. The treasure chest opens, the plan of the building climbs out, red crosses land on every pipe.
- **The bill (25.9-29.2 s):** the owner drills into a pipe. The captain brings a plaster. The pipe sticks out its tongue, and the tongue is the bill. It is two floors long. "YOURS". The neighbour: "NOT MINE!"
- **What the viewer takes away (30.0-32.9 s):** new home, ask for the map first, then the first nail. It lands in the only green spot.
- **CTA (owner's words):** "Follow senanghomes for more information like this."
- **Loop:** the picture he just hung shows the three homes, one second before the hammer.

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | One nail can flood three homes. | ONE NAIL CAN FLOOD THREE HOMES | The hammer, the water, three floors |
| vo02 | Behind your paint, pipes and wires are hiding. | BEHIND YOUR PAINT: PIPES AND WIRES | The paint rolls off, "SHH!" |
| vo03 | So by law, every nail must stay thirty centimetres away. | KEEP EVERY NAIL 30 CM AWAY | The red zone, the ruler, the safe spot |
| vo04 | But how do you find a pipe you can't see? | HOW DO YOU FIND A HIDDEN PIPE? | "HELLO?" "NOBODY HERE!" |
| vo05 | Step one. A metal detector. Your contractor has to use it. | STEP 1: METAL DETECTOR | BEEP! |
| vo06 | But plastic pipes don't beep. | PLASTIC PIPES DON'T BEEP | The pipe with sunglasses |
| vo07 | Step two. The treasure map. Your building's plans, at the management office. | STEP 2: THE TREASURE MAP. YOUR BUILDING'S PLANS, MANAGEMENT OFFICE | The chest, the plan, the crosses |
| vo08 | Hit a pipe while renovating? The repair bill is yours. | HIT A PIPE? THE BILL IS YOURS | The long bill, "YOURS", "NOT MINE!" |
| vo09 | Moving in? Ask for the map, before the first nail. | MOVING IN? ASK FOR THE MAP | The plan, the nail in the right place |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Everybody dances, the camera flies into the first frame |

Small print, as on screen:

- vo01: "An example. Strata homes, Peninsular Malaysia."
- vo02: "'Concealed or embedded pipes and electrical conduits'. Strata by-law 29(1), P.U.(A) 107/2015."
- vo03: "No hacking, drilling, nails or screws 'within 300 mm' of pipes and conduits. By-law 29(1)."
- vo04, vo05: "The owner must make sure that all contractors use a metal detector first. By-law 29(1)."
- vo06: "A metal detector finds metal only."
- vo07: "'As-built building plans and drawings', which contractors must check too. By-law 29(1)."
- vo08: "Damage by renovation or repair works: the owner 'shall bear all cost'. Strata by-law 27(8)."
- vo09: "Our own tip, not a rule."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`: `PIC` says where the next scene hangs, `DIVE` when the camera flies in. All sounds were made for earlier reels in this series and other videos of the channel.

## Where each claim comes from

The law was read in the official English and Malay text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, by-laws in the Third Schedule. The site listed no amendment to it on 27 Dec 2026.

By-law 29(1), in the official English: "Hacking, drilling and punching of nails or screws into walls are strictly prohibited within 300 mm of any concealed or embedded pipes and electrical conduits. A proprietor shall ensure that all contractors are required to use a metal detector before any hacking or drilling of such walls, or punching of nails or screws into walls. The proprietor shall ensure that the contractors are also required to check the as-built building plans and drawings kept at the office of the management corporation."

| Claim | Source |
|---|---|
| One nail can flood three homes | **Our example,** and the small print says so. Water from a pipe runs down through the floors below; three is not a statistic |
| Every nail must stay 30 cm away | By-law 29(1): "within 300 mm of any concealed or embedded pipes and electrical conduits". The ruler and the red zone are drawn to one scale |
| Your contractor has to use a metal detector | By-law 29(1). The duty to make sure of it is the owner's |
| Plastic pipes don't beep | A metal detector "detects the nearby presence of metal" ([Wikipedia](https://en.wikipedia.org/wiki/Metal_detector)). Some modern wall scanners also find other things; they are not what the by-law names |
| The plans are at the management office | By-law 29(1): "the as-built building plans and drawings kept at the office of the management corporation" |
| Hit a pipe while renovating? The repair bill is yours | By-law 27(8): damage to "concealed wirings, cables, pipes and ducts" caused by "the renovation or repair works shall be rectified and made good immediately" and "the proprietor shall bear all cost relating thereto" |
| Ask for the map before the first nail | Our own tip. The by-law gives this duty to contractors, through the owner |
| Renovation needs a written yes first (Instagram text) | By-law 27(1) |
| Tenants too (Instagram text) | By-law 2(3): "proprietor" includes the family, a tenant, an occupier and an invitee |
| Peninsular Malaysia | Strata Management Act 2013 (Act 757), section 1(2): "applies only to Peninsular Malaysia and" Labuan |
