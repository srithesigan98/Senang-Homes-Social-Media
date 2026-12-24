# How the cut-outs were made
1. `node shoot.cjs props10.html p10.json out10` photographs the 3D props (plank wall, straw hats, boats, tin can, mining pan, cork, mosquito, cars) as transparent PNGs. `shoot.cjs` is in `videos/your-floor-your-interest/tools/props/`; this version takes the output folder as a third argument.
2. `prep10.py <out> d|h|b|c|a` prints them as newsprint dots with a scissor edge and shadow. It reuses `prep3.py` from the RM600K video.
3. The trees come from the Bangsar video, the hands and condo facades from the Brickfields video. The fish, the waves, the jets of water and the men are cut from coloured paper in `tools/build.py`.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
