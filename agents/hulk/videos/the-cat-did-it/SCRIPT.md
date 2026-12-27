# Your cat pushed the plant. You broke the rule

**Status: built 27 Dec 2026, on the calendar for 10 May 2027, 8:30pm.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music at 120 beats a minute, loops into its first frame.

**One fall, one shot.** A cat pushes a flowerpot off floor 20 and the camera falls with it, past twenty floors, to the ground. A clock on the pot counts the seconds and the speed all the way. The viewer wants to know one thing: where does it land?

**One character: a very bored grey cat.** It lives on every floor, and it is pushing something on every floor.

- **Hook (0-3 s):** the paw, the pot, the hornbill turns round too late. The cat points at the hornbill. "ME?!"
- **The fall (3-8.4 s):** floors rush by. The neighbours give marks: 9, 10, and a 1 from the cat. A kingfisher with a police cap takes a speed-camera photo.
- **The by-law (8.9-14.8 s):** slow motion, so slow that a snail overtakes the pot. A goose reads out the by-law while the cat pushes a mug off the table. Then no plant, no lamp, no garden gnome.
- **No excuses (15.2-18.4 s):** "It was the wind!" The wind is a cloud, and it has been caught. The hornbill ties the pot down.
- **Watering counts too (18.9-23.6 s):** the hornbill waters, the kingfisher one floor down grows a plant on its head. The saucer is a pool party for mosquitoes.
- **What to do (24.1-27.2 s):** pots on the floor. A box for the cat.
- **What the viewer takes away (27.7-30.1 s):** at a viewing, look up at the balconies before you park. The pot lands on the car.
- **Loop:** all the way back up. The cat wakes, climbs on the stool and starts to push. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

Nobody is hit, the cat never leaves the balcony, and the pots have no faces, so the fall is only ever a flowerpot's.

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your cat pushed the plant. But you broke the rule. | THE CAT DID IT. YOU BROKE THE RULE | The push, the pointing paw, "ME?!" |
| vo02 | From floor twenty, it lands in under four seconds. At a hundred kilometres an hour. | FROM FLOOR 20, UNDER 4 SECONDS. LANDING SPEED OVER 100 KM/H | Neighbours with score cards, a speed camera, "TOO FAST!" |
| vo03 | So there's a by-law. Nothing on the edge of your home may fall. No plant. No lamp. No garden gnome. | SO THERE'S A BY-LAW. NOTHING ON THE EDGE MAY FALL. NO PLANT. NO LAMP. NO GARDEN GNOME | The board, the mug, three things held back |
| vo04 | Blame the wind? Nice try. It's your job to make sure. | BLAME THE WIND? NICE TRY. IT'S YOUR JOB TO MAKE SURE | A whistling cat, a caught cloud, a rope |
| vo05 | Watering counts too. Don't drip on the neighbours. And don't run a pool for mosquitoes. | WATERING COUNTS TOO. DON'T DRIP ON THE NEIGHBOURS. DON'T RUN A POOL FOR MOSQUITOES | Watering can, wet kingfisher, pool party |
| vo06 | So put the pots on the floor. And give the cat a box. | PUT THE POTS ON THE FLOOR. GIVE THE CAT A BOX | Three pots hop down, a box drops in |
| vo07 | Viewing a condo? Look up, before you park. | VIEWING A CONDO? LOOK UP BEFORE YOU PARK | The goose polishes its car. Crunch |
| vo08 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back on floor 20. First frame |

Small print, as on screen:

- vo01: "Strata by-laws 2015, by-law 21(5). Strata homes in Peninsular Malaysia."
- vo02: "Our own sum: a 3 kg pot, 20 floors of 3 m. It lands after 3.7 seconds at about 110 km/h."
- vo03: "'Any other solid objects placed, hung or displayed' on the edge of your home. By-law 21(5)."
- vo04: "The owner 'shall ensure' it, says by-law 21(5). The cat and the wind are our own examples."
- vo05: "By-law 21(4): no dripping water or soil, and empty the containers often, so mosquitoes can't breed."
- vo06 and vo07: "Our own tips, not a rule."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

The sounds were made for the earlier reels in this series, except six, made with ffmpeg (`-c:a libvorbis -q:a 5`):

