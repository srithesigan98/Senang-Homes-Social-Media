# The best view can have the weakest shower

**Status: built 24 Dec 2026, not scheduled.** Waiting for the owner's date.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and `the-other-14`, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

36 s, 18 bars of music, loops into its first frame.

**One object: the water.** We fall into one drop, land in the basement, ride up the pipe, drop 30 floors, and go back up to the shower we started in.

- **Hook (0-2 s):** "The best view in the building can have the weakest shower." On screen from frame 0: "BEST VIEW, WEAKEST SHOWER"
- **Open loop:** why would the best floor get the worst water?
- **Close:** try the shower at the viewing, before you fall for the view.
- **What the buyer takes away:** on a top floor, ask if there is a booster pump, and turn the tap on.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The best view in the building can have the weakest shower. | BEST VIEW, WEAKEST SHOWER | A hornbill in a shower cap, a sunset over the city, and one drip. The neighbour below gets the same |
| vo02 | Why? Water is heavy. And it only wants to fall. | WATER IS HEAVY, a small car weighs about the same. IT WANTS TO FALL | We fall into the drip. A cube of water lands on a seesaw and throws a small car. The floor cracks and lets go |
| vo03 | So a pump pushes it up, to a tank on the roof. | PUMP IT UP, to a tank on the roof | It splashes into the basement tank. The camera rides up 30 floors with the water |
| vo04 | From there, it drops to every home below. | THEN IT DROPS | The whole tower. Water runs down and the homes light up floor by floor |
| vo05 | The longer the drop, the harder it pushes. | 10 M DOWN = 1 BAR, bar = how hard it pushes | A jet shoots out every 10 m. Each one is longer than the one above |
| vo06 | At the bottom? Thirty floors of water, all pushing. Valves have to hold it back. | THE BOTTOM? 9 BAR, 4 times a car tyre. VALVES HOLD IT BACK | The goose is flattened by a fire hose. The kingfisher turns the valve and it becomes a normal shower |
| vo07 | At the top? The tank is right above you. Hardly any drop. Hardly any push. | THE TOP? HARDLY ANY DROP. 0.3 BAR | Up again, like a lift. Three metres of drop, and one drip |
| vo08 | The fix is a booster pump, just for the top floors. | THE FIX. BOOSTER PUMP, just for the top floors | A mint-green pump rolls in along the roof. Both top showers come alive |
| vo09 | So at the viewing, try the shower, before you fall for the view. | AT THE VIEWING. SHOWER FIRST, THEN THE VIEW | The agent (goose, in a tie) points at the view. The kingfisher turns on the shower first |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The hornbill sings in the shower. The water gives up. First frame |

Small print, as on screen:

- vo01: "It can happen where a roof tank feeds the top floors and no pump helps."
- vo02: "One cubic metre of water weighs about 1,000 kg."
- vo03, vo04: "A common set-up in condos: ground tank, pump, roof tank. Some buildings do it another way."
- vo05: "Example: 30 floors of 3 m, one roof tank. Jets drawn to scale. Real tall towers split the drop into zones."
- vo06: "Example: 90 m of water, before any valve. A car tyre holds about 2.2 bar."
- vo07: "Example: a shower 3 m below the water level."
- vo08: "Usually the top three or four floors. Source: Grundfos, roof tank systems."
- vo09: "Not built yet? Ask which floors get a booster pump."

**Drawn to scale:** 30 floors, a jet every 10 m with its length equal to its pressure, and a gauge that reads 8.8, 3, 0.3 and 2.4 bar.

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the water sounds; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

Web search on 24 Dec 2026. The pages themselves are blocked from this environment, so they were read in search summaries.

| Claim | Source |
|---|---|
| Many condos in Malaysia store water in roof tanks and send it down from there | [SAYS](https://says.com/my/home-and-living/what-to-do-if-your-home-has-low-water-pressure) |
| Right below the tank, gravity alone is too weak, so a pump is added for the top three or four floors | [Grundfos, roof tank systems](https://www.grundfos.com/ae/learn/research-and-insights/roof-water-tank-system) |
| Low floors get too much, so valves bring it down | Grundfos, same page, and [its guide for tall buildings](https://api.grundfos.com/literature/Grundfosliterature-6400727.pdf) |
| About 1.5 to 5 bar is the range to aim for on every floor (the green part of the gauge starts lower, at 1) | Grundfos booster guide |
| 10 m of water is about 1 bar; 90 m is 8.8 bar; 3 m is 0.3 bar | Physics: 1,000 kg/m³ x 9.81 x height |
| 9 bar is four times a car tyre | 8.8 / 2.2 bar, a usual tyre pressure |

**Not claimed:** that every top floor has a weak shower (many have a booster pump), or that a weak shower is a defect.
**Weakest fact:** the "three or four floors" comes from a company that sells pumps. It is named on screen. Malaysia's own plumbing rules (2014) were not reachable.
**Overlap:** none found. No other reel is about water pressure.
