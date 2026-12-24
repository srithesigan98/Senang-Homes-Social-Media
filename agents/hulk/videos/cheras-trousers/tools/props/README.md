# How the cut-outs were made
1. `node shoot.cjs props11.html p11.json out11` photographs the 3D props (trousers in eight running poses and standing, rice sack, logs, tree slice, paddy, shophouses) as transparent PNGs. `shoot.cjs` is in `videos/your-floor-your-interest/tools/props/`; this version takes the output folder as a third argument.
2. `prep11.py <out> t|k|s|n|p|S` prints them as newsprint dots with a scissor edge and shadow, darkens the shophouses for the night (`n`, run it once only) and makes the navy paper (`p`). It reuses `prep3.py` from the RM600K video.
3. The hats come from the Ampang video, the trees from the Bangsar video. The men, the river, the moon and the dust are cut from coloured paper in `tools/build.py`.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
