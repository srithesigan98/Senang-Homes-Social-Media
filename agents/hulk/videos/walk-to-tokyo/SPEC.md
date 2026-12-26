GOAL:   Someone scrolling stops for "You can walk to Tokyo from this condo. In slippers.", laughs, and remembers one thing: this condo is about 420 metres from KL Sentral.
OUTPUT: HyperFrames 1080x1920, 30 fps, 40.7 s = 1221 frames. Voice is the clock (tools/build.py START). Music: 20 bars.
LOOK:   Paper collage, Vox style. Newsprint dots, hand-cut cream edges, torn Anton labels, Libre Franklin Bold captions. One thing to follow: two pink bunny slippers.
        One long strip of paper from the front door to Tokyo; the camera only ever travels right until we land.
MOTION: Cut-outs on twos (12 poses a second), camera smooth at 30. Two torn-paper wipes, everything else is one move into the next.
STAGE:  assets/lib/stage.js; everything is a pure function of t. sfx.py and build_cues.py read their cues from there.
SOUND:  A melodica that likes walking. Squeaky slippers, a tape measure, a jet, three polite gasps and a dog. All original apart from a few paper sounds.
LOOPS:  "Shoes?" The camera falls to the slippers, which is frame 0.
BANNED: RM prices on screen, walking minutes, "covered all the way", "no umbrella", rental returns, short stays, a promised view, airline names or colours, real people, glow, text in the right 100 px or below y 1550.
QA:     frame 0 has the hook, the slippers and the logo; frame 1220 runs into frame 0; exactly 1,434 windows (stage.js stops if not); the small print is on every frame; the picture says "Artist's impression".
