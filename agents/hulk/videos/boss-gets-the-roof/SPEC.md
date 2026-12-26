GOAL:   Someone scrolling stops for a two-kilo Chihuahua who owns the best view in a condo, laughs, and remembers one thing: Talisa has a pet-friendly park on its roof.
OUTPUT: HyperFrames 1080x1920, 30 fps, 39.6 s = 1188 frames. Voice is the clock (tools/build.py START). Music: 20 bars.
LOOK:   Paper collage, Vox style. Newsprint dots, hand-cut cream edges, torn Anton labels, Libre Franklin Bold captions. One thing to follow: Boss, always the smallest thing in the picture with the biggest ears.
MOTION: Cut-outs on twos (12 poses a second), camera smooth at 30. Four torn-paper wipes; the roof, the tower and the pool are one model, so the camera can fall 57 floors in one move.
STAGE:  assets/lib/stage.js; everything is a pure function of t. sfx.py and build_cues.py read their cues from there.
SOUND:  A low clarinet that walks as if it owned the place. Tiny claws, a tiny bark, a park that lands with a thump, a beard that creaks. All original apart from a few paper sounds.
LOOPS:  "Because..." and "The best view in this condo belongs to him."
BANNED: RM prices on screen, "tallest", a view promised to a buyer, unit counts, LRT distances, returns, short stays, "all pets welcome", dogs in or near the pool, council logos, real people, glow, text in the right 100 px or below y 1550.
QA:     frame 0 has the hook, Boss and the logo; frame 1187 runs into frame 0; the small print is on every frame; the picture says "Artist's impression".
