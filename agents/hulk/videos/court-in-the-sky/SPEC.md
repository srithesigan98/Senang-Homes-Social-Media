GOAL:   A KL buyer stops for a pickleball court hanging in the sky with nothing under it, then watches the plot, the walk to the mall and MRT, and the tower arrive beneath it.
OUTPUT: HyperFrames 1080x1920, 30 fps, 33.0 s = 990 frames. Voice is the clock (tools/build.py VO). Music: 15 bars of four; two beats = 1.1 s = one hit of the rally.
LOOK:   Architect's scale model, clean. White city, one graphite tower with bronze slabs, one teal court. Overcast daylight, soft shadows, shallow focus. Jost Medium and Regular, graphite #23282D and bronze #8A5F33.
MOTION: One unbroken camera move, always turning around its subject; it ends where it starts. No cuts.
STAGE:  assets/lib/path.js (camera, rally, ball, floors, tray) and assets/lib/model.js (the model); both are pure functions of t. The labels use the same camera.
SOUND:  The rally keeps the beat. The ball is missed, the band stops; it lands, the band comes back. All original, except the piano samples.
LOOPS:  Hook: what holds the court up? Close at 0:17, when the top floor clicks in under it. Last line: "So. Whose serve is it?" and the tower drops away.
BANNED: RM prices on screen, returns or rent, short stays, a promised view, "only freehold", a completion promise beyond "expected Q2 2032", a floor number for the ice bath, real people, text in the right 100 px or below y 1550.
QA:     frame 0 has the hook and the logo; frame 989 runs into frame 0; the counter stops on 53; "about" stands next to both distances; "Not built yet" is up from the name to the end; the small print is on every frame.
