# How the cut-outs were made
1. `node shoot.cjs props8.html p8.json out8` photographs the 3D props (bricks, huts, kiln, oil lamp, spade, clock-tower building) as transparent PNGs. `shoot.cjs` is in `videos/your-floor-your-interest/tools/props/`; this version takes the output folder as a third argument.
2. `prep8.py <out> b|h|k|w` prints them as newsprint dots with a scissor edge and shadow. It reuses `prep3.py` from the RM600K video.
3. The coats, hats, hands, flames, smoke, plot of land and condo facades come from the Bangsar and candles videos. `dolls.json` holds the shoulder points of the coats, which `tools/build.py` reads.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
