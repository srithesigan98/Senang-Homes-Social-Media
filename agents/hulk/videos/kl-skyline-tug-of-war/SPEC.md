GOAL:   A buyer learns that homes now outnumber offices and hotels among KL's skyscrapers, and checks what is planned next door before paying for a view.
STATUS: Built, queued for 14 Jan 2027 (`instagram: trial`): a trial reel on Instagram, a normal post elsewhere. The main version is `../kl-skyline-planet`, 10 Jan.
OUTPUT: HyperFrames 1080x1920, 30 fps, 28.5 s. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   Paper collage, Vox style (owner's standing choice). Newsprint-dot cut-outs with a scissor edge and a soft shadow, on coloured craft paper.
        Blue is offices and hotels, red is homes, forest green is the flag. The sky turns from blue to mustard when homes win.
        Red #E4512B, blue #3B6FB5, mustard #EFB136, teal #5FA8A0, forest green, cream #FBF6EA, ink #1D2023.
        Anton for headlines, Caveat Brush for the last note, Libre Franklin Bold for captions (50 px) and small print (25 px).
CAST:   Team Work: briefcase, hotel bell. Team Home: rice cooker, sofa, lamp. No real person, no face.
COUNT:  One small tower on the hill is one real tower, and one mark on the ruler is one step of the flag. Both come from tools/counts.json, year by year.
        The book holds exactly 178 towers. The 22 of 2023 are 14 homes, 5 mixed, 3 offices and hotels.
MOTION: Cut-outs hold 12 poses a second, like stop-motion; the camera runs smooth at 30 fps. Hands follow the rope by angle (tools/motion.js hold).
SHOTS:  hook 0.0 | 25 to 1 3.3 | the book, 178 6.1 | the years run, 2000 to 2022 8.7 | freeze 12.5 | 2023 14.25 | today 17.6
        the window 20.3 | both teams wave 23.9 | back to the hook 27.3
MUSIC:  tools/music.py: 14 bars in 28.5 s, so bar 8 lands on "2023". D minor before, F major after.
BANNED: gradients, glow, glass cards, a presenter's face, project names, prices, copies of real buildings, web photos.
QA:     frame 0 reads "OFFICES OR HOMES?" mid-pull; the last frame matches it. Logo top right for the whole film (owner's rule).
        The small print shows for as long as the figures do (3.7 to 20.4 s).
Rebuild: tools/tts.py, tools/align.py (voice), tools/music.py, then tools/build.py (scenes, captions, index), then render. tools/props/ made the cut-outs.
