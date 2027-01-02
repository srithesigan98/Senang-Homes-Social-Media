# There is a wall of crystal behind KL

**Status: built 2 Jan 2027.** Posts on 29 April 2027. The owner approved the script on the adminaccess page on 2 Jan 2027, so it is `ready` on the calendar.

**Type:** property fact, buying land and what may be built on it. **Style:** the flat, colourful science-cartoon look, hornbill in the lead, a papaya in a deckchair, goose and kingfisher in support. World, characters and music are our own. Logo top right for the whole video.

48 s, 24 bars of music at 120 beats a minute, loops into its first frame. It posts the day before the Hana Hills film, which has the same ridge as its neighbour.

- **Hook (0-4.3 s):** a wall of crystal wakes up behind the city. "And the best seat belongs to a papaya."
- **Open loop:** why does nobody build there? **Close (40.2-44 s):** the second yes has not come, so the papaya stays.
- **Turn (21.2-27.5 s):** one real owner cut the trees first and asked later. A whistle, and a fine.
- **Useful part (32.2-40 s):** two questions before you buy land with a view.
- **Loop:** one short night. The hat blows away, the sun comes up, the sunglasses go back on. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | There's a wall of crystal behind KL. And the best seat belongs to a papaya. | A WALL OF CRYSTAL. THE BEST SEAT: A PAPAYA | Sunrise behind the city. A shine runs along the wall and its biggest crystal wakes up. A papaya in a deckchair lowers its sunglasses |
| vo02 | It's quartz. The stuff in kitchen tops. Only this piece is about fourteen kilometres long. | QUARTZ. ABOUT 14 KM LONG | The goose hooks a tape on a kitchen top and runs past 14 signs, until the tape is out. Fifteen mugs watch |
| vo03 | And at its feet? About three hundred pieces of land with private owners. Since 1924. | ABOUT 300 LOTS. PRIVATE. SINCE 1924 | Exactly 300 fenced lots pop up, each with a letterbox with eyes. Then the same view as an old brown photo |
| vo04 | Say our hornbill gets one. He wants a castle. | IMAGINE IT'S YOURS | He unrolls a plan bigger than himself: towers, a moat, a slide. The papaya lifts its sunglasses, the crystals put on crowns |
| vo05 | The land title says: yours. The town plan says: farm. | THE TITLE: YOURS. THE PLAN: FARM | Two papers with faces. One gives him a key. The other gives him a straw hat and a hoe, and the vegetables come up |
| vo06 | In 2021, one real owner cut the trees first, and asked later. The council stopped the work, and sent a fine. | TREES FIRST, QUESTIONS LATER? A FINE | A digger with an empty seat rolls in, very sure of itself. A stump with big eyes. The goose with a whistle and a red hand. A paper lands on the digger's nose |
| vo07 | A year later, the state even thought about a swap. This land, for land somewhere else. | 2022: A SWAP? | The kingfisher as a waiter, with a piece of land on a tray. The papaya holds on to its deckchair. Fifteen silver lids lift |
| vo08 | So before you buy land with a view, ask two things. Whose is it? And what may be built on it? | 1. WHOSE IS IT? 2. WHAT MAY BE BUILT? | The land office. The first card gets a stamp. For the second, a very long drawer slides open: house, shop, park, farm |
| vo09 | Because owning it is one yes. Building on it is another. | OWNING: ONE YES. BUILDING: ANOTHER | A castle gate with two keyholes. He has one key. The second hole looks back |
| vo10 | And until that second yes comes, the best seat in town belongs to a papaya. | SO THE PAPAYA STAYS | The castle plan is folded into a paper hat and the papaya wears it. The hornbill sits down. The wall lights up |
| vo11 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Night falls and passes in one breath. The hat blows away, the sun comes up, the sunglasses go back on |

Small print, as on screen:

- vo01: "The Klang Gates quartz ridge, behind Taman Melawati. The papaya is ours."
- vo02: "14 km in two news reports. Other sources give less."
- vo03: "About 300 lots: The Star, August 2022."
- vo04: "A made-up owner and a made-up castle."
- vo05: "Planned as farmland, as reported in August 2022."
- vo06: "Reported in September 2021. This is a drawing, not the real place or the real owner."
- vo07: "Reported in August 2022. We found no later news."
- vo08: "Our own tip: a land search at the land office, then ask the local council. Not legal advice."
- vo09: "Town and Country Planning Act 1976, section 19. Peninsular Malaysia. Small exceptions exist."

Voice: local Kokoro `bm_george`, 1.3x, with long rests inside a line shortened to 0.27 s. `tools/say.tsv` sets how Senang is said.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.3` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

| claim | source |
|---|---|
| Quartz, about 14 km long, with Taman Melawati at its foot | [New Straits Times, 12 May 2019](https://www.nst.com.my/news/nation/2019/05/487732/klang-gates-quartz-ridge-ridge-untold-riches), page read: "spanning more than 14km long and 200m wide". Free Malaysia Today, 27 October 2018, also says 14 km. UNESCO's list says more than 10 km, Wikipedia gives both 14 km and 9.58 km |
| The stuff in kitchen tops | Quartz kitchen tops are ground quartz held together with resin ([engineered stone](https://en.wikipedia.org/wiki/Engineered_stone)), seen in search results |
| About 300 lots, private since 1924, planned as farmland; the state looked at replacement land | [The Star, 17 August 2022](https://www.thestar.com.my/metro/metro-news/2022/08/17/selangor-govt-looking-to-acquire-land-at-bukit-tabur-foothills-to-protect-worlds-largest-pure-quartz-dyke), quoting the state committee chairman. Seen in search results only |
| One owner cleared trees without approval: work stopped, and a fine | The Vibes, September 2021, quoting the Ampang Jaya council. The owner applied for the permit afterwards. Seen in search results only. The film names nobody and gives no amount |
| Building needs its own yes, even on your own land | [Town and Country Planning Act 1976 (Act 172)](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20172.pdf), section 19(1): no person "shall commence, undertake, or carry out any development unless planning permission in respect of the development has been granted". Section 18(1): land may not be used "otherwise than in conformity with the local plan". Reprint of 1 June 2014; section 19(2) lists small exceptions |
| Ask two questions first | Our own tip, not a rule |
| The papaya, the castle | Ours |

**Looked again on 2 Jan 2027, as promised in the draft:** two searches found no news after 2022 about a swap, a purchase by the state or a changed plan. So the film only says the state thought about it.

**Left open on purpose, as the owner was told in the draft:** farmland does not mean that nothing can ever be built there; the film says a second yes is needed, not that it is impossible. It does not say "the longest in the world", because nobody who measured the others was found. It invites nobody to climb Bukit Tabur, which has been closed since 2016. No lawyer has read it.
