GOAL:   Viewers learn that horses raced where the Twin Towers stand, watch the hook again, and comment HORSE for the nine projects around the city centre.
STATUS: Rendered 24 Dec 2026. Scheduled for Wednesday 27 January 2027, 20:30 MYT (owner, 2026-12-24).
OUTPUT: HyperFrames 1080x1920, 30 fps, 35.95 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner, 2026-12-23). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Anton for headlines, Caveat Brush for marker notes, Libre Franklin Bold for captions (50 px) and small print (28 px).
CAST:   One bay horse and rider in three coat colours, from ten real Muybridge photos; the Twin Towers with eyes; a crowd of plain paper shapes. No real person is named or drawn.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the gallop runs through Muybridge's ten frames; the camera runs smooth at 30 fps. Scenes change by a torn sheet sliding over the last one.
SHOTS:  hook 0.0 | 1896 2.9 | 100 acres 5.7 | the last race 12.95 | moving day 16.7 | digging, towers 19.8 | the address stayed 24.55 | race card 27.0 | comment 29.5 | hook again 32.5
BANNED: gradients, glow, glass cards, a presenter's face, project names or prices on screen, betting words or odds, any reason for the club's move.
QA:     frame 0 and the last frame show the same picture and small print; only the horse's stride and the paper grain differ. Logo top right for the whole film (owner's rule).
Rebuild: tools/tts.py, tools/align.py (voice), then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs and the hooves.
