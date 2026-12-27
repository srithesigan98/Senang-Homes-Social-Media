# Your stove is not allowed to be home alone

**Status: built 27 Dec 2026, on the calendar for 26 April 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music at 120 beats a minute, loops into its first frame.

**One character: a small gas cooker that behaves like a toddler.** Its oven is its mouth, its burners are its hair, its hands are oven mitts. Watched, it wears a halo. Left alone, it throws a party. Under every scene, fifteen mugs, jars, pots, shakers and egg cups watch, dance, panic and fall asleep.

- **Hook (0-3.1 s):** the hornbill says "Back in 5!" and shuts the door. Flames up, pot in the air, toast everywhere, a new wall colour on every beat. The door opens again: one angel, one wrecked kitchen.
- **The turn (3.6-7.0 s):** think of it as a toddler. With fire. A bonnet, a dummy, a hiccup, and one very black hornbill.
- **The rule (7.4-11.1 s):** the words of by-law 18(3), pinned to a fridge that reads along.
- **The part people remember (11.5-17.4 s):** the day-care outing. A goose with a flag leads an iron that burps steam, a candle that sneezes itself short, an air fryer that spits chips, and a hair straightener that is a baby crocodile.
- **The other half of the by-law (17.8-26.2 s):** the building's fire equipment is a team in capes. It is not a doorstop, not a car wash and does not need a shower cap.
- **What the viewer takes away:** stay with anything that can overheat; leave the red equipment alone; look for it when you view a condo.
- **Loop:** the hornbill puts the lid on, takes the bag and says "Back in 5!". First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your stove is not allowed to be home alone. | YOUR STOVE CAN'T BE HOME ALONE | The door shuts, the party starts. The door opens, the halo is back |
| vo02 | Think of it as a toddler. With fire. | IT'S A TODDLER WITH FIRE | Bonnet, dummy, toy blocks, a rattle. HIC! |
| vo03 | It's a by-law. If it can overheat, somebody has to stay with it. | IT'S A BY-LAW. IF IT CAN OVERHEAT, SOMEBODY HAS TO STAY | The note on the fridge. The stove goes red, the goose arrives and puts a wing round it, the flames go blue |
| vo04 | Who else needs a babysitter? The iron. The candle. The air fryer. Even your hair straightener. | WHO ELSE NEEDS A BABYSITTER? THE IRON. THE CANDLE. THE AIR FRYER. EVEN YOUR HAIR STRAIGHTENER | A nursery outing on one rope, until the hair straightener bites through it |
| vo05 | But the red team? Leave them alone. The extinguisher is not a doorstop. The hose is not for your car. And the smoke alarm does not need a hat. | THE RED TEAM? LEAVE THEM ALONE. THE EXTINGUISHER IS NOT A DOORSTOP. THE HOSE IS NOT FOR YOUR CAR. THE SMOKE ALARM NEEDS NO HAT | Three landings in capes and sunglasses. A squashed extinguisher jumps free and the door slams. The hose turns round on the kingfisher. The shower cap ends up on the goose |
| vo06 | Viewing a condo? Meet the red team first. One missing? Ask why. | VIEWING A CONDO? MEET THE RED TEAM FIRST. ONE MISSING? ASK WHY | Three ticks, a team photo, then one empty place. The agent sweats. The missing one is behind a door, being a doorstop |
| vo07 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Somebody cooks beside a calm stove, then goes out for "5 minutes". First frame |

Small print, as on screen:

- vo01 and vo02: "Strata by-laws 2015, by-law 18(3). Strata homes in Peninsular Malaysia."
- vo03, on the fridge: BY-LAW 18(3): DON'T "leave unattended any stove, fire or heating appliance" that may cause a fire by "overheating". Below: "It covers anything that 'may cause a fire to the building' by overheating."
- vo04: "Our own examples of a 'fire or heating appliance' that can overheat."
- vo05: "By-law 18: don't 'remove or tamper with' fire equipment. It is there for a real fire."
- vo06: "Our own tip, not a rule. Not every corridor has all three, so ask."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. `tools/align.py` now reads the lines from `tools/lines.tsv`, so there is no second copy of the script to change.

