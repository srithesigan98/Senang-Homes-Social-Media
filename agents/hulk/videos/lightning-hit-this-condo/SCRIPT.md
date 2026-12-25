# Lightning just hit this condo

**Status: built 24 Dec 2026, on the calendar for 4 February 2027** (owner approved the date on 25 Dec 2026).

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `ss2-secret-code`. World, characters and copy are our own. Logo top right for the whole video.

34 s (17 bars of music), loops into its first frame.

**One character: the bolt.** It lands on the roof in frame 0 and treats the lightning rod as a slide. The small ones that sneak in wear masks.

- **Hook (0-2 s):** "Lightning just hit this condo." On screen from frame 0: LIGHTNING JUST HIT THIS CONDO
- **Open loop:** nobody noticed. Why?
- **Second loop:** if the building is safe, why did the router die?
- **Close:** the building has a slide; your wires need a plug pulled early, or a surge protector
- **What the buyer takes away:** one question for key day: is there a surge protector in my switch box?
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Lightning just hit this condo. And nobody noticed. | LIGHTNING JUST HIT THIS CONDO, then AND NOBODY NOTICED | The bolt on the rod, a condo cut open: the goose sleeps, the hornbill watches TV. Sparks run into the soil, two worms with their hair on end |
| vo02 | Subang had lightning on 294 days, in one year. | LIGHTNING ON 294 DAYS IN ONE YEAR | SUBANG under two bouncing bolts. 294 of 365 squares light up |
| vo03 | So where does it go? Not through your bed. Look up. | WHERE DOES IT GO? NOT THROUGH YOUR BED, LOOK UP | A bed with a crossed-out path, the kingfisher in the bath below. The camera goes up |
| vo04 | Metal on the roof. Metal down the side. Straight into the ground. It's a slide. | METAL ON TOP, METAL DOWN, INTO THE GROUND, IT'S A SLIDE | Rod, strip and ground rods appear as they are named, the bolt rides them |
| vo05 | That's 30,000 amps. Your wall socket? 13. | THAT'S 30,000 AMPS, WALL SOCKET? 13 | The bolt flexes over one small socket. 2,300 sockets fill the lower half |
| vo06 | But a little can sneak in, through the wires. Goodbye, router. | SOME SNEAK IN THROUGH THE WIRES, GOODBYE, ROUTER | Masked sparks tiptoe along a cable, the router droops and smokes |
| vo07 | So pull the plugs before the storm comes. Never during it. | PULL THE PLUGS BEFORE THE STORM, NEVER DURING IT | A plug pulled in the sun, then the storm arrives. BEFORE with a tick, DURING with a cross |
| vo08 | And on key day, ask. Is there a surge protector in my switch box? | ON KEY DAY ASK THIS, IS THERE A SURGE PROTECTOR? | A key and a door. In the switch box the SPD, in sunglasses, bounces a spark |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the roof: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `ss2-secret-code`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The zap and the thunder come from `tools/sfx.py`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Subang: lightning on 294 days in 2025, the most of MetMalaysia's 42 stations | [Yahoo News Malaysia](https://malaysia.news.yahoo.com/hot-mornings-rainy-afternoons-why-230000244.html), read through search results, **not opened** |
| A rod, a conductor and a path into the ground carry a strike past the building | [Wikipedia, Lightning rod](https://en.wikipedia.org/wiki/Lightning_rod), opened |
| An average bolt is about 30,000 amps | [Wikipedia, Lightning](https://en.wikipedia.org/wiki/Lightning), opened |
| A normal Malaysian wall socket is 13 amps | the common three-pin socket (MS 589, the same as the British BS 1363) |
| Surges reach home electronics through the wiring | [Wikipedia, Surge protector](https://en.wikipedia.org/wiki/Surge_protector), opened; [US National Weather Service](https://www.weather.gov/safety/lightning-indoors), search results |
| Unplug before the storm arrives, never during it | [US National Weather Service](https://www.weather.gov/safety/lightning-indoors): do not unplug equipment during a thunderstorm, you could be struck. Search results, **not opened**. No Malaysian agency page with the same advice was found |
| A surge protector can sit in the switch box (distribution board) | [Wikipedia, Surge protector](https://en.wikipedia.org/wiki/Surge_protector), opened, and Malaysian suppliers |

**Changed on the way:** the first script said "when the sky growls, pull the plugs". That was wrong advice: once you hear thunder the storm is close enough to strike, so plugs should be left alone. The line was re-recorded and the small print repeats it.
**On screen for honesty:** "It softens surges. It can't stop a direct hit." The weather service says a surge protector does little against a direct strike.
**Not claimed:** that every condo has a rod, or that a rod keeps the wiring safe.
**Weakest fact:** the 294 days come from one news story read through search. The station and the year are named on screen.
