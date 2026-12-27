# You can't pick the colour of your own front door

**Status: built 26 Dec 2026, on the calendar for 19 April 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music at 120 beats a minute, loops into its first frame.

**One character: a condo front door that dresses like a schoolchild outside and like a rock star inside.** Grey-blue uniform, tie and neat hair on the corridor side; pink hearts, tiger stripes and a mohawk on the living-room side. Under every scene, fifteen small doors in uniform watch, blink and jump.

- **Hook (0-3.1 s):** a hornbill with a paint roller gives the door four new looks in two seconds. The goose blows a whistle and the uniform slams back on.
- **The turn (3.6-7.1 s):** think of your condo as a school. The door wears the uniform.
- **The part people remember (12.9-18.5 s):** it is not just the door. A ride up the outside of the building: grille, windows, balcony, and a rainbow aircon pipe that has to match the wall.
- **What the viewer takes away:** ask first, in writing; you repair your own door; the inside is yours; and when you buy a home with a fancy door, ask for the approval letter.
- **Loop:** the goose walks off, the hornbill tiptoes back in with the roller and paints again. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You can't pick the colour of your own front door. | YOU CAN'T PICK YOUR DOOR'S COLOUR | Pink, tiger, rainbow, dots. A whistle, and the uniform slams on |
| vo02 | Think of your condo as a school. Your door wears the uniform. | YOUR CONDO IS A SCHOOL. YOUR DOOR WEARS THE UNIFORM | Morning assembly. The sign flips from CONDO to SCHOOL, one door grows a pink mohawk, a comb puts it right |
| vo03 | It's a by-law. New look, or new colour, outside? Ask first. In writing. | IT'S A BY-LAW. NEW LOOK OUTSIDE? NEW COLOUR? ASK FIRST, IN WRITING | The goose at the blackboard with the words of by-law 11. The door puts up its hand with a letter |
| vo04 | And not just the door. The grille. The windows. The balcony. Even your aircon pipes have to match. | AND NOT JUST THE DOOR. THE GRILLE. THE WINDOWS. THE BALCONY. EVEN AIRCON PIPES HAVE TO MATCH | The camera rides up the building. The goose hangs in a window cleaner's cradle and sprays each one back into uniform. A rainbow pipe snakes down all four floors and turns the colour of the wall |
| vo05 | And who fixes it when it breaks? Surprise. You. | AND WHO FIXES IT WHEN IT BREAKS? SURPRISE! YOU | The door falls off its hinge. A surprise party, a hammer out of a gift box, a spotlight |
| vo06 | The good news? Your door has two faces. The inside one is yours. | THE GOOD NEWS? YOUR DOOR HAS TWO FACES. THE INSIDE ONE IS YOURS | The door spins: uniform outside, party inside. All fifteen small doors turn too |
| vo07 | Buying a home with a fancy door? Ask the seller for the approval letter. | BUYING A HOME WITH A FANCY DOOR? ASK THE SELLER FOR THE APPROVAL LETTER | A curtain opens on a golden door with a crown, a monocle and a moustache. The seller sweats, the letter comes out of the door's mouth |
| vo08 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The goose walks off, the painter tiptoes in. First frame |

Small print, as on screen:

- vo01 and vo02: "Strata by-laws 2015, by-law 11: the outside of your home. Strata homes in Peninsular Malaysia."
- vo03: "Ask the building's management. Some changes need the authorities' approval too."
- vo04: "By-law 29(2): fittings, windows, balconies. 29(4): exposed aircon pipes, in the façade's colour."
- vo05: "By-law 8(5): owners 'repair and maintain' their home, 'including doors and windows'."
- vo06: "By-law 11 covers the outside only. Renovation inside still needs approval (by-law 27)."
- vo07: "Our own tip, not a rule. The by-laws bind the next owner too (paragraph 1 of the by-laws)."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

The sounds were made for the earlier reels in this series, except three, made with ffmpeg (`-c:a libvorbis -q:a 5`):

- `whistle.ogg`: `-f lavfi -i "aevalsrc='0.5*(sin(2*PI*2350*t+4*sin(2*PI*34*t))+0.6*sin(2*PI*2780*t+4*sin(2*PI*34*t)))*(0.65+0.35*sin(2*PI*34*t)):s=48000:d=0.62'" -af "afade=t=in:d=0.02,afade=t=out:st=0.42:d=0.2,volume=-3dB"`
- `spray.ogg`: `-f lavfi -i "anoisesrc=color=white:r=48000:d=0.42:seed=15:a=0.7" -af "highpass=f=3200,lowpass=f=11000,afade=t=in:d=0.03,afade=t=out:st=0.22:d=0.2"`
- `roll.ogg`: `-f lavfi -i "anoisesrc=color=pink:r=48000:d=0.4:seed=7:a=0.9" -af "bandpass=f=900:w=900,tremolo=f=28:d=0.6,afade=t=in:d=0.06,afade=t=out:st=0.24:d=0.16,volume=3dB"`

## Where each claim comes from

The law was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws), and the Strata Management Act 2013 (Act 757). The site listed no amendment to the by-laws on 26 Dec 2026.

By-law 11 in full: "A proprietor shall not change the appearance, colour code and façade to any part on the exterior of his parcel without the prior written approval of the management corporation and, where necessary, the approval of the appropriate authority."

| Claim | Source |
|---|---|
| You can't pick the colour of your own front door | By-law 11: no change to the "appearance, colour code and façade" of "any part on the exterior of his parcel". The by-law does not name doors; that the corridor side of a front door is the outside of the home is our reading. You can still ask, and line 3 says so |
| Your condo is a school, your door wears the uniform | A figure of speech |
| New look or new colour outside: ask first, in writing | By-law 11: "without the prior written approval of the management corporation" |
| Some changes need the authorities' approval too (small print) | By-law 11: "and, where necessary, the approval of the appropriate authority" |
| The windows, the balcony | By-law 29(2): the "building facade shall include external windows, balconies, terraces … and all other visible parts of the building" |
| The grille | By-law 29(2): no "fitting or fixture" on the outside "that will affect or change the appearance of the common property or building facade" without prior written approval. That a grille is a fitting is our reading |
| Even your aircon pipes have to match | By-law 29(4), on air-conditioning: "All exposed pipes are to be laid in suitable conduits/ducts and to be painted according to the colour of the exterior building façade" |
| You fix the door when it breaks | By-law 8(5): a proprietor shall "repair and maintain his parcel, including doors and windows and keep it in a state of good repair, reasonable wear and tear, damage by fire, storm, tempest or act of God excepted" |
| The inside face is yours | By-law 11 covers "the exterior" only. By-law 27(1) still asks for prior written approval for "renovation works", and the small print says so |
| Ask the seller for the approval letter | Our own advice, and the small print says so |
| The by-laws bind the next owner too (small print) | By-laws, paragraph 1(1): they bind owners, purchasers, tenants and occupiers |
| A building can set a fine (Instagram text only) | By-law 7(1): "by a resolution at a general meeting impose a fine … against any person who is in breach of any of these by-laws" |
| Every stage of a building's life | Paragraph 2(1)(a) puts the developer and the joint management body in the management corporation's place |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
