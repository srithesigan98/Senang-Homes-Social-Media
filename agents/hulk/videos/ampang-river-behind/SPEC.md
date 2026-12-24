GOAL:   Viewers learn that Ampang means dam, watch the leak again once they know why the traffic is there, and comment AMPANG for the homes there.
STATUS: Rendered 24 Dec 2026. Scheduled for 19 January 2027, 20:30 (owner, 2026-12-24). It calls itself part 4, so it must go out after Sentul (13 January 2027).
SERIES: How KL got its names. 1 Bangsar, 2 Brickfields, 3 Sentul, 4 Ampang. Same voice, same "... are gone, the name stayed", a series tag top left on the hook.
OUTPUT: HyperFrames 1080x1920, 30 fps, 34.9 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Red #E4512B, blue #3B6FB5, mustard #EFB136, teal #5FA8A0, forest green, leaf green, pale blue, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   A wall of planks, a worried fish, corks, a finger, a tin can with eyes. No real person, no faces on the miners: they are straw hats from above and plain paper shapes from behind, in every colour of the palette.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
        The word AMPANG has its own layer from 25.8 to 31.6 s: the wall falls and the condos rise behind it, and it does not move.
        The scene about the deaths (12.1 to 15.3 s) has no bounce, no jolt and no joke.
SHOTS:  the leaking wall 0.0 | 87 men 3.7 | two rivers, the jungle 8.6 | within a month 12.1 | they found it 15.3 | water, dams, EMPANGAN 17.7
        the name stayed 26.2 | comment 28.6 | the wall again, from the traffic 31.3
BANNED: gradients, glow, glass cards, a presenter's face, project names or prices on screen, any joke about the men or how they spoke, "this is how Kuala Lumpur began".
QA:     frame 0 reads "THERE'S A RIVER BEHIND THIS WORD." and the last frame matches it. Logo top right for the whole film (owner's rule).
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