The sounds were made for the earlier reels in this series, except three, made with ffmpeg (`-c:a libvorbis -q:a 5`):

- `flame.ogg`: `-f lavfi -i "anoisesrc=color=brown:r=48000:d=0.7:seed=21:a=1" -af "lowpass=f=1400,tremolo=f=19:d=0.5,afade=t=in:d=0.05,afade=t=out:st=0.25:d=0.45,volume=9dB,alimiter=limit=0.9"`
- `steam.ogg`: `-f lavfi -i "anoisesrc=color=white:r=48000:d=0.6:seed=22:a=0.7" -af "highpass=f=2200,lowpass=f=9000,afade=t=in:d=0.02,afade=t=out:st=0.1:d=0.5"`
- `rattle.ogg`: `-f lavfi -i "anoisesrc=color=white:r=48000:d=0.75:seed=23:a=0.8" -af "highpass=f=3000,lowpass=f=7500,tremolo=f=11:d=0.95,afade=t=in:d=0.03,afade=t=out:st=0.6:d=0.15"`

## Where each claim comes from

The law was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws), and the Strata Management Act 2013 (Act 757). The site listed no amendment to the by-laws on 27 Dec 2026.

**The numbers in by-law 18.** The Malay text numbers its three paragraphs (1), (2), (3). The English text prints them as (4), (5), (3), a printing slip. The stove rule is (3) in both, so it is cited as 18(3). The two about fire equipment are cited as "by-law 18" only.

By-law 18, "Fire fighting installation or equipment", in the official English:

- "A proprietor shall not remove or tamper with any fire fighting installation and equipment installed in the building or the common property."
- "A proprietor shall not do anything in his parcel or on the common property that is likely to— (a) affect the operation of any safety installation, equipment or devices, or reduce the level of fire safety in the building or the common property; or (b) create a hazard or danger to any other proprietor in the building or any person lawfully using the common property."
- (3) "A proprietor shall not leave unattended any stove, fire or heating appliance that may cause a fire to the building due to overheating of the stove or heating appliance."

| Claim | Source |
|---|---|
| Your stove is not allowed to be home alone | By-law 18(3). It speaks of a stove "that may cause a fire … due to overheating", so a stove that is switched off is fine. Line 3 says "if it can overheat" |
| It is a toddler with fire | A figure of speech |
| If it can overheat, somebody has to stay with it | By-law 18(3): "shall not leave unattended" |
| The iron, the candle, the air fryer, the hair straightener | Our own examples of a "fire or heating appliance". The by-law names only the stove, and the small print says these are ours |
| Leave the red team alone | By-law 18: not "remove or tamper with any fire fighting installation and equipment". It is about misuse. In a real fire the equipment is there to be used, and the small print says so |
| The extinguisher is not a doorstop, the hose is not for your car | Our reading: taking an extinguisher from its place is to "remove" it, and washing a car with the hose reel is likely to "affect the operation of any safety installation" |
| The smoke alarm does not need a hat | By-law 18: nothing "likely to … affect the operation of any safety installation, equipment or devices". That a cover on an alarm does that is our reading |
| Viewing a condo? Meet the red team first | Our own advice, and the small print says so. We did not look up which equipment each type of building must have, so the small print says "not every corridor has all three, so ask" |
| Tenants too (Instagram text) | By-laws, paragraph 1(1): they bind owners, purchasers, tenants and occupiers |
| A building can set a fine (Instagram text only) | By-law 7(1): "by a resolution at a general meeting impose a fine … against any person who is in breach of any of these by-laws" |
| Every stage of a building's life | Paragraph 2(1)(a) puts the developer and the joint management body in the management corporation's place |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
