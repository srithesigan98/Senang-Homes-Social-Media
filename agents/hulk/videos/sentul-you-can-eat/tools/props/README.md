# How the cut-outs were made
1. `node shoot.cjs props9.html p9.json out9` photographs the 3D props (fruit, cut fruit, engine, sheds, rocks) as transparent PNGs. `shoot.cjs` is in `videos/your-floor-your-interest/tools/props/`; this version takes the output folder as a third argument.
2. `prep9.py <out> s|l|w` prints them as newsprint dots with a scissor edge and shadow. It reuses `prep3.py` from the RM600K video.
3. The trees come from the Bangsar video; the coats, hat, hands and condo facades from the Brickfields video. `dolls.json` holds the shoulder points of the coats, which `tools/build.py` reads.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
