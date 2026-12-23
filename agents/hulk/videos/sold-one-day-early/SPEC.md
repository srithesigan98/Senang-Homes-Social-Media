GOAL:   Someone thinking of selling checks the date they signed, and comments TAX.
OUTPUT: HyperFrames 1080x1920, 30 fps, 24.2 s = 726 frames. The voice is the clock (tools/build.py START, assets/vo/*.words.json).
LOOK:   One printed comic page, 3 x 4 panels; the camera moves from panel to panel. Picked by the owner on 2026-12-23 (style 1, "Comic book").
        INK #141414 on every outline, 11 px. Flat colour plus 30-degree halftone dots, never a gradient. Two-tone sunburst behind each panel.
        Orange #FF8A3C, yellow #FFD23F, cyan #36C5E0, green #43D18F, red #D6241F for the bad number, green #0A7D3C for zero.
        Bangers for lettering (84 to 300 px), Comic Neue Bold for captions (52 px) and small print (30 px or more).
CAST:   Him (yellow shirt) and his neighbour (red shirt). Five faces: shock, smug, happy, worry, cry (tools/art.py).
MOTION: Slams, shakes and sunbursts move on twos (15 poses a second); camera whips 0.26 to 0.30 s; a face change is squash, swap, stretch, settle.
SHOTS:  1 hook 0.0 | 2 same condo 1.5 | 3 a day later 4.5 | 4 RM13,500 vs zero, WHY?! 6.2 | 5 year 5, 15% 8.4 | 6 year 6, 0% 11.3
        7 keys or signing? 13.6 | 8 not the keys 15.4 | 9 the signing day 17.1 | 10 building years 18.4 | 11 comment TAX 20.3 | whole page, back to panel 1 22.9
BANNED: gradients, glow, glass cards, thin lines, text over a mouth, real listing prices, anything that looks like a TV-tax-office scare.
QA:     frame 0 shows the face and "HE SOLD 1 DAY EARLY!"; the last frame is panel 1 in the same framing; no caption over a face.
        The logo sits top right for the whole film (owner's rule for every video).
Rebuild: tools/tts.py + tools/align.py (voice), tools/build.py (panels, captions, index), then render. tools/art.py is the comic drawing kit.
