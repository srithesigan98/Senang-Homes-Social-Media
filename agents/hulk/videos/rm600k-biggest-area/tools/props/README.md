# How the cut-outs were made
1. `node shoot.cjs home.html rooms_small.json` (then `rooms_large.json`, `props_jobs.json`) photographs the 3D floors and props as transparent PNGs. `shoot.cjs`, the hands and what they need are in `videos/your-floor-your-interest/tools/props/`.
2. `cut3.py` cuts the coat and the child's smock out of the Smithsonian photos (ids in the script). The denim jacket comes from the floor video.
3. `prep3.py <out> rooms|props|cloth|paper` prints everything as newsprint dots with colour accents, and adds the scissor edge and shadow. It imports `prep.py` from the floor video.
The floors are 6.28, 7.34, 8.89 and 9.87 m square (425, 580, 850 and 1,050 sq ft), all at 100 px to the metre, so they compare truly.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