- `gust.ogg`: `-f lavfi -i "anoisesrc=color=pink:r=48000:d=1.8:seed=41:a=0.9" -af "highpass=f=200,lowpass=f=1800,afade=t=in:d=0.5:curve=exp,afade=t=out:st=0.9:d=0.9,volume=5dB,alimiter=limit=0.9"`
- `slowmo.ogg`: `-f lavfi -i "aevalsrc='0.5*sin(2*PI*(520*t-190*t*t))*exp(-t*1.4)+0.25*sin(2*PI*(260*t-95*t*t))*exp(-t*1.2)':s=48000:d=1.2" -af "afade=t=in:d=0.02,afade=t=out:st=0.7:d=0.5"`
- `buzz.ogg`: `-f lavfi -i "aevalsrc='0.3*sin(2*PI*620*t+9*sin(2*PI*7*t))+0.18*sin(2*PI*1240*t+18*sin(2*PI*7*t))':s=48000:d=1.6" -af "afade=t=in:d=0.2,afade=t=out:st=1.0:d=0.6,highpass=f=400"`
- `purr.ogg`: `-f lavfi -i "anoisesrc=color=brown:r=48000:d=1.5:seed=43:a=1" -af "lowpass=f=420,tremolo=f=24:d=0.9,afade=t=in:d=0.1,afade=t=out:st=1.0:d=0.5,volume=10dB,alimiter=limit=0.9"`
- `alarm.ogg`: `-f lavfi -i "aevalsrc='0.35*sin(2*PI*(if(lt(mod(t,0.62),0.31),880,660))*t)':s=48000:d=1.5" -af "lowpass=f=2600,afade=t=in:d=0.02,afade=t=out:st=1.0:d=0.5"`
- `scrape.ogg`: `-f lavfi -i "anoisesrc=color=brown:r=48000:d=1.5:seed=44:a=1" -af "highpass=f=300,lowpass=f=1500,tremolo=f=13:d=0.6,afade=t=in:d=0.4,afade=t=out:st=1.2:d=0.3,volume=9dB,alimiter=limit=0.9"`

## Where each claim comes from

The law was read in the official English and Malay text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, by-laws in the Third Schedule, and the Strata Management Act 2013 (Act 757). The site listed no amendment to P.U.(A) 107/2015 on 27 Dec 2026.

By-law 21, in the official English:

- (4) "Any potted plant or flowers situated in a parcel shall be placed in suitable containers to prevent the dripping of water or soil onto other neighbouring parcels or the common property and these containers shall be frequently emptied of water or treated to prevent the breeding of mosquitoes."
- (5) "A proprietor shall ensure that any potted plant or flowers or any other solid objects placed, hung or displayed on the perimeter of his parcel shall not fall from the parcel or cause any harm or damage to a proprietor of any other parcel or the common property."

| Claim | Source |
|---|---|
| Your cat pushed the plant. But you broke the rule | Our reading of by-law 21(5): the proprietor "shall ensure" that it "shall not fall". The by-law names no excuse for cats. The cat is our own example, and the small print says so |
| Nothing on the edge of your home may fall | By-law 21(5): "any other solid objects placed, hung or displayed on the perimeter of his parcel shall not fall from the parcel" |
| No plant. No lamp. No garden gnome | "Potted plant" is in the by-law. The lamp and the gnome are our own examples of "any other solid objects placed, hung or displayed" |
| Blame the wind? It's your job to make sure | By-law 21(5): "shall ensure". The wind is our own example |
| Don't drip on the neighbours | By-law 21(4) |
| Don't run a pool for mosquitoes | By-law 21(4): containers "frequently emptied of water or treated" |
| From floor twenty, under four seconds, at a hundred kilometres an hour | Our own sum. 20 floors of 3 m plus a 1.1 m rail = 61 m. A 3 kg pot, 20 cm wide, drag coefficient 0.6, air at 1.2 kg/m3: 3.7 s and 112 km/h. With 3.2 m floors: 3.8 s and 114 km/h. Without air: 3.5 s and 125 km/h. The clock on the pot uses the same sum. The voice rounds down |
| Put the pots on the floor, give the cat a box, look up before you park | Our own tips, and the small print says so |
| The management may fine (Instagram text) | By-law 7(1): "may by a resolution at a general meeting impose a fine of such amount as shall be determined by that general meeting" on anyone in breach |
| Renting? You too (Instagram text) | By-law 1(1): the by-laws bind tenants and occupiers too |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
