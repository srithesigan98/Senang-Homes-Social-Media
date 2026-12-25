GOAL:   A KL buyer who knows the drill, the karaoke and the marbles stops for "What if nobody lived next door?", laughs, and learns that 6 Kapas has one home on each floor.
OUTPUT: HyperFrames 1080x1920, 30 fps, 38.1 s = 1143 frames. Voice is the clock (tools/build.py START). Music: 24 bars of three, 1.5875 s each.
LOOK:   Paper collage, Vox style. One floor of a condo as a paper box with the lid off, teal, ink and pale blue paper skies, newsprint dots in every cut-out, hand-cut cream edge,
        torn Anton labels 84 to 206 px, Libre Franklin Bold captions 50 px. A black-and-white hand in a red paper sleeve does the removing.
MOTION: Lifted out, flicked away, crumpled: a different end for each neighbour. Cut-outs on twos (12 poses a second), camera smooth at 30.
STAGE:  assets/lib/stage.js; everything is a pure function of t. All cues sit in `Q`; sfx.py and build_cues.py read them from there.
SOUND:  Every neighbour is a layer of the music. The drum leaves with the drill, the tune with the karaoke, the tuba with the furniture. Bar 21 is silent: "listen".
LOOPS:  Cotton in her ears from frame 0, explained at 0:27. The last line asks the first line.
BANNED: RM prices on screen, "silent" or "soundproof", rental returns, short stays, a promised view, pets, real people, glow, text in the right 100 px or below y 1550.
QA:     frame 0 has the hook and the logo; frame 1142 runs into frame 0; "Not a promise of silence" on every frame; the picture says "Artist's impression"; 10 + 9 = 19 storeys in the model.
