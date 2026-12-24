# How the cut-outs were made
1. `node shoot.cjs props.html props_jobs.json` photographs the 3D props as transparent PNGs; `node shoot.cjs hand.html hand_jobs.json` does the hands. `shoot.cjs` and `hand.html` are in `videos/your-floor-your-interest/tools/props/`.
2. `node stamp.cjs <Anton.woff2>` draws the RM500 stamp.
3. `cut4.py` cuts the dress and the blouse out of the Smithsonian photos (it reuses `cut3.py` from the RM600K video).
4. `prep4.py <out> a|b|c|d` prints everything as newsprint dots with colour accents, and adds the scissor edge and shadow (it reuses `prep3.py` from the RM600K video).
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
