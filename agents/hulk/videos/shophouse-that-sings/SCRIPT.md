# This shophouse sings all day

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 26 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

38.2 s (19 bars of music), loops into its first frame.

**The cast: a shophouse that sings,** a swiftlet, and a goose who cannot sleep next door.

- **Hook (0-2 s):** "This shophouse sings all day. Nobody lives in it." On screen from frame 0: THIS SHOPHOUSE SINGS ALL DAY
- **Open loop:** who is singing, if nobody is home?
- **Second loop:** who is it calling, and what for?
- **Close:** swiftlets, for a nest of spit that becomes soup. The birds were told to move out of the old town
- **What the buyer takes away:** before you buy above the shops, look across the road: no windows? Listen
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This shophouse sings all day. Nobody lives in it. | THIS SHOPHOUSE SINGS ALL DAY | A shophouse with a wide open mouth and two loudspeakers sings; NOBODY HOME; the neighbours look tired |
| vo02 | Look closer. No windows. Just a small dark hole, near the roof. | LOOK CLOSER, NO WINDOWS, JUST A HOLE NEAR THE ROOF | The windows brick up one by one, two eyes blink in the hole |
| vo03 | The singing? It's a recording. And it's calling somebody home. | THE SINGING? A RECORDING, IT'S CALLING SOMEBODY HOME | A cassette with a face sings into a loudspeaker, a swiftlet hears it: COME HOME! |
| vo04 | Before dark, in they come. Swiftlets. They find their way in the dark, by listening. | BEFORE DARK IN THEY COME, THEY FIND THE WAY BY LISTENING | A flock flies into the hole; inside, CLICK, and the echo lights up the beams |
| vo05 | Then they build a nest, out of spit. And people turn that nest into soup. | A NEST MADE OF SPIT, AND PEOPLE? MAKE SOUP | The swiftlet builds a white nest; below, a lid comes off: the nest is in the bowl |
| vo06 | In George Town, hundreds of old shophouses became bird houses. The neighbours did not sing along. | HUNDREDS OF BIRD HOUSES, THE NEIGHBOURS DIDN'T SING ALONG | A whole street bricks itself up and sings; the goose in bed holds a pillow: QUIET! 3 A.M.! |
| vo07 | So the birds were told to move out of the old town. Nobody asked the birds. | SO THE BIRDS HAD TO MOVE, NOBODY ASKED THE BIRDS | Swiftlets with suitcases leave past a MOVE OUT board; the form has a tick for neighbours and shops, none for birds |
| vo08 | So before you buy above the shops, look across the road. No windows? Listen. | BUYING ABOVE THE SHOPS? LOOK ACROSS THE ROAD, NO WINDOWS? LISTEN | The goose looks through binoculars from a balcony: a house with bricked-up windows, and music |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The chirp is our own, made by `tools/chirp.py`; no recorded bird call is used. The splash comes from `pool-with-no-edge`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Swiftlets make nests of saliva, eaten as soup; nesting houses are built or converted for them, some look like shophouses | [Wikipedia, Edible bird's nest](https://en.wikipedia.org/wiki/Edible_bird%27s_nest), opened |
| They find their way in the dark by echo | [Wikipedia, Edible-nest swiftlet](https://en.wikipedia.org/wiki/Edible-nest_swiftlet), opened |
| Recorded bird calls play for long hours to draw them in | [petfinder.my](https://www.petfinder.my/blogs/posts/2279-Article_Housing_For_The_Birds.htm), search results, **not opened** |
| Roughly 300 to 400 swiftlet farms in George Town around 2010; ordered out of the heritage zone | The Star, [2010](https://www.thestar.com.my/news/nation/2010/12/30/swiftlet-farms-ordered-to-move-out-of-heritage-site) and [2014](https://www.thestar.com.my/news/community/2014/01/06/swiftlets-still-in-zone), search results, **not opened** |
| The houses are kept dark, windows closed up | [a 2025 study](https://www.tandfonline.com/doi/full/10.1080/14672715.2025.2549922), search results, **not opened** |

**Simplified:** it was the farm owners who were ordered out; the film says the birds were "told to move". The 2014 report says some farms were still there three years later.
**Not claimed:** that every house without windows holds birds, that such houses are illegal where you live, or that they make a home a bad buy.
**The 3 A.M. clock is a joke,** not a measured time. Rules on when the recordings may play differ by place.
**Weakest fact:** the count of farms and the order to leave, from news read through search results only.
