# How the cut-outs were made
1. `node shoot.cjs props.html props.json` photographs the 3D heads as transparent PNGs. `node flat.cjs` draws the suit, the towers and the rope.
2. `print.py <folder with those PNGs>` prints them as newsprint dots, adds the scissor edge and shadow, cuts the clothes into paper-doll parts and writes `dolls.json`, which `tools/build.py` reads.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
