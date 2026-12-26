# The wall remembers

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 29 March 2027, the owner has not approved one.

**Style:** hand-painted Japanese animated film, as the owner asked on 26 Dec 2026 ("next content batch in ghibli style"). Only the feeling is borrowed: characters, places and copy are our own, and posts do not name any studio. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

41.2 s, loops into its first frame.

**The cast:** a young buyer in a yellow raincoat, an orange cat, an auntie with a very good memory, and a wall.

- **Hook (0-2 s):** "The seller forgot to tell you something. But the wall remembers." On screen from frame 0: The wall remembers
- **Open loop:** remembers what?
- **Second loop:** how else can you tell?
- **Close:** it has flooded before: the line, the plugs, the little wall and the auntie all say so
- **What the buyer takes away:** visit twice, once in the sun and once in the rain, and ask the seller in writing
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The seller forgot to tell you something. But the wall remembers. | The wall remembers | She touches a brown water line on a yellow wall |
| vo02 | Fresh paint. New gate. Such a pretty house. | Fresh paint, New gate, So pretty!, one after another | The same house in the sun, freshly painted |
| vo03 | Now look lower. See this brown line? That's how high the water came. | Water came to here | Close on the line, a red mark and an arrow from the floor up |
| vo04 | Why are all the plugs so high? | Why so high? | A cat on a stool looks up, the camera tilts to the sockets high on the wall |
| vo05 | And why does next door have a little wall, across the gate? | A little wall? | She bends down to a knee-high wall across the gate, a cat sits on it |
| vo06 | Ask the auntie across the road. She remembers the year, the month, and whose slippers floated away. | Ask the auntie, then Bye, slippers | The auntie with her broom points down the road. Then the night it happened: slippers sail away in washbasins |
| vo07 | It doesn't need a river. Just one blocked drain, and one hour of rain. | One blocked drain, then One hour of rain | A drain blocked by branches and a rubbish bag, a frog jumps |
| vo08 | So visit twice. Once in the sun. And once in the rain. | Once in the sun, Once in the rain | The same house twice |
| vo09 | Then ask the seller, in writing. Has it ever flooded? | (no label) | She writes the question by hand at a rainy window: Has it ever flooded? |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- None. Every line stands on its own.

Voice: local Kokoro, the house voice, a little slower than usual.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.1` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Water marks, fresh paint low on the walls, raised sockets and flood barriers at the gate are signs to look for, and neighbours are worth asking | [My Rumah Baru](https://www.myrumahbaru.com/guide/how-to-check-flood-risk-before-buying-malaysia), [FactoryHub](https://www.factoryhub.my/en/blog/how-to-check-flood-risk-factory-malaysia), [NextSix](https://blog.nextsix.com/flood-and-disaster-risks-in-malaysia-property-what-homebuyers-must-check-before-buying/), search results, **not opened** |
| Flash floods come from heavy rain and blocked drains, not only from rivers | same search results |
| Visit in the rain and ask in writing | our own advice, no law is claimed |

**Not claimed:** that high plugs or a low wall always mean a flood. Some owners do it to be safe. They are reasons to ask.

**Not claimed:** that a seller must tell you. The film says to ask, and to have the answer in writing.
