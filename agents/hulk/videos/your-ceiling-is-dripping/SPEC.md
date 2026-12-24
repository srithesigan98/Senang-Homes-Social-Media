GOAL:   Viewers learn what the law says about a dripping ceiling and what to do first, save it, watch the hook again, and follow Senang Homes.
STATUS: Rendered 24 Dec 2026. Scheduled for Thursday 28 January 2027, 20:30 MYT.
OUTPUT: HyperFrames 1080x1920, 30 fps, 32.75 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   A detective in a tan suit whose head is a bucket and whose hat is its lid; a front door with eyes; a pipe with eyes. No neighbour is shown as a person, so nobody is blamed.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
SHOTS:  hook 0.0 | the floor above 3.55 | line-up 5.2 | the pipe 9.85 | write in 14.9 | day 7 17.9 | on paper 20.25 | photos, bucket 24.5 | follow 27.6 | hook again 30.1
BANNED: gradients, glow, glass cards, a presenter's face, project names, prices, a copy of the real Form 28, "your neighbour must pay" wording.
QA:     frame 0 and the last frame show the same pose. Logo top right for the whole film (owner's rule). Ends on "Follow Senang Homes for more info" (owner's rule), then the loop.
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs and the drips.
