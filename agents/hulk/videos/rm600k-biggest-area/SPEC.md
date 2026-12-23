GOAL:   Someone with RM600K learns that the area decides the size they get, and comments SPACE.
OUTPUT: HyperFrames 1080x1920, 30 fps, 27.75 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23: every video after the comic). Newsprint-dot cut-outs with a scissor edge and a soft shadow,
        on coloured craft paper. Each place has its own sheet: teal KLCC, cream Bangsar, sky Bukit Jalil, kraft Mont Kiara, sky again for the tie.
        Red #E4512B, teal #5FA8A0, mustard #EFB136, blue #3B6FB5, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   The buyer (denim jacket, tape measure for a head), a partner (long coat, lampshade), a child (smock, beach ball). Museum clothing photos. No real person, no face.
SCALE:  1 metre = 69 px in every floor: 6.3, 7.3, 8.9 and 9.9 m square. The tape along the front edge is numbered in metres. Layouts are drawn for this video, not real plans.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
SHOTS:  hook, buyer in a cardboard house 0.0 | map, six pins 1.7 | KLCC area 425 4.7 | Bangsar 580 9.1 | Bukit Jalil 850 11.5 | Mont Kiara nothing 14.3
        number one? 16.6 | tie at 1,050 18.0 | compare, comment SPACE 23.8 | back to the cardboard house 26.7
BANNED: gradients, glow, glass cards, a presenter's face, project names, project prices, banknotes, the real KLCC towers.
QA:     frame 0 reads "RM600K HOW BIG?" with the buyer squeezed in the house; the last frame matches it.
        Logo top right for the whole film (owner's rule). The small print shows from the first floor to the last.
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
