# How the cut-outs were made
1. `node shoot.cjs props.html props_jobs.json` and `node shoot.cjs hand.html hand_jobs.json` photograph the 3D props and hands (transparent PNGs in `out/`).
   Needs three.js 0.170 (`three.module.js`, `jsm/`), `Overpass.woff2`, and `left.glb` / `right.glb` from @webxr-input-profiles/assets next to the HTML files. They are not kept in this repo.
2. `cut.py` cuts the two garments out of the Smithsonian photos (ids in the script; `museum_search.py` found them).
3. `prep.py <out>` and `prep2.py <out>` print everything as newsprint dots, add the scissor edge and shadow, and make the paper sheets, grain and lift doors.
The scripts point at the scratch folder they were run in: change `S` first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
