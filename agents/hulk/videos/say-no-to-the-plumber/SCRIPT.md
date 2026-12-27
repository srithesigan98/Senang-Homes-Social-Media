# Say no to this plumber and you could go to jail

**Status: built 27 Dec 2026, on the calendar for 3 May 2027, 8:30pm.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music at 120 beats a minute, loops into its first frame.

**Two flats, one leak.** The screen is a house cut open. Upstairs the story changes scene by scene. Downstairs is one single shot that never cuts: a kingfisher reads the paper while the room fills up, the sofa becomes a boat, and the ducks move in.

**One character: the management's plumber is an octopus.** Eight arms, eight tools, very polite, right up to the emergency.

- **Hook (0-3.1 s):** a hornbill in a shower cap says "NO!" to the plumber. Bars creak above its head. "NO?" The cage lands.
- **Why (3.3-8.1 s):** the bath runs over. The drops are tourists with suitcases, following the sign that says DOWNSTAIRS, by parachute.
- **The letter (8.3-11.6 s):** an arm comes through the letter slot with a notice, and seven days tick by. Seven days of water downstairs too.
- **Still no (11.8-16.4 s):** the hornbill barricades the door. A goose in a wig brings the hammer down: an offence. The piggy bank gets the next blow. Then three years in jail, with a beard to match.
- **Emergency (16.9-21.1 s):** the plumber leaves a plumber-shaped hole in the door.
- **The other side (21.2-26.0 s):** the management can't come for tea at 3 am. It needs a real reason, and a decent hour.
- **What the viewer takes away (26.4-31.0 s):** own an empty unit? Leave the management your number. It is cheaper than a new door.
- **Loop:** the hornbill sings in the bath until it overflows. DING DONG. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Say no to this plumber, and you could go to jail. | SAY NO TO HIM AND RISK JAIL | "NO!", "NO?", the cage |
| vo02 | Because a leak upstairs, is a flood downstairs. So the law says, let them look. | A LEAK UPSTAIRS IS A FLOOD DOWNSTAIRS. THE LAW SAYS LET THEM LOOK | The tourist drops queue at the crack; the plumber looks through a magnifying glass |
| vo03 | They must write to you first. You get seven days. | THEY MUST WRITE TO YOU FIRST. YOU GET 7 DAYS | The notice grows out of an envelope, seven ticks |
| vo04 | Still no? That's an offence. A big fine, or up to three years in jail. | STILL NO? THAT'S AN OFFENCE. A BIG FINE, OR UP TO 3 YEARS IN JAIL | Sofa, fridge, telly, plant and box against the door; the goose and the hammer; a beard that grows with the calendar |
| vo05 | In an emergency? No letter. They can break down the door. | EMERGENCY? NO LETTER. THEY CAN BREAK DOWN THE DOOR | Water shoots out round a door marked ON HOLIDAY. Two eyes in the hole, then the door falls |
| vo06 | But they can't just drop in for tea. They need a real reason, and a decent hour. | THEY CAN'T JUST DROP IN FOR TEA. THEY NEED A REAL REASON AND A DECENT HOUR | Party hat, teapot and cake at 3 am. Then a job card, and the clock runs to 10 am |
| vo07 | Own an empty unit? Leave them your number. It's cheaper than a new door. | OWN AN EMPTY UNIT? LEAVE THEM YOUR NUMBER. IT'S CHEAPER THAN A NEW DOOR | Furniture under dust sheets, a door with plasters on it, a phone with the owner on a beach |
| vo08 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The bath, the bubbles, the doorbell. First frame |

Small print, as on screen:

