# How the cut-outs were made
1. `node shoot.cjs props12.html p12.json` photographs the props as transparent PNGs. `shoot.cjs` is in `videos/your-floor-your-interest/tools/props/`; next to it go `three.module.js`, Three's `examples/jsm` as `jsm/`, and Ma Shan Zheng as `msz.woff2`.
2. `print12.py <raw PNGs> <out>` prints them as newsprint dots with a scissor edge and shadow. It reuses `prep.py` (`racetrack-under-klcc`) and `prep3.py` (`rm600k-biggest-area`).
3. `gong.py <out.wav>` makes the gong.
The finished pictures are in `assets/img/`, so none of this is needed to re-render.
