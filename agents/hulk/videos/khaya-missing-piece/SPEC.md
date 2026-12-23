GOAL:   A Bangsar buyer feels Khaya's curve is there for them, trusts the value claim, and comments KHAYA.
OUTPUT: HyperFrames 1080x1920, 30 fps, 38.0 s = 1140 frames. Voice is the clock (tools/build.py START).
LOOK:   Cut-paper diorama. Marigold #F5B82E sky, forest #183E35, coral #E4472B (scissors' work and key words only), card #FBF7EE cut edges.
        Archivo Black strips 50 to 300 px, Outfit SemiBold captions 46 px, Caveat 700 for handwriting. Fibre grain on every surface, one warm key light, real shadows.
MOTION: Paper moves on twos (12 fps), camera stays smooth at 30. Strips land in 3 poses (0.25 s) and flick off in 2.
SETS:   A Khaya + KL skyline + LRT; B neighbour's kitchen; D price bars; K kitchen; V sunset terrace (all in assets/lib/stage.js).
BANNED: dark void, glow, particles, RM prices on screen, "cheapest", guaranteed returns, text outside the 120..888 x 288..1248 safe area.
QA:     frame 0 has the hook; frame 37.95 matches frame 0; bars 1 : 0.886 from a zero base.
Rebuild: tools/prints.py (photos), tools/tts.py + tools/align.py (voice), tools/build.py (captions + index), then render.
