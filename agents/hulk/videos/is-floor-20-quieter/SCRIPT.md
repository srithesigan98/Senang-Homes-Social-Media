# You bought floor 20 for the quiet

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 19 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

36 s (18 bars of music), loops into its first frame.

**The cast: two sounds.** Vroom is red and spiky, hum is round and blue. The motorbike sits on the sofa in frame 0, twenty floors up.

- **Hook (0-2 s):** "You bought floor 20 for the quiet. The motorbike came too." On screen from frame 0: FLOOR 20, FOR THE QUIET?
- **Open loop:** how did a motorbike get up here?
- **Second loop:** so which floor is the loudest?
- **Close:** higher up it is a different sound, not silence: less vroom, more hum
- **What the buyer takes away:** go at six in the evening, open the window, say nothing for one minute
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You bought floor twenty for the quiet. The motorbike came too. | FLOOR 20, FOR THE QUIET? THE MOTORBIKE CAME TOO | The goose on a sofa next to a revving motorbike. Six flats below look up |
| vo02 | Sound doesn't take the lift. It just flies. | SOUND DOESN'T TAKE THE LIFT, IT JUST FLIES | A sound turns away from the lift, grows wings and goes up the outside |
| vo03 | Down low, walls and trees stand in its way. Go higher, and nothing does. | DOWN LOW, THINGS BLOCK IT, UP HIGH, NOTHING DOES | Sounds bump into a wall at street level, others fly straight to the top floors |
| vo04 | In one study of two towers, the loudest floors were the third, and the sixth. | ONE STUDY, TWO TOWERS, THE LOUDEST FLOORS | Two towers with a bar for each floor. Third lights up, then the sixth |
| vo05 | Above that, it fades. But now you hear more roads. Far, far away. | ABOVE THAT, IT FADES, BUT YOU HEAR MORE ROADS | From a balcony the near sound shrinks, more roads appear, many small hums come up |
| vo06 | So floor twenty isn't silent. It's a different sound. Less vroom. More hum. | FLOOR 20 ISN'T SILENT, A DIFFERENT SOUND, LESS VROOM MORE HUM | A mixing desk: vroom goes down, hum goes up |
| vo07 | So don't trust the floor number. Trust your ears. | DON'T TRUST THE NUMBER, TRUST YOUR EARS | The lift button 20 gets a cross, the goose borrows a pair of ears |
| vo08 | Go at six in the evening. Open the window, and say nothing for one minute. | GO AT 6 IN THE EVENING, OPEN THE WINDOW, SAY NOTHING FOR 1 MINUTE | A window opens on the sunset, a stopwatch counts, the music all but stops |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The motorbike, the far-off traffic and the spring come from `tools/sfx.py`; no recorded sound is used.

## Where each claim comes from

| Claim | Source |
|---|---|
| Two towers: in one the noise peaked on the 3rd floor, in the other on the 6th, then went down | Chouksey and others, 2024, Varanasi, India, [Measurement and prediction of road traffic noise at different floor levels of buildings in a mid-sized Indian city](https://structurae.net/en/literature/journal-article/measurement-and-prediction-of-road-traffic-noise-at-different-floor-levels-of-buildings-in-a-mid-sized-indian-city), search results, **not opened** |
| High floors hear less of the road below and more of many roads around | a 39-storey study, [Influence of traffic noise from local and surrounding areas on high-rise buildings](https://eld.bl.uk/catalog/100104089858_0x000001), 2020, search results, **not opened** |
| Walls and trees shield low floors | walls: ordinary noise-barrier physics. Trees block far less sound than a wall; the film says both "stand in its way" and gives no figure |

**On screen for honesty:** "Varanasi, India, 2024. Other studies differ."
**Studies that differ:** one in Hong Kong found the noise falling steadily with height, one in [Guangzhou](https://mdpi-res.com/d_attachment/buildings/buildings-16-00883/article_deploy/buildings-16-00883.pdf?version=1771831872) found no fall at all. No floor-by-floor study from Malaysia was found.
**The bars are a drawing,** not measured values. The gap between the loudest floor and its neighbours in the study is small.
**Not claimed:** that floor 3 or 6 is the loudest in your building, or that a high floor is a bad buy.
**Weakest fact:** the study was read through search results only.