- vo01: "When the management checks a leak between floors, after 7 days' written notice. Regulation 63."
- vo02: "Strata Regulations 2015, regulation 63. Strata homes in Peninsular Malaysia."
- vo03: "'On seven days' written notice.' Our own example of a letter."
- vo04: "Not letting them in to check a leak: a fine, jail up to 3 years, or both, if convicted. Reg. 63(2)."
- vo05: "Here: a leak that could flood the place or endanger life or property. Reg. 63(3) and (4)."
- vo06: "By-law 8(3): 'reasonable times' and 'notice', for leaks, repairs and the management's duties."
- vo07: "Our own tip, not a rule."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

The sounds were made for the earlier reels in this series, except two, made with ffmpeg (`-c:a libvorbis -q:a 5`):

- `dingdong.ogg`: `-f lavfi -i "aevalsrc='0.5*sin(2*PI*784*t)*exp(-t*3.2)+0.18*sin(2*PI*1568*t)*exp(-t*6)+if(gte(t,0.42),0.5*sin(2*PI*622.25*(t-0.42))*exp(-(t-0.42)*2.8)+0.18*sin(2*PI*1244.5*(t-0.42))*exp(-(t-0.42)*5.5),0)':s=48000:d=1.5" -af "afade=t=in:d=0.004,afade=t=out:st=1.2:d=0.3"`
- `gush.ogg`: `-f lavfi -i "anoisesrc=color=pink:r=48000:d=2.4:seed=31:a=0.9" -af "highpass=f=250,lowpass=f=3200,tremolo=f=7:d=0.3,afade=t=in:d=0.25,afade=t=out:st=1.7:d=0.7,volume=4dB,alimiter=limit=0.9"`

## Where each claim comes from

The law was read in the official English and Malay text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, regulations 57 and 63 and the by-laws in the Third Schedule, and the Strata Management Act 2013 (Act 757). The site listed no amendment to P.U.(A) 107/2015 on 27 Dec 2026.

Regulation 63, in the official English:

- (1) The person or body that inspects the leak or repairs it "shall have access to the affected parcel, any other parcel, common property or limited common property on seven days' written notice."
- (2) A purchaser, parcel owner, proprietor or occupier who "fails to give access" commits an offence and is "liable to a fine not exceeding fifty thousand or to imprisonment for a term not exceeding three years or to both". The English leaves out the word ringgit. The Malay says "lima puluh ribu ringgit".
- (3) No notice is needed in an emergency, "and forcible entry may be effected".
- (4) An emergency "includes any matter or circumstance that materially increases the likelihood of flood or danger to life or property that would result from inter-floor leakage".

| Claim | Source |
|---|---|
| Say no to this plumber and you could go to jail | Regulation 63(2). "Could": three years is the maximum, a fine is the other possibility, and only after a conviction. It is about inspecting or repairing a leak between floors, after the notice, and the small print says so from the first second |
| A leak upstairs is a flood downstairs | A figure of speech |
| So the law says, let them look | Regulation 63(1): "shall have access" |
| They must write to you first. You get seven days | Regulation 63(1): "on seven days' written notice" |
| The letter in the picture | Our own example, and the small print says so |
| That's an offence. A big fine, or up to three years in jail | Regulation 63(2). The small print adds "or both, if convicted". The amount is in the Instagram text only |
| In an emergency, no letter. They can break down the door | Regulation 63(3) and (4). The small print says which emergency |
| They can't just drop in for tea. They need a real reason, and a decent hour | By-law 8(3): the owner lets the management in "at all reasonable times and on reasonable notice being given (except in the case of emergency when no notice is required)", to look into leaks and building defects, to look after shared pipes, wires and common property, or for work reasonably necessary for its duties. "Decent hour" is our wording for "reasonable times"; the by-law names no hours, so 3 am and 10 am are our examples |
| Own an empty unit? Leave them your number. It's cheaper than a new door | Our own tip and joke, and the small print says so |
| Tenants too (Instagram text) | Regulation 63(2) names the "occupier" |
| The management must look within seven days (Instagram text) | Regulation 57: "as soon as practically possible, or within seven days from the date of receipt of the notice" of the leak (regulation 56) |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
