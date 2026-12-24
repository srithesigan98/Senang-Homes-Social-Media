# How the cut-outs were made
1. `node shoot.cjs props6.html p6.json` photographs the 3D props (purse, bank, calculator, discs) as transparent PNGs. `shoot.cjs` is in `videos/your-floor-your-interest/tools/props/`.
2. `cut6.py` cuts the coat and the blouse out of the Smithsonian photos (it reuses `cut3.py` from the RM600K video).
3. `prep6.py <out> p` prints the props as newsprint dots and adds the scissor edge and shadow (it reuses `prep3.py` from the RM600K video).
4. `dolls.py <out>` cuts the two garments into a body and two sleeves that turn at the shoulder, and writes `dolls.json`, which `tools/build.py` reads.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
