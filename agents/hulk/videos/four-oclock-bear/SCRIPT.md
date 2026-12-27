# Every day at 4, a bear comes in

**Status: built 26 Dec 2026, not scheduled.** The owner approved 6 April 2027 on 27 Dec 2026, but another video took that day first, so a new date is needed.

**Style:** hand-painted Japanese animated cinema, as the owner asked on 26 Dec 2026. Only the feeling is borrowed: big skies, wind, a gentle giant, quiet moments. Characters, places and copy are our own, and posts do not name any studio or director. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

41.69 s, loops into its first frame.

**The cast:** a sun bear made of late afternoon light (our own; the pale crescent on his chest is the real animal's), a girl who likes him and a father who is losing the sofa.

- **Hook (0-2 s):** "Every day at four, a bear walks into this condo." On screen from frame 0: Every day at 4, a bear comes in
- **Open loop:** who is he?
- **Second loop:** why did nobody mention him at the viewing?
- **Close:** he is the afternoon sun: the home faces west, and the viewing was at ten in the morning
- **What the buyer takes away:** bring a compass and view a second time, late in the afternoon
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Every day at four, a bear walks into this condo. | Every day at 4, a bear comes in | A golden bear as tall as the room steps in from the balcony; a girl with a slice of watermelon looks up |
| vo02 | He never knocks. He is as big as the room. And very, very warm. | Very, very warm | She lays her hand on his nose; his warm breath blows her hair back |
| vo03 | At four, he only sits by the window. | 4 pm | He sits politely by the window in a small patch of light; she reads in the shade |
| vo04 | By five, he has the sofa. | 5 pm | He has the middle of the sofa; the father fans himself in the last corner |
| vo05 | By six, he is lying across the whole house. | 6 pm | He lies across the whole kitchen floor, the girl asleep on him, the father against the counter |
| vo06 | Who is he? The afternoon sun. This home faces west. | This home faces west | Outside: he hugs the tower, the big low sun behind his head |
| vo07 | The viewing was at ten in the morning. The bear was still asleep, on the other side. | Viewing: 10 am | Early morning: the bear asleep on a hill behind the tower, an agent and a buyer below |
| vo08 | So bring a compass. And visit again, late in the afternoon. | Bring a compass / and visit again, late in the afternoon | A brass compass over the railing; the needle settles and the W stands under the sun |
| vo09 | Some families keep him. The curtains are thick. The laundry is always dry. | Some families keep him | He holds the washing line while she pegs the clothes |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- How far in depends on the season, the floor and what is outside.
- In KL the sun goes down roughly in the west, all year.

Voice: local Kokoro, the house voice, slower than usual, with room for the pictures.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.05` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| In Kuala Lumpur the late sun stands roughly west all year, so a west-facing home gets it | Our own calculation for 3.14° N, 101.69° E, every day of the year: at 6 pm the sun stands between 245° and 294° on the compass (west is 270°), 13° to 21° high |
| At four by the window, at five on the sofa, at six through the whole house | Same calculation, for a glass door 2.4 m high that faces due west: the light reaches about 2 m into the room at 4 pm, 3 to 4 m at 5 pm, 6 to 10 m at 6 pm |
| At ten in the morning a west-facing home is in the shade | Same calculation: the morning sun is on the other side of the building |
| West-facing homes heat up in the late afternoon | [99.co](https://www.99.co/singapore/insider/this-is-how-to-pick-the-best-units-at-a-new-condo-launch/), [The Independent](https://theindependent.sg/man-regrets-buying-hdb-flat-after-realising-it-faces-the-western-sun-says-he-and-his-wife-get-bbq-ed-every-afternoon/), Singapore sources, search results, **not opened** |

**Not claimed:** that a west-facing home is a bad buy, or how many degrees hotter it is. Trees, balconies, glass and the building opposite change a lot.

**Close to other videos:** `kl-has-no-shadows` (22 March) is about the noon sun. This one is about which way a home faces.
