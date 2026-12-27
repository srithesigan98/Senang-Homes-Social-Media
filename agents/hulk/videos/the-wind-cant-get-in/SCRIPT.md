# The wind can't get in

**Status: built 26 Dec 2026, not scheduled.** The owner approved 8 April 2027 on 27 Dec 2026, but another video took that day first, so a new date is needed.

**Style:** hand-painted Japanese animated cinema, as the owner asked on 26 Dec 2026. Only the feeling is borrowed: big skies, wind, a gentle giant, quiet moments. Characters, places and copy are our own, and posts do not name any studio or director. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

44.95 s, loops into its first frame.

**The cast:** the wind, drawn as a huge, round, see-through bird with leaves swirling inside it, a hot boy, a napping grandmother, a buyer who ignores the sofa, and a neighbour with a wok.

- **Hook (0-2 s):** "The wind has been trying to get into this house, all day." On screen from frame 0: The wind can't get in
- **Open loop:** why can it not come in, the window is open?
- **Second loop:** what does it need?
- **Close:** a way out: a second window, across from the first
- **What the buyer takes away:** at a viewing, open the windows and hold up a strip of paper
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The wind has been trying to get into this house, all day. | The wind can't get in | A huge glassy bird presses its face against the only open window; the hot boy inside looks at it |
| vo02 | It came over the sea, over the hills, all the way to this window. | (picture only) | It flies over the sea, the hills and the rice fields |
| vo03 | It puts one wing in. And stops. | (picture only) | One wing reaches into the room; papers and curtain lift, then nothing moves |
| vo04 | Because the wind never comes in, unless it can see a way out. | It needs a way out | From behind the boy: a bare closed wall, the wind waiting at the window across the room |
| vo05 | One window: it waits outside. Two windows, across from each other: it runs through. | 1 window: it waits outside / 2 windows: it runs through | The wind outside one closed window; then a room with windows on both sides, the wind rushes through and everything flies |
| vo06 | Builders call it cross ventilation. Old kampung houses just call it, a good afternoon. | Cross ventilation | A kampung house with every shutter open, the grandmother asleep, the wind asleep on the roof like a hen |
| vo07 | So at a viewing, don't look at the sofa. Open the windows. | At a viewing: / Open the windows | She turns her back on the sofa and pushes the windows open; the agent holds on to his tie |
| vo08 | Hold up a strip of paper. If it dances, the wind likes this home. | Hold up a strip of paper / It dances? The wind likes this home | A red strip of paper hangs from her fingers, then dances; the wind watches it |
| vo09 | Of course, it also brings the neighbour's cooking. | (picture only) | The wind carries the neighbour's fried noodles over to the boy's window |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- Two openings on different walls, and a clear path between.

Voice: local Kokoro, the house voice, slower than usual, with room for the pictures.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.05` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Air hardly moves through a room with one opening; two openings on different walls let it pass through | The basic idea of cross ventilation; [Natural ventilation potential in Kuala Lumpur, Lensa Hijau](https://lensahijau.blogspot.com/2020/10/natural-ventilation-potential-in-kuala.html), search result, **not opened** |
| Every bedroom and living room needs openings anyway | Uniform Building By-Laws, by-law 39: windows of at least 10% of the floor, half of that for air; seen in search results only ([UBBL Melaka amendment](https://mphtj.gov.my/images/pdf/muatturun/jabatan-kawalan-bangunan/ubbl_melaka_pindaan_2019.pdf)), **not said in the video** |
| Kampung houses were built to let the wind through | Common knowledge about raised timber houses with many shutters; nothing more is claimed |

**Simplified:** with one window a little air still goes in and out. "It waits outside" is a picture, not physics.

**Not claimed:** that a home with a cross breeze needs no air-con, or that every flat can have one.

**Close to other videos:** `aircon-for-paper` (not posted) is about air-con.
