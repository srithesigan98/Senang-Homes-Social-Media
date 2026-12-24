# How the cut-outs were made
1. `node shoot.cjs props7.html p7.json` photographs the 3D props (cake, candle, hat, plot of land, stopwatch, doors, match, paddles) as transparent PNGs. `shoot.cjs` is in `videos/your-floor-your-interest/tools/props/`.
2. `node digits.cjs <Anton.woff2> <out>` writes the ten digits that `prep7.py` turns into number candles.
3. `prep7.py <out> c|n|f|r` places the 99 candles on the cake (20 out, four flicker poses), and prints everything as newsprint dots with a scissor edge and shadow. It reuses `prep3.py` from the RM600K video.
4. `dolls7.py <out>` cuts the green coat into a body and two sleeves. `dolls.json` holds the shoulder points of all three garments, which `tools/build.py` reads.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
