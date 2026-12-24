GOAL:   Viewers learn why Brickfields is called that, watch the brick wobble again, and comment BRICKFIELDS for the homes nearby.
STATUS: Rendered 24 Dec 2026. Scheduled for Monday 11 January 2027, 20:30 MYT (owner, 2026-12-24).
SERIES: How KL got its names. 1 Bangsar, 2 Brickfields, 3 Sentul. Same voice, same "the ... are gone, the name stayed", a series tag top left on the hook.
OUTPUT: HyperFrames 1080x1920, 30 fps, 34.3 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Red #E4512B, blue #3B6FB5, mustard #EFB136, teal #5FA8A0, forest green, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   A brick and a clock-tower building with eyes; the British Resident and Kapitan Yap Ah Loy, both with bricks for heads and a name plate. No real face, no imitation of how they looked.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
        The word BRICKFIELDS has its own layer from 26.6 to 32.4 s: the kilns drop and the condos rise behind it, and it does not move.
SHOTS:  hook 0.0 | 1881, fire, flood 3.7 | the order 9.1 | one brick, a whole town 11.4 | he buys land 13.7 | the kiln 17.2 | the name 20.2
        four million bricks 22.1 | the name stayed 26.6 | comment 29.1 | back to the hook 32.1
BANNED: gradients, glow, glass cards, a presenter's face, project names or prices on screen, costume jokes about either man, "all the bricks came from Brickfields".
QA:     frame 0 reads "DON'T PULL THIS BRICK." and the last frame matches it. Logo top right for the whole film (owner's rule).
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
