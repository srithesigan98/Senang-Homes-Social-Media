# Where did the other 14 points go? (part 2 of "Who builds Malaysia's best homes?")

**Status: built 24 Dec 2026.** No date yet, not in `video_plan.yaml`. It has to post after part 1 (`who-builds-best`, 22 Jan 2027).

**Style:** same flat, colourful science-cartoon look, voice and birds as part 1, so the two read as a pair. World, characters and copy are our own. Logo top right for the whole video.

About 36 s (33 s of voice, timed with the real voice, plus gaps; 18 bars of music), loops into its first frame.

**One object: the 14 lost points.** Fourteen small round runaways, each with an X on its belly. They jump off the score in the first frame and hide in the building. Part 1's crown is still on the roof.

- **Hook (0-2 s):** "This building scored eighty six." On screen from frame 0: "WHERE DID 14 POINTS GO?"
- **Open loop:** where are the fourteen hiding?
- **Second loop:** did anyone check my unit?
- **Close:** do the inspector's own test on key day.
- **What the buyer takes away:** a score rates the building, so tap your own tiles and work your own doors.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This building scored eighty six. So where did the other fourteen go? | WHERE DID 14 POINTS GO? and a sign on the building running 100 down to 86 | Already moving: fourteen little points jump off the sign one after another, run through the front door and slam it. The crown wobbles on the roof |
| vo02 | Broken doors? No. Nearly all of them work. | BROKEN DOORS? then 98.5% WORKED, 2018 | We dive in after them. The hornbill in the hard hat swings a door open and shut, three times. Nobody behind it |
| vo03 | Stains and bad paint? Yes. Seven in ten wall checks failed. | STAINS + BAD PAINT, then 7 IN 10 FAILED, wall finish checks, 2018 | A wall of ten painted strips. Seven different faults appear, and each gets its X. Three strips get a tick. Runaways peek over the top |
| vo04 | Hollow floors? Yes. More than one in three failed the tap test. | HOLLOW FLOORS, then 37 IN 100 FAILED, the floor tap test, 2018 | A floor of 100 tiles. Tap, tap, tock. The 37 hollow ones open up, with eyes in the dark. The neighbour downstairs wakes and bangs back with a broom |
| vo05 | Fixed it later? The score stays the same. | FIXED LATER? then SAME SCORE, only the first visit counts | A painter covers the stain, very proud. The number tries to roll up to 87, snaps back to 86, and a padlock drops on it. The painter droops |
| vo06 | Now the twist. In one condo project, they check six hundred rooms at most. | 600 ROOMS AT MOST | Music drops. We pull back into the night and two towers rise, 3,500 dark windows. Exactly 600 light up |
| vo07 | Yours may not be one of them. | YOURS? | We push in on one dark window. Only the kingfisher's eye shows, and two more under the floor. Quiet |
| vo08 | So, on key day, do their test yourself. Tap the tiles. Open and shut every door, three times. | DO THEIR TEST YOURSELF, then 1 TAP THE TILES, 2 TEST EVERY DOOR, 3 TIMES | The light goes on. The hornbill throws over a hard hat. The kingfisher taps, tock, and a runaway pops out from under a tile. Door: one, two, three |
| vo09 | You live in a home, not a score. | A HOME, NOT A SCORE | The crown leaves the roof, shrinks and lands on one small front door. It fits |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | We pull back out. The fourteen climb onto the sign again, it ticks up to 100, they look at each other, and jump: first frame |

Small print, as on screen:

- vo01: "Example building. The score is QLASSIC, CIDB's workmanship score out of 100."
- vo02: "All building types, 2018, the newest breakdown we found. Source: CIDB Technical Report 206."
- vo03: "All building types, 2018 (CIDB). One stain or patchy spot is enough to fail that check."
- vo04: "All building types, 2018 (CIDB). The test listens for a hollow sound under the floor finish."
- vo05: "Defects should still be repaired. Only the score does not change."
- vo06: "CIS 7:2021, inside checks, lobbies and corridors included. Example project: 500 homes with 7 rooms each."
- vo08: "Tap gently with a knuckle or a coin. Inspectors use a tapping rod."

**Drawn to scale:** 14 runaways, 3 stuck doors of 200, 7 of 10 strips, 37 of 100 tiles, 600 of 3,500 windows.

Voice: local Kokoro `bm_george`, 1.2x, as in part 1. No QLASSIC in the voice, so no odd sound to teach it.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the tap and the tock; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word. The counts drawn to scale are constants under "facts, drawn to scale".

## Where each claim comes from

Read in full on 24 Dec 2026: the scoring standard, [CIS 7:2021](https://www.cream.my/data/cms/files/CIS7%202021.pdf), and CIDB's [Technical Report 206](https://www.cidb.gov.my/wp-content/uploads/2022/07/206-Analysis-Defect-CIS-7-QLASSIC-Aceptable-Score-2015-2018-min.pdf) on what failed in 2015 to 2018. [CIDB's list](https://www.cidb.gov.my/eng/construction-industry-standard-cis/) still shows the 2021 edition as the current one.

| Claim | Source |
|---|---|
| Nearly all doors work | 98.5% passed on "functionality" in 2018 (report 206, figure 4.70). That means opening, closing, locking and not squeaking (CIS 7, Annex A, Door) |
| Seven in ten wall checks failed on stains and paint | Inside walls, "finishing": 29.0% passed in 2018, so 71.0% failed (figure 4.68). Finishing covers stains, paintwork, uneven colour and patchy touch-ups (Annex A, Internal wall) |
| More than one in three floors failed the tap test | Floors, "hollowness / delamination": 63.0% passed in 2018, so 37.0% failed (figure 4.67). Up from 46.9% passed in 2015, so it was getting better |
| One bad spot fails the check | "An item under assessment will be considered to have failed if it does not meet the standards" (CIS 7, 3.3) |
| Fixing it later does not change the score | "Rectification and correction carried out after the assessment will not be rescored" (CIS 7, 1.7) |
| 600 rooms at most in a condo project | One sample for every 70 m² of floor area, 30 at least and 600 at most for stratified housing. A sample is one room, toilet, kitchen, corridor or lobby (CIS 7, table 3) |
| Three times for a door | "Test minimum 3 times continuously and pass 2 times" (Annex A, Door) |

**Not claimed:** how many of one building's 14 points went to paint or tiles (nobody publishes that), that a low score means an unsafe building, or that a high score means a perfect unit.
**Left out on purpose:** the 2021 rules no longer score the structure, or pipes and wires inside the walls. True, but in a short reel it sounds like a safety scare, and other laws cover safety. It can go in the caption. Also developer names, project names and prices.
**Weakest fact:** the 2018 figures are eight years old and cover every kind of building, not only condos. That is why the year is in the big text and not only in the small print. If CIDB has a newer breakdown, use it.
**Overlap:** `show-unit-vs-handover` also says to check hollow tiles and doors. Here the new part is where points are lost and the 600-room limit.
