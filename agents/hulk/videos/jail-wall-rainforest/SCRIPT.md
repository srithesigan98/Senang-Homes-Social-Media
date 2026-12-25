# This prison wall was a rainforest

**Status: built 25 Dec 2026, queued for 21 Feb 2027, 20:30 MYT** (a Sunday, the day after Chap Goh Mei).

**Style:** the flat, colourful science-cartoon look, voice and birds of `who-builds-best` and `selangor-gave-up-capital`. World, characters and copy are our own. Logo top right for the whole video.

38 s (19 bars of music), loops into its first frame.

**One object: a paintbrush.** It stands for the inmates who painted the wall. It wakes up in a paint tin, paints, is set free, comes back, runs round a planet, watches the wall fall, and is kept in a pot of flowers beside the old gate.

- **Hook (0-2 s):** "This prison wall was a rainforest." The brush is already painting in the first frame.
- **Open loop:** he is set free, but the wall isn't finished.
- **Second loop:** and before the jail?
- **Close:** before you buy a home, ask what was here before.
- **CTA (owner's words):** "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This prison wall was a rainforest. | THIS PRISON WALL WAS A RAINFOREST | The brush paints jungle along a grey wall. The painted birds fly out of it |
| vo02 | In 1984, an inmate at Pudu Jail picked up a brush. | 1984, Pudu Jail, Kuala Lumpur | Rewind to the bare wall and the gate. The brush wakes in its tin, somersaults out and makes the first stroke |
| vo03 | 2,000 litres of paint. | 2,000 LITRES of paint | 100 tins of 20 litres rain down and stack up: 20 across, 5 high |
| vo04 | Then, he was set free. But the wall wasn't finished. | SET FREE, then BUT... the wall wasn't finished | The ball and chain drops off. It walks away, stops and looks back at a tiger that is half painted, half chalk |
| vo05 | So, he came back. | HE CAME BACK | It runs back and finishes the tiger, then the wall |
| vo06 | Guinness called it the longest mural in the world. | LONGEST MURAL in the world | The wall wraps round a small planet. No.1 rosette |
| vo07 | One night in 2010, it came down. For a wider road. | 2010, one night in June, then A WIDER ROAD | Floodlights, a digger, a crowd with phones. The painted animals leap off the wall as it falls. A road rolls out over the rubble |
| vo08 | Today, there's a mall. Only the gate, and a bit of wall, still stand. | TODAY: A MALL, then ONLY THE GATE and a bit of wall | The old gate in front of a glass mall, a fountain, the brush at rest |
| vo09 | And before the jail? A cemetery, deep in the jungle. | BEFORE THE JAIL? then A CEMETERY, deep in the jungle | We drop through the ground: the cells, then the old jungle. A real tiger steps out |
| vo10 | So before you buy a home, ask. What was here before? | BEFORE YOU BUY, then ASK THIS, What was here before? | One plot with a home on top and every layer under it. A magnifier lights them one by one |
| vo11 | Follow senanghomes, for more info. | Follow senanghomes, for more info | Into the painted layer, back to the wall: first frame |

Small print, as on screen:

- vo01: "The outer wall of Pudu Jail. Our own drawing."
- vo03: "Drawn as 100 tins of 20 litres. Fellow inmates painted too."
- vo05: "He returned as a volunteer."
- vo06: "Listed in the Guinness Book of Records. Planet not to scale."
- vo07: "Pulled down for a road-widening project. More than 300 people came to watch."
- vo08: "Painted by Khong Yen Chong and fellow inmates. He died in February 2026, aged 78."
- vo09: "About 500 graves were moved for the jail, built 1891 to 1895. Tigers did roam here."
- vo10: "Try old maps, old street names and the neighbours."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` teaches it Senang, Pudu and Guinness.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the brush stroke; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

The Wikipedia page on Pudu Prison was read in full on 25 Dec 2026. The newspapers were read only as search summaries: their sites are not open to this machine.

| Claim | Source |
|---|---|
| Khong Yen Chong and other inmates, from 1984, about 2,000 litres of paint, tropical scenes | [Pudu Prison](https://en.wikipedia.org/wiki/Pudu_Prison) (read), [FMT](https://www.freemalaysiatoday.com/category/leisure/2022/08/29/5-strange-facts-about-malaysias-infamous-pudu-jail) (summary) |
| After his sentence he came back as a volunteer to complete it | Pudu Prison (read), FMT (summary) |
| In the Guinness Book of Records as the longest mural in the world | Pudu Prison (read), [NST](https://www.nst.com.my/news/nation/2026/04/1419415/record-holding-pudu-prison-mural-artist-dies-body-unclaimed-53-days) (summary) |
| Eastern wall pulled down in June 2010 for a road-widening project | Pudu Prison, citing The Straits Times of 22 June 2010 (read) |
| At night, more than 300 people watched | [The Star](https://www.thestar.com.my/news/nation/2010/06/21/pudu-jail-wall-torn-down), [Malaysiakini](https://www.malaysiakini.com/news/135176) (summaries) |
| The main gate and a portion of the outer wall are kept, beside the mall | Pudu Prison (read) |
| Built 1891 to 1895 on a former Chinese cemetery; the remains from 500 graves were moved; Pudu was dense jungle, "with Malayan tigers occasionally roaming around" | Pudu Prison (read) |
| Khong Yen Chong died on 20 February 2026, aged 78 | Pudu Prison (read), NST (summary) |

**Left out on purpose:** the length of the mural (394 m in one place, 860 feet in another), why he was in prison, the hangings and the hostage siege, the names of the mall and its developers, and any claim that a painted piece survives (no source says so).
