GOAL:   A first-home buyer learns that the signing date and the land title decide their stamp duty, and comments FIRSTHOME.
STATUS: on the calendar for 4 May 2027; the owner approved the date on 2 Jan 2027. Exemption orders gazetted 30 Dec 2026 and checked (see SCRIPT.md).
OUTPUT: HyperFrames 1080x1920, 30 fps, 30.0 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23: every video after the comic). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Mustard is December, blue is January; the hook tears one against the other. Red #E4512B, teal #5FA8A0, mustard #EFB136, blue #3B6FB5, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   December buyer (museum dress, DEC 31 calendar for a head), January buyer (museum blouse, JAN 1 calendar), a lawyer (coat, magnifying glass). No real person, no face.
COUNT:  One paper stamp = RM500. 24 stamps in December; in January 18 tear off, 3 are cut, 3 stay. Each total matches the stamps left on its sheet.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
SHOTS:  hook, tug of war 0.0 | same home, two dates 1.7 | December, 24 stamps 7.3 | January, 3 stamps 10.1 | the catch 15.8 | who gets it 17.2
        the title 21.4 | comment FIRSTHOME 26.1 | back to the tug of war 29.1
BANNED: gradients, glow, glass cards, a presenter's face, project names, project prices, banknotes, copies of real revenue stamps or government forms, "wait to buy".
QA:     frame 0 reads "DEC OR JAN? RM10,500 APART" with both buyers pulling; the last frame matches it.
        Logo top right for the whole film (owner's rule). The small print shows while the figures show.
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
