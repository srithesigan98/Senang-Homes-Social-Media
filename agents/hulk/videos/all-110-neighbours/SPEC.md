GOAL:   Someone who is tired of big condos stops for a wall of 110 waving doors, laughs at the sum (1 h 50 min against nearly 17 hours) and remembers one thing: this Bangsar tower has only 111 homes.
OUTPUT: HyperFrames 1080x1920, 30 fps, 37.2 s = 1116 frames. Voice is the clock (tools/build.py START). Music: 18 bars.
LOOK:   Paper collage, Vox style. Newsprint dots, hand-cut cream edges, torn Anton labels, Libre Franklin Bold captions. One colour for you: the yellow door.
        A black-and-white hand in a red paper sleeve moves the buildings.
MOTION: Cut-outs on twos (12 poses a second), camera smooth at 30. Two torn-paper wipes, everything else is one move into the next.
STAGE:  assets/lib/stage.js; everything is a pure function of t. sfx.py and build_cues.py read their cues from there.
SOUND:  Whistled tune over a ukulele. Doors, a cat, a train, one hammer. All original apart from a few paper sounds.
LOOPS:  Door 111 opens on the wall of doors, which is frame 0.
BANNED: RM prices on screen, "exclusive" or "only X left", rental returns, short stays, a promised view, walking minutes, real people, why it is called One Eleven, glow, text in the right 100 px or below y 1550.
QA:     frame 0 has the hook and the logo; frame 1115 runs into frame 0; 110 faces on the wall, 111 doors on the tower; the small print is on every frame; the picture says "Artist's impression".
