GOAL:   A buyer learns how little of an early instalment comes off the loan, and that a small extra payment shortens it, then comments EXTRA.
STATUS: In the calendar for 12 Jan 2027, 20:30 (owner, 2026-12-24).
OUTPUT: HyperFrames 1080x1920, 30 fps, 30.0 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23: every video after the comic). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Red is the bank and its interest, teal is the buyer and the loan. The hook is on forest green, so its cover differs from the earlier ones.
        Red #E4512B, teal #23686B, mustard #EFB136, blue #3B6FB5, forest green, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   The buyer (museum striped blouse, a purse for a head) and the banker (museum stage coat, a bank for a head: the roof is the upper jaw, the columns are the teeth). No real person, no face, no real bank.
COUNT:  One disc = RM100, rounded to half a disc: 6 v 17, 7.5 v 16, 9 v 14, then 11.6 v 11.6. The slip is cut to scale. The receipt has 35 years and is cut near the end of year 30.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
SHOTS:  hook, the bite 0.0 | a quarter comes off the loan 1.6 | the rest is interest 7.3 | see-saw, years 5, 10, 17 10.0 | the trick 15.2
        35-year receipt cut short 16.6 | the bank bites air 20.7 | tell your bank 23.3 | comment EXTRA 27.0 | back to the hook 29.1
BANNED: gradients, glow, glass cards, a presenter's face, project names, project prices, banknotes, casino chips, a real bank's look or forms, "cheat" wording.
QA:     frame 0 reads "MOST OF THIS ISN'T YOURS" with the bank about to bite; the last frame matches it.
        Logo top right for the whole film (owner's rule). The small print shows while the figures show.
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
