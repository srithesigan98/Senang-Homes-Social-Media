GOAL:   Viewers learn that floor 16 is as many steps as Batu Caves, try the fire door at their next viewing, and comment BATU for the homes on that side of KL.
STATUS: Rendered 25 Dec 2026. Scheduled for Friday 22 January 2027, 20:30 MYT, which is Thaipusam (owner, 2026-12-25).
OUTPUT: HyperFrames 1080x1920, 30 fps, 43.2 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-25: "got paper cut style vox"). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Red #E4512B, blue #3B6FB5, mustard #EFB136, teal #5FA8A0, navy, pale blue, cream #FBF6EA, ink #1D2023; the stairs have 16 bands in eight colours, 17 steps each.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   A macaque (paper body, moving paper eyes and mouth), a giant paper hand, plain paper pawns in warm colours for the people on the hill.
RESPECT: The Thaipusam scenes (6.6 s and 39.1 s) have no monkey, no joke and no drums. The Murugan statue, the temple, kavadi and devotees' rites are left out on purpose. The music borrows no devotional tune.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
SHOTS:  hook 0.0 | the real one, 272 steps 2.7 | Thaipusam since 1892 6.6 | one step, 18 cm 10.6 | one floor, 17 steps 15.3 | 16 floors, 272 18.2
        the fire staircase 21.8 | check 1, the door 26.0 | check 2, the stairs 30.0 | the train 31.7 | comment 35.3 | a blessed Thaipusam 39.1 | back to the hook 42.2
BANNED: gradients, glow, glass cards, a presenter's face, project names or prices on screen, any joke about devotees, kavadi or deities.
QA:     frame 0 reads "THERE'S A BATU CAVES INSIDE YOUR CONDO" and the last frame matches it. Logo top right for the whole film (owner's rule).
Rebuild: tools/tts.py, tools/align.py (voice), tools/music.py (music), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
