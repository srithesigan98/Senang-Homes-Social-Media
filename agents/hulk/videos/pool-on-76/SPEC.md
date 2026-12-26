GOAL:   Anyone in KL who likes a pool stops for "This pool is 76 metres long. And it's on level 76", watches an Olympic pool lose the race, and comments SWIM to learn which building it is.
OUTPUT: HyperFrames 1080x1920, 30 fps, 33.3 s = 999 frames. Voice is the clock (tools/build.py VO). Music: 16 bars of four at 115 BPM.
LOOK:   Architect's model, clean and professional. White city that does not exist (seeded, no map), dark glass towers, bronze edges, one coral accent for whatever is being measured. Jost, plain English.
MOTION: One unbroken camera move (assets/lib/path.js). Things rise, stack and slide apart; nothing pops in.
STAGE:  assets/lib/path.js holds the camera and every cue; assets/lib/model.js draws it; frames are made by tools/render_model.js (14 renders averaged per frame), then the words go over the video.
SOUND:  A small bossa. It stops at "So what holds it up?", climbs with the floors and lands on the click. All original, except the piano samples.
LOOPS:  "Ready? Go." The swimmer dives in and lands in frame 0.
BANNED: the project's name, the developer's name, logo, website or pictures, a map, a pin or a place more exact than Kuala Lumpur, RM prices, rebates, returns, a finish year, "tallest", "highest", "longest", short stays, a promised view.
QA:     frame 0 has the hook and the logo; frame 998 runs into frame 0; "Indicative model" is on every frame; "Under construction" is on screen while the towers stand finished.
