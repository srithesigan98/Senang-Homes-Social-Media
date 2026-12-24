GOAL:   Someone choosing a new condo unit learns that the floor changes the interest paid before the keys, and comments FLOOR.
OUTPUT: HyperFrames 1080x1920, 30 fps, 28.25 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23: every video after the comic). Black-and-white newsprint-dot cut-outs with a scissor edge
        and a soft shadow, on coloured craft paper with torn strips, tape and marker rings.
        Red #E4512B = floor 3, teal #5FA8A0 = floor 38, mustard #EFB136 = the extra money, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for marker notes, Special Elite on the bill, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   Buyer 3 (dress) and buyer 38 (denim jacket): a museum photo of a garment with a lift button for a head. No real person, no face.
MOTION: Two clocks. Cut-outs hold 12 poses a second, like stop-motion; the camera and lift doors run smooth at 30 fps. Paper grain changes 8 times a second.
SHOTS:  hook, two lift buttons 0.0 | same price, same loan, RM9,100 more 1.9 | the bank pays in stages 7.2 | WHY? 11.1 | floor 3 billed first 12.8
        both receipts print, drawn to scale 17.4 | price often higher 22.7 | compare both, comment FLOOR 24.2 | back to the buttons 27.4
BANNED: gradients, glow, glass cards, a presenter's face, real listing prices, any hint that a high floor is cheaper overall.
QA:     frame 0 reads "FLOOR 3 OR FLOOR 38?" with the finger between the buttons; the last frame matches it.
        Logo top right for the whole film (owner's rule). The illustration tag shows from the first figure to the last.
Rebuild: tools/tts.py, tools/tighten.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
