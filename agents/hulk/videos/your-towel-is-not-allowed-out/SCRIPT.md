# Your towel is not allowed out.

**Status: built 26 Dec 2026, on the calendar for 5 April 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

36 s, 18 bars of music, loops into its first frame.

**One character: the towel is a grounded teenager.** Sunglasses, swim ring, and it keeps trying to climb out over the balcony.

- **Hook (0-2.5 s):** "Your towel is not allowed out." A goose in a guard's cap holds up a stop sign and the towel tumbles back in.
- **The turn (2.7-6.6 s):** the rules really name it. The word "towel" lights up in the by-law, then a police line-up of the laundry.
- **The part people remember (7-17 s):** a line at the edge of your home. Green while everything hangs inside, red when something sticks out.
- **What the viewer takes away:** two ways out, the drying area and permission in writing. Before you buy, ask where the washing goes.
- **Loop:** the goose flies off, the towel puts the swim ring back on and climbs up again. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your towel is not allowed out. | YOUR TOWEL IS NOT ALLOWED OUT | The towel climbs over the balcony with its swim ring. The goose stops it and it falls back in |
| vo02 | And yes, the rules really name it. Washing, towel, bedding, clothing. | AND YES, THE RULES REALLY NAME IT. WASHING. TOWEL. BEDDING. CLOTHING | By-law 15 with "towel" lit up yellow, the towel shocked beside it. Then the line-up: two socks, the towel, a duvet and a shirt, each with a name plate |
| vo03 | Over the railing? Not allowed. Out on a pole? Not allowed. Your building can even set a fine. | OVER THE RAILING? NOT ALLOWED. OUT ON A POLE? NOT ALLOWED. YOUR BUILDING CAN EVEN SET A FINE | The towel hangs over the railing and the line turns red. It tries a pole with the shirt on it, red again. The goose lands on the pole, and a paper that says FINE lands on the towel |
| vo04 | Inside your balcony? This rule says, okay. But your building can add its own. | INSIDE YOUR BALCONY? THIS RULE SAYS OK. BUT YOUR BUILDING CAN ADD ITS OWN | Towel and shirt on a drying rack inside, the line is green. The goose holds up BY-LAW 15 with a tick, then OUR RULES lands on top of it |
| vo05 | So how does a towel get out? One. A drying area, made for it. But not forever. | HOW DOES A TOWEL GET OUT? 1. A DRYING AREA MADE FOR IT. BUT NOT FOREVER | Two doors. Behind number 1 the laundry is having a party on the line. The sun goes down and the goose brings an alarm clock |
| vo06 | Two. Permission. In writing, and before, not after. | 2. PERMISSION IN WRITING. BEFORE NOT AFTER | A border gate. The towel's letter is stamped YES and the barrier goes up. The blue towel is already outside with its letter: a red cross |
| vo07 | Buying a condo? Ask one question first. Where does the washing go? | BUYING A CONDO? ASK ONE QUESTION. WHERE DOES THE WASHING GO? | A show unit. The hornbill lifts a dripping basket at the kingfisher, who has no answer ready |
| vo08 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The towel is grounded, the goose keeps watch, then leaves. First frame |

Small print, as on screen:

- vo01: "Strata by-laws 2015, by-law 15. Strata homes in Peninsular Malaysia."
- vo02: "By-law 15: anything you hang on your home 'in such a way as to protrude outside' it."
- vo03: "By-law 15. Section 70(2)(i): a building can make its own by-law on fines."
- vo04: "Section 70(2): a building can make more by-laws. Ask the management for a copy."
- vo05: "By-law 15: 'areas designated for such purpose', 'only for a reasonable period'."
- vo06: "By-law 15: 'prior written approval' from the management."
- vo07: "Look for the drying area, and ask to see the building's own by-laws."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. The sounds were made for the earlier reels in this series.

## Where each claim comes from

The law was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws), and the Strata Management Act 2013 (Act 757), section 70. The site listed no amendment to the by-laws on 26 Dec 2026.

By-law 15, "Drying of laundry", in full: "In a building used for residential or dwelling purposes, a proprietor shall not, except with the prior written approval of the management corporation, hang any washing, towel, bedding, clothing or other article on any part of his parcel in such a way as to protrude outside his parcel, other than at the areas designated for such purpose and leave them there only for a reasonable period."

| Claim | Source |
|---|---|
| Your towel is not allowed out; the rules name it | By-law 15: "any washing, towel, bedding, clothing or other article" |
| Over the railing, out on a pole: not allowed | By-law 15: not "on any part of his parcel in such a way as to protrude outside his parcel" |
| Your building can even set a fine | Section 70(2)(i): a management corporation may, by special resolution, make additional by-laws for the "imposition of fine not exceeding two hundred ringgit against any proprietor, occupant or invitee who is in breach of any of the by-laws". By-law 7(1): the fine is decided "by a resolution at a general meeting". The amount is in the Instagram text only |
| Inside your balcony: this rule says okay | By-law 15 is only about what protrudes "outside his parcel" |
| But your building can add its own | Section 70(2): additional by-laws "not inconsistent with" the prescribed ones |
| A drying area, but not forever | By-law 15: "other than at the areas designated for such purpose and leave them there only for a reasonable period" |
| Permission, in writing, before | By-law 15: "except with the prior written approval of the management corporation" |
| Ask for a copy of the building's by-laws | Section 70(4): copies on written application, "at a reasonable cost", and a look for anyone with a proper interest |
| Tenants too | By-laws, paragraph 1(1): they bind owners, tenants and occupiers |
| Every stage of a building's life | Paragraph 2(1)(a) puts the developer and the joint management body in the management corporation's place |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
