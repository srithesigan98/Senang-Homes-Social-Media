# Same size, same pool, 30% more

**Status: built 24 Dec 2026, not scheduled.** Waiting for the owner's date.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

40 s, 20 bars of music, loops into its first frame.

**One object: a gold coin worth one point.** One square metre, one coin. The coins fill the floor, turn into a scoreboard, and end on the bill.

- **Hook (0-4 s):** "Two homes. Same size. Same pool. One pays 30% more." Two bills roll down, one longer.
- **Open loop:** why does one pay more?
- **Close:** how many share units?
- **What the buyer takes away:** ask how many share units a home has before buying. They decide its share of the monthly bill.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Two homes. Same size. Same pool. One pays 30% more. | SAME SIZE HOME, BIGGER BILL? ONE PAYS 30% MORE | A goose and a hornbill in two towers, 100 m² each, a kingfisher in the pool between them. Two bills roll out, his is longer |
| vo02 | Why? By law, every home gets points. They're called share units. | WHY? BY LAW, EVERY HOME GETS POINTS. THEY'RE CALLED SHARE UNITS | A law book drops into his living room, opens, and coins shoot out |
| vo03 | Size comes first. One square metre, one point. | SIZE COMES FIRST. 1 SQUARE METRE = 1 POINT | The flat from above, 10 m by 10 m. A grid, one tile, then 100 coins |
| vo04 | Is the corridor air-conditioned? Times 1.3. There's your 30%. | AIR-CON CORRIDOR? × 1.3. THERE'S YOUR 30% MORE | The coins fly to a scoreboard. The corridor freezes, with the goose in a block of ice. 100 turns into 130 |
| vo05 | No lift? Times 0.85. Cheaper, if you like stairs. | NO LIFT? × 0.85. CHEAPER, IF YOU LIKE STAIRS | The hornbill drags the shopping upstairs, 15 coins drop out, the goose just flies |
| vo06 | Your parking bay counts too, at half points. | PARKING BAY? HALF POINTS | A small car, 12 coins, each one cut in half. 100 turns into 106 |
| vo07 | More points? Bigger slice of the bill. | MORE POINTS? BIGGER SLICE | The bill as a pie: slices of 100 and 130 |
| vo08 | Plus at least 10%, for the sinking fund. That pays for new lifts, and new paint. | + AT LEAST 10% FOR THE SINKING FUND. IT PAYS FOR NEW LIFTS, NEW PAINT | Ten coins on a raft, one more for a piggy bank that sinks. A lift and a tin of paint in bubbles |
| vo09 | So before you buy, ask. How many share units? | BEFORE YOU BUY, ASK: HOW MANY SHARE UNITS? | A sales gallery. The hornbill asks, the goose freezes |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the two towers, the bills roll up. First frame |

Small print, as on screen:

- vo01: "Example: two towers in one project, both with lifts, before parking bays are counted. Bills drawn to scale."
- vo02: "Strata Management Act 2013, First Schedule. Your monthly charges are split by share units."
- vo03: "For a flat in a building with lifts and no cooled corridors. 100 m² is about 1,076 sq ft."
- vo04: "1.3 applies when corridors, lobbies and foyers are cooled, and your home has the use of a lift."
- vo05: "For a flat with no use of a shared lift and no cooled corridors."
- vo06: "A bay that belongs to your flat, inside the building. Outside the building: a quarter. Example: 12 m²."
- vo07: "Slices drawn to scale. The management sets the size of the pie."
- vo08: "Act 757: not less than ten per cent of the charges. It is kept in its own account, for big jobs only."
- vo09: "Older buildings may have share units that were worked out another way."

**Drawn to scale:** the two bills (140 and 182 pixels), 100 coins on a 10 by 10 m floor, the scoreboard (100, 130, 85, 106 coins), the pie slices, and ten coins to one for the sinking fund.

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the coins, wind, paper, bubbles and horn (the splash comes from `weakest-shower`); `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

Strata Management Act 2013 (Act 757), read on 24 Dec 2026 on the official law site, [lom.agc.gov.my](https://lom.agc.gov.my).

| Claim | Source, word for word |
|---|---|
| Every home gets points, called share units | First Schedule, paragraph 2: "The allocated share units of a parcel shall be calculated as follows: (area of parcel x WF1 x WF2) + (area of accessory parcel x WF3)" (the site's copy prints the first two as FP1 and FP2; the list under it calls them WF1 and WF2) |
| One square metre, one point | Paragraph 2(2)(a): "areas are expressed in square metres". Table 1, apartment or SOHO, lift, no cooled common areas: 1.00. Table 2, "Not whole floor parcel": 1 |
| Cooled corridor, times 1.3 | Table 1, "With air-conditioning to common areas of corridors, lobbies and foyers", lift: 1.30 (without a lift: 1.15) |
| No lift, times 0.85 | Table 1, "having no benefit of common lift/escalator facility", no cooled common areas: 0.85 |
| Parking bay, half points | Table 3: "Within building" 0.5, "Outside building" 0.25. Paragraph 5(3): examples of accessory parcels include "car bays" |
| More points, bigger slice | Section 25(3): the Charges are set "in proportion to the allocated share units" of each parcel |
| At least 10% for the sinking fund | Section 61(3): "a sum equivalent to ten per cent of the Charges", and it "shall not be less than ten per cent of the Charges" (section 25(4) says the same for the joint management body) |
| New lifts, new paint | Section 24(2) (section 51(2) for a management corporation): "the painting or repainting of any part of the common property" and "the renewal or replacement of any fixture or fitting comprised in any common property" |

**Where the 30% holds:** two homes of the same size in one project, both with lifts, one in a tower with cooled corridors, lobbies and foyers, the other not, before parking bays. If every home in a project has cooled corridors, they all get 1.3 and the shares come out even. That is why the small print on the first scene says "two towers in one project".
**Not claimed:** any amount in ringgit, that every cooled building charges 30% more than another building, or that a cooled corridor is a bad buy.
**Not checked:** how many older buildings use another way to share the bill, and what each building decided at its own meetings.
**Overlap:** `maintenance-sinking-fund` is still only an idea in `video_plan.yaml`. This reel covers how the fee is split, not what it is spent on day to day.
