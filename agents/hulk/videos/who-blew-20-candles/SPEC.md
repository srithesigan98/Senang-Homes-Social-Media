GOAL:   A buyer learns that a new leasehold condo can have used up years of its lease before the keys, asks for the end year before booking, and comments LEASE.
STATUS: Rendered 24 Dec 2026. Scheduled for Friday 15 January 2027, 20:30 MYT (owner, 2026-12-24).
OUTPUT: HyperFrames 1080x1920, 30 fps, 28.4 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23: every video after the comic). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        The hook is on party blue with bunting, so its cover differs from the earlier ones.
        Red #E4512B, blue #3B6FB5, mustard #EFB136, teal #5FA8A0, forest green, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   The condo (eyes and a party hat), the land (a plot of earth for a head, a green museum coat), the buyer (a purse for a head) and the bank (a bank for a head). No real person, no face, no real bank or building.
COUNT:  Exactly 99 candles on the cake, 20 out (tools/props/prep7.py stops if the count is wrong). 20 small candles between the title and the keys. The number candles count every year from 99 to 79 and from 79 to 44.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
SHOTS:  hook, the cake 0.0 | brand new, nobody in 1.7 | 99 to 79 5.1 | the line-up 8.6 | the land did it 10.2 | when the clock starts 11.3
        35-year loan, 79 to 44 15.2 | light them again? 19.9 | the vote 22.6 | comment LEASE 24.8 | back to the hook 27.6
BANNED: gradients, glow, glass cards, a presenter's face, project names, project prices, a copy of a real land title, "leasehold is bad" wording.
QA:     frame 0 reads "WHO BLEW OUT 20 CANDLES?" with 20 candles smoking; the last frame matches it.
        Logo top right for the whole film (owner's rule). The small print shows while the figures show.
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
