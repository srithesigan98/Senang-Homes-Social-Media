# How the cut-outs were made
1. `bucket.py` cuts the bucket out of the museum photo.
2. `prepC.py <out> <skyline img folder>` prints the bucket, the suit, the pipe, the drop, the broom and the phone as newsprint dots with a scissor edge and shadow. It needs `prep.py`, which is in `videos/racetrack-under-klcc/tools/props/`.
3. The doors and the magnifying glass come from the "Who blew out 20 candles" video, the hat and hands from the Brickfields video. `dolls.json` holds the shoulder points, which `tools/build.py` reads.
The scripts point at the scratch folder they were run in: change the paths first. The finished pictures are in `assets/img/`, so none of this is needed to re-render.
