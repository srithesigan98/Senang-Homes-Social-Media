# Your shoes are breaking the rules

**Status: built 25 Dec 2026, on the calendar for 20 February 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

40 s, 20 bars of music, loops into its first frame.

**One object: a pair of slippers.** They are suspects in a police line-up, and the line-up is really your own front door.

- **Hook (0-2.2 s):** "Your shoes are breaking the rules." A pair of guilty slippers behind a sign that says BY-LAW 22(4). Camera flash.
- **Reveal (2.5 s):** the line-up wall rolls up. Behind it is a condo front door.
- **The idea to keep (5-9 s):** your home stops at the door. The corridor belongs to everyone.
- **What can happen (16-25 s):** they can take your things without warning. 14 days later, the bin.
- **Why (26-29 s):** in a fire, this corridor is your way out.
- **What the viewer takes away:** bring them in, and look down the corridor before you buy.
- **Loop:** at the end the slippers sneak back outside and get caught again.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your shoes are breaking the rules. | YOUR SHOES ARE BREAKING THE RULES | Two slippers in a line-up, eyes darting. Flash |
| vo02 | Yes, the ones outside your front door. | YES, THE ONES OUTSIDE YOUR DOOR | The wall rolls up like a blind, the camera pulls back, a hornbill opens door 12-3 |
| vo03 | In a condo, your home stops at the door. The corridor belongs to everyone. | YOUR HOME STOPS AT THE DOOR. THE CORRIDOR IS EVERYONE'S | The hornbill rolls yellow paint over its own floor and bumps into the doorstep. Outside, the floor turns green and the neighbours come out |
| vo04 | So, no shoes out there. No plants. No shelves. Unless the building says yes, in writing. | NO SHOES. NO PLANTS. NO SHELVES. UNLESS THEY SAY YES, IN WRITING | Three doors, three suspects, three red crosses. Then a letter drops in, stamped and signed |
| vo05 | If you block the way out, they can take your things. No warning. | BLOCK THE WAY OUT. THEY CAN TAKE IT, NO WARNING | A goose in a guard's cap scoops all three onto a trolley. The hornbill opens its door too late |
| vo06 | You get 14 days to claim them. You may have to pay. After that, they can throw them away. | YOU GET 14 DAYS TO CLAIM THEM. YOU MAY HAVE TO PAY. AFTER THAT, INTO THE BIN | The slippers behind bars, a calendar running to 14, a coin, then the bin |
| vo07 | Why so strict? Because in a fire, this is your way out. | WHY SO STRICT? IN A FIRE, THIS IS YOUR WAY OUT | Down a dark corridor under a ceiling of smoke. Shoes, plant and rack stand in the way, then slide off. The exit door opens. The sign says KELUAR, as in real buildings here |
| vo08 | So bring them in. And when you view a condo, look down the corridor. It tells you how the place is run. | SO BRING THEM IN. VIEWING A CONDO? LOOK DOWN THE CORRIDOR. IT SHOWS HOW THE PLACE IS RUN | The slippers hop inside. Then two birds at a viewing: a cluttered, flickering corridor is wiped clean |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | A closed door, a clean mat. The door opens, the slippers tiptoe out. First frame |

Small print, as on screen:

- vo01-02: "Strata Management Regulations 2015, by-law 22(4). Strata homes in Peninsular Malaysia. Tenants too."
- vo03: "The law calls it 'common property': shared by two homes or more."
- vo04: "By-law 22(4): 'shoes, potted plants and flowers, cabinets, shelves, vehicles and the like'."
- vo05: "By-law 20: fire escape routes must stay clear. Things can be removed 'without prior notice'."
- vo06: "By-law 20(2): 14 days from the date on the notice. The law sets a limit on the charge."
- vo07: "Fire escape routes include stairways, landings and passageways. By-law 20(1)."
- vo08: "This one is our tip, not a rule."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. The sounds were made for the earlier reels in this series.

## Where each claim comes from

All of it was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws), and the Strata Management Act 2013 (Act 757).

| Claim | Source |
|---|---|
| No shoes, plants or shelves outside without written approval | By-law 22(4): "A proprietor shall not leave or store any of his personal belongings such as shoes, potted plants and flowers, cabinets, shelves, vehicles and the like on the common property except with the prior written approval of the management corporation." |
| The corridor belongs to everyone | Act 757, section 2: common property is what is not part of any parcel and is "used or capable of being used or enjoyed by occupiers of two or more parcels" |
| They can take it with no warning | By-law 20(2): the management "may without prior notice, remove or confiscate any property of a proprietor, including but not limited to, bicycles, potted plants, vases, furniture, trolleys, boxes, goods or objects of any kind whatsoever" |
| 14 days, a charge, then thrown away | By-law 20(2): it may be claimed "within fourteen days from date of the notice subject to payment ... of a charge not exceeding" a fixed amount; after that the management "may discard or dispose of such property as it deems fit without any liability" |
| In a fire, this is your way out | By-law 20(1): "All fire escape routes, including but not limited to, the stairways, landings and passageways in the building or the common property shall not be obstructed by the proprietor at any time." |
| Tenants too | By-law 1(1): the by-laws bind the "purchaser, parcel owners or proprietors, and any chargee or assignee, lessee, tenant or occupier" |
| Every stage of a building's life | By-law 1(2): from the developer's time, through the joint management body, to the management corporation |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |

**Our reading:** by-law 20(2) stands under the heading "Prohibition of obstruction", so the voice ties the taking to things that block the way. The text itself says "any property".
**"May" and "can":** the building does not have to take your things. The voice says "can".
**Our own tip, not a rule:** "look down the corridor, it tells you how the place is run". The screen says so.
**Never on screen:** the limit on the charge, as money amounts stay out of these reels.
**Not checked:** how often buildings really do this, and what the fire department says about shoe racks. The reel claims neither.
**Overlap:** `skip-the-condo-fee` also has a 14-day clock, for unpaid fees. `aetas-empty-lift` shows shoes, but not the rule.
