# This phone is being charged by 300 people

**Status: built 30 Dec 2026.** Posts on 14 June 2027. The owner approved the script on the adminaccess page on 29 Dec 2026, so it is `ready` on the calendar.

**Type:** property fact, strata living. **Style:** the flat, colourful science-cartoon look, hornbill in the lead, goose as the guard. World, characters and music are our own. Logo top right for the whole video.

40 s, 20 bars of music at 120 beats a minute, loops into its first frame.

- **Hook (0-3.2 s):** a phone with a face on a corridor floor, the hornbill whistles next to it. "This phone is being charged by three hundred people." The camera pulls back to 300 sleeping flats, all on the same cable.
- **Open loop:** who are the 300? **Close (33.9-35 s):** "One of them is you."
- **The part people remember (8-11.7 s):** a building turns out its pockets and a moth flies out.
- **Loop:** the hornbill's coin rolls along the cable and becomes the phone's green light. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This phone is being charged by three hundred people. | CHARGED BY 300 PEOPLE | The phone, the socket, the whistling hornbill. Then 300 windows (15 by 20, drawn one by one) with the phone in the middle |
| vo02 | Not one of them knows. | NOBODY KNOWS | The hornbill looks left and right. Three doors look back with sleepy eyes |
| vo03 | Our hornbill found a free socket, in the corridor. | A FREE SOCKET! | The socket shines like treasure. In come a phone, a fan and an e-scooter |
| vo04 | But who pays for it? The building? A building has no wallet. | WHO PAYS? A BUILDING HAS NO WALLET | The tower turns out its pockets. A moth flies out |
| vo05 | So, let's follow the cable. | FOLLOW THE CABLE | Inside the wall, past the lift, the lobby lamp and the pool pump. All drink from the same cable |
| vo06 | It ends in one big jar. The maintenance fee. | ONE BIG JAR. THE MAINTENANCE FEE | A giant glass jar with a tap. The goose guards it |
| vo07 | Every owner in the building fills it. | EVERY OWNER PAYS IN | Wings drop coins from both sides |
| vo08 | That's why the law says, no taking power from shared areas. No water, either. Not without a written yes. | THE LAW: NO POWER. NO WATER, EITHER. NOT WITHOUT A WRITTEN YES | A padlock on the socket, a padlock on the garden tap. A paper with a tick opens both |
| vo09 | Get caught, and your building can fine you. | THEY CAN FINE YOU | A whistle, a torch. The hornbill hides behind a much too small phone, and the neighbours are awake |
| vo10 | And the fine? It goes in the jar. | AND THE FINE? BACK IN THE JAR | The fine folds into a paper plane and lands in the jar |
| vo11 | Oh, and those three hundred people? One of them is you. | THOSE 300 PEOPLE? ONE OF THEM IS YOU | Up the stairs along everybody who drops a coin. The last one is the hornbill. In one window below hangs a sign: YOU |
| vo12 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The coin rolls along the cable and becomes the green charging light |

Small print, as on screen:

- vo01: "300 is an example, not a count."
- vo03: "A corridor outside the flats is common property. Act 757, section 2."
- vo06: "The maintenance account pays for looking after the common property. Act 757, section 50."
- vo07: "Each owner's part goes by share units. Act 757, section 60."
- vo08: "Strata by-law 28(3): no tapping of water or electricity. Peninsular Malaysia. Not legal advice."
- vo09: "Only if the owners' general meeting decided on fines. By-law 7(1)."
- vo10: "Fines go into the maintenance account. By-law 7(2)."
- vo11: "If you own a home in the building."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` sets how Senang is said.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.2` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

All of it was read at [lom.agc.gov.my](https://lom.agc.gov.my), the Attorney General's Chambers.

| claim | source |
|---|---|
| No taking water or electricity from the common property without a written yes | Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule, by-law 28(3): "A proprietor shall not tap water or electricity supply from the common property unless prior approval in writing is given by the management corporation." English and Malay text read |
| Every owner fills the jar | Strata Management Act 2013 (Act 757), section 60(3)(b): charges on the proprietors in proportion to the share units of their parcels |
| The jar pays for the shared areas | Act 757, section 50(3)(a): "maintaining the common property in good condition on a day-to-day basis". Electricity is not named |
| The corridor is common property | Act 757, section 2: not part of any parcel, and used or capable of being used by occupiers of two or more parcels |
| The building can fine you, and the fine goes in the jar | By-law 7(1): a fine decided by a general meeting. By-law 7(2): fines "shall be deposited into the maintenance account" |
| Tenants and guests too (caption) | By-law 2(3): a proprietor includes family, tenant, occupier and invitee |
| 300 people | Our own example of a building with 300 homes. The small print says so |

**What the owner was told in the draft, and approved:** the by-law says "tap"; that a charger in a corridor socket counts as that is our own plain reading, and no lawyer has checked it. A socket the management offers you, such as in a lounge or at a car charger, is a different case. The Act does not name the electricity bill. A fine needs a decision at a general meeting first, so the line says "can".

**Drawn, not known:** there is no real cable from a corridor to a jar, and the 300 neighbours do not each send a pulse. The jar stands for the maintenance account. The fine in the picture has no amount.
