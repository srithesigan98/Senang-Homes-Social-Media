GOAL:   Someone scrolling stops for a capybara who hands in his notice at a Japanese hot spring, laughs at "he's soup", and remembers one thing: there's an onsen planned in a TRX tower, Beverly Residence.
OUTPUT: HyperFrames 1080x1920, 30 fps, 43.2 s = 1296 frames. Voice is the clock (tools/build.py START). Music: 22 bars.
LOOK:   Paper collage, Vox style. Newsprint dots, hand-cut cream edges, torn Anton labels, Libre Franklin Bold captions. One thing to follow: the capybara with a yuzu on his head, whose face never changes until the ice bath.
MOTION: Cut-outs on twos (12 poses a second), camera smooth at 30. Three torn-paper wipes. The tower has one floor that slides out like a drawer, and the camera flies in.
STAGE:  assets/lib/stage.js; everything is a pure function of t. sfx.py and build_cues.py read their cues from there.
SOUND:  A koto and a bamboo knock at the hot spring, a walking bass and a melodica for Kuala Lumpur. Bubbles, a snort, ice, a sizzle, a salt shaker, a bucket. All original apart from a few paper sounds.
LOOPS:  "Where did he go?" and "This capybara just quit Japan."
BANNED: RM prices on screen, the floor the onsen is on, a view, a promised completion date, returns, short stays, "quality score", other brands' logos, real zoo names on screen, glow, text in the right 100 px or below y 1550.
QA:     frame 0 has the hook, the capybara and the logo; frame 1295 runs into frame 0; the small print is on every frame; the tower picture says "Artist's impression".
