# 18 floors. So who built number 19?

**Status: built 31 Dec 2026.** Posts on 28 June 2027. The owner approved the script on the adminaccess page on 30 Dec 2026, so it is `ready` on the calendar.

**Type:** property fact, renovating and viewing a condo. **Style:** the flat, colourful science-cartoon look, hornbill in the lead, goose as the night guard, kingfisher as the buyer. World, characters and music are our own. Logo top right for the whole video.

41.8 s, 21 bars of music at about 121 beats a minute, loops into its first frame.

- **Hook (0-3.7 s):** a goose with a torch counts the rows of lights in a sleeping condo. "This condo has eighteen floors. So who built number nineteen?" One row too many lights up.
- **Open loop:** where is floor 19? **Close (34.3-37.3 s):** inside the hornbill's own home, on a platform nobody said yes to.
- **Second turn (30.9-34.1 s):** the goose knocks. The two approvals are drawn in crayon.
- **Clue for a second look:** the row that spoils the count in the first scene is not the hornbill's. It is the little lamp that goes on at the very end, on another floor.
- **Loop:** the beam slides back down to the first row. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This condo has eighteen floors. So who built number nineteen? | 18 FLOORS. WHO BUILT NUMBER 19? | Night. A tower with a sleepy face. The goose's torch climbs row by row, 1 to 18, then one more lights up: 19? The tower shrugs, the parked cars wake up |
| vo02 | The lift says eighteen. The lights say nineteen. | LIFT: 18 / LIGHTS: 19 | The goose between a lift and a window. The cap comes off. The lift buttons only go to 18 |
| vo03 | A few weeks ago, our hornbill looked up. High ceiling. Lots of air. An idea. | HIGH CEILING. BIG IDEA | The hornbill on a sofa in a very tall room. The camera travels up past a giraffe portrait, clouds and a paper plane to a bulb that goes on |
| vo04 | A platform for the bed. Some stairs. A little lamp. | A PLATFORM. STAIRS. A LAMP | Saw, hammer, tea. Six planks, a bed, six stairs, a railing, a tiny plant, a lamp |
| vo05 | Cosy. But the law calls that another floor level. | THE LAW: "ANOTHER FLOOR LEVEL" | A long paper rolls down the new stairs to the hornbill's feet and stands up: BY-LAW 28. LEVEL 1, LEVEL 2 |
| vo06 | And it needs two written yeses. One from the authority. One from the management. | TWO WRITTEN YESES | Two frames with nothing in them but a dotted tick. A spider moves in, a cricket chirps |
| vo07 | Every floor can only carry so much, too. | A FLOOR HAS A LIMIT | The floor as a weightlifter, redder with every box of books |
| vo08 | So, viewing a home with an extra level? Ask to see both. | VIEWING ONE? ASK TO SEE BOTH | A kingfisher with a shopping bag looks up and asks for paper 1 and paper 2. The hornbill sweats |
| vo09 | Did our hornbill have them? Knock, knock. | KNOCK, KNOCK | The sleepy door jumps. The goose. The hornbill proudly holds up two crayon ticks |
| vo10 | And that's floor nineteen. The one nobody said yes to. | FLOOR 19. NOBODY SAID YES | The camera flies out of the window. The home, cut open: one owner, two levels, two crosses |
| vo11 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | His upper lights go out. The goose walks back and counts to 18, happy. Then a little lamp goes on, on another floor |

Small print, as on screen:

- vo01, vo02: "A made-up condo. The rule is real: strata by-law 28, Peninsular Malaysia."
- vo05: "By-law 28(1)(a), P.U.(A) 107/2015: 'e.g. to split the level ... by adding platforms'."
- vo06: "Before you build: the appropriate authority and the management corporation."
- vo07: "By-law 28(2)(b): renovation works may not go over the maximum permissible floor loading."
- vo08: "Our own tip. General info, not legal advice."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` sets how Senang is said.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.2` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule, read at [lom.agc.gov.my](https://lom.agc.gov.my) in English and in Malay.

| claim | source |
|---|---|
| An added platform counts as another floor level | By-law 28(1)(a): a proprietor shall not "construct another floor level to his parcel (e.g. to split the level of any portion of the existing floor in the parcel by adding platforms)" |
| It needs two written approvals | By-law 28(1): "Unless prior approval in writing has been obtained from the appropriate authority and the management corporation" |
| Every floor can only carry so much | By-law 28(2)(b): in renovation works a proprietor shall not "exceed the maximum permissible floor loading" |
| Ask to see both | Our own tip, not a rule |
| 18 floors, 19 rows of lights | Our own example, not a real building |

**Left open on purpose, as the owner was told in the draft:** where a loft bed you can carry out ends and a platform begins (the film shows a real platform with stairs, not a bed frame); which office "the authority" is; who is responsible when an earlier owner built the level. Homes the developer built with two levels are a different case; the Instagram caption says so, the film does not. No lawyer has read it.
