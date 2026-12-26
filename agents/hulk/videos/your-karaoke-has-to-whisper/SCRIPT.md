# At 11pm your karaoke has to whisper.

**Status: built 26 Dec 2026, on the calendar for 12 April 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music at 120 beats a minute, loops into its first frame.

**One character: a karaoke microphone that is a stadium star until 10:59.** Boots, cape, star glasses. Under every scene, nine neighbours are in bed: wide awake when it is loud, asleep when it is quiet.

- **Hook (0-3.2 s):** a full concert in a living room. The cuckoo clock hits 11:00, the goose pops out with "SHHH!" and the star shrinks to a whisper.
- **The turn (3.7-7.8 s):** Cinderella had until midnight. Your condo has until eleven.
- **The part people remember (12.7-17.8 s):** it is not only karaoke. TV, blender, washing machine and guitar each get a solo, then a nightcap.
- **What the viewer takes away:** before eleven is no free pass, one big night needs a written yes first, and a viewing at 3pm says nothing about 11pm.
- **Loop:** the clock runs through a whole day to 10:59, the lights come back and the concert starts again. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | At eleven pm, your karaoke has to whisper. | AT 11PM YOUR KARAOKE HAS TO WHISPER | The concert, the clock, the goose, the whisper. The neighbours fall asleep |
| vo02 | Cinderella got until midnight. Your condo gets until eleven. | CINDERELLA GOT UNTIL MIDNIGHT. YOUR CONDO GETS UNTIL 11 | A hornbill in a ball gown loses a glass shoe on the palace stairs and the coach turns back into a pumpkin. Next door the microphone loses a boot on the condo stairs and its speaker shrinks |
| vo03 | It's a by-law. After eleven, keep it low. So your neighbours can sleep. | IT'S A BY-LAW. AFTER 11PM KEEP IT LOW. SO YOUR NEIGHBOURS CAN SLEEP | A volume dial that goes to 11. The goose pulls it down to 1 with a rope. The plaque quotes the by-law |
| vo04 | And not just karaoke. The TV. The blender. The washing machine. Even your guitar. | AND NOT JUST KARAOKE. THE TV. THE BLENDER. THE WASHING MACHINE. EVEN YOUR GUITAR | A midnight band, one spotlight, four solos, four nightcaps |
| vo05 | Before eleven? Still not a free pass. Being a nuisance is never okay. And keep your guests in line too. | BEFORE 11PM? STILL NOT A FREE PASS. BEING A NUISANCE IS NEVER OK. KEEP YOUR GUESTS IN LINE TOO | Afternoon. The goose tears up a golden FREE PASS, the neighbour next door jumps in the armchair. Then the guests' conga falls into line |
| vo06 | One big night? Ask first. In writing. What it is, and how long. | ONE BIG NIGHT? ASK FIRST IN WRITING. WHAT IT IS AND HOW LONG | The management is the fairy godmother. A letter with two boxes, a cake and a clock, gets a YES, and the star has its cape back |
| vo07 | Viewing a condo? Go back at night. Then just listen. | VIEWING A CONDO? GO BACK AT NIGHT. THEN JUST LISTEN | An empty flat by day, then by night. The hornbill puts its head to the wall and hears the concert next door |
| vo08 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The tiny star hums. The hours run, the lights come back. First frame |

Small print, as on screen:

- vo01 and vo02: "Strata by-laws 2015, by-law 10(3): 'low volume'. Strata homes in Peninsular Malaysia."
- vo03: "By-law 10(3), for your neighbours' 'quiet rest or peaceful sleep'."
- vo04: "By-law 10(3): 'any electrical and electronic equipment' and 'any musical instrument'."
- vo05: "By-law 10(1) and (2), at any hour: no nuisance to other owners, from you or your guests."
- vo06: "By-law 10(3): 'prior written approval for a specific function and specific duration'."
- vo07: "Our own tip, not a rule: a home that is quiet at 3pm can be loud at 11pm."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

The sounds were made for the earlier reels in this series, except the goose's shush: `ffmpeg -f lavfi -i "anoisesrc=color=pink:r=48000:d=0.62:seed=14:a=0.9" -af "highpass=f=2600,lowpass=f=8200,afade=t=in:d=0.07,afade=t=out:st=0.34:d=0.28,volume=4dB" -c:a libvorbis -q:a 5 assets/sfx/shh.ogg`.

## Where each claim comes from

The law was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws), and the Strata Management Act 2013 (Act 757). The site listed no amendment to the by-laws on 26 Dec 2026.

By-law 10(3) in full: "In a building or part of a building used for any residential or dwelling purposes, the sound of any electrical and electronic equipment, apparatus or appliance, or any musical instrument used in a parcel or the common property shall be kept at a low volume after 11.00 p.m. so as not interfere with the quiet rest or peaceful sleep of the other proprietors unless prior written approval for a specific function and specific duration has been obtained from the management corporation."

| Claim | Source |
|---|---|
| At 11pm your karaoke has to whisper | By-law 10(3): "kept at a low volume after 11.00 p.m." "Whisper" is a figure of speech; the plaque and the small print give the words of the law |
| Your condo gets until eleven | By-law 10(3): "after 11.00 p.m." |
| So your neighbours can sleep | By-law 10(3): "the quiet rest or peaceful sleep of the other proprietors" |
| TV, blender, washing machine | By-law 10(3): "any electrical and electronic equipment, apparatus or appliance" |
| Even your guitar | By-law 10(3): "or any musical instrument" |
| Before eleven is not a free pass; a nuisance is never okay | By-law 10(1): not "behave in a manner likely to cause offence or embarrassment or nuisance to any other proprietor", with no hour in it. By-law 8(8) says the same about how a home is used |
| Keep your guests in line too | By-law 10(2): "take all reasonable steps to ensure that his invitees" do not cause "offence or embarrassment or nuisance" |
| Ask first, in writing, what it is and how long | By-law 10(3): "prior written approval for a specific function and specific duration" from the management corporation |
| Go back at night and listen | Our own advice, and the small print says so |
| A building can set a fine (Instagram text only) | Section 70(2)(i): additional by-laws for the "imposition of fine not exceeding two hundred ringgit" |
| Tenants too | By-laws, paragraph 1(1): they bind owners, tenants and occupiers |
| Every stage of a building's life | Paragraph 2(1)(a) puts the developer and the joint management body in the management corporation's place |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
