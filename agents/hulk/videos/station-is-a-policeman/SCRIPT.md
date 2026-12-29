# This MRT station is a policeman

**Status: built 29 Dec 2026.** Posts on 27 April 2027. The owner approved the script on the adminaccess page on 29 Dec 2026, so it is `ready` on the calendar.

**Type:** property fact, how a name was formed. **Style:** the flat, colourful science-cartoon look, hornbill in the lead. World, characters and music are our own. Logo top right for the whole video. Station names, part 2, after [`station-is-a-person`](../station-is-a-person/SCRIPT.md).

42 s, 21 bars of music at 120 beats a minute, loops into its first frame.

- **Hook (0-2.9 s):** a train station with a moustache and a police cap holds a magnifying glass over a passenger's thumb. "This MRT station is a policeman."
- **Open loop:** what did he do to get a station? **Close (27-33 s):** he ran the police, the road took his name, the station took the road's name.
- **The part people remember (14.7-21.4 s):** "I can do better", a thousand cards, and a stamp: NO, THANK YOU.
- **Loop:** the station winks and takes up the magnifying glass again. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This MRT station is a policeman. And he likes your fingerprints. | THIS MRT STATION IS A POLICEMAN. HE LIKES YOUR FINGERPRINTS | The station leans over the ticket gate with a magnifying glass. Then the glass, huge, and the thumb looks back |
| vo02 | His name was Conlay. He ran the police here, about a hundred years ago. | HIS NAME WAS CONLAY. POLICE CHIEF, ABOUT 100 YEARS AGO | The hornbill salutes, and the cap falls over its eyes |
| vo03 | In nineteen oh four, they sent him to London, to learn how to sort fingerprints. | 1904: OFF TO SCOTLAND YARD. TO LEARN TO SORT FINGERPRINTS | A tiny ship, big waves, a suitcase full of ink pads that opens itself |
| vo04 | He learned it. Then he said, I can do better. | HE LEARNED IT. "I CAN DO BETTER" | A wall of drawers. One comes open, and the cards bury him |
| vo05 | London said, no thank you. So he went home, and tried it here. | LONDON: NO, THANK YOU. SO HE TRIED IT HERE | A goose in a bowler hat, a big red stamp. Then palms, sun and the suitcase again |
| vo06 | And it worked. The police here sorted fingerprints his way, for about forty years. | AND IT WORKED. HIS WAY, FOR ABOUT 40 YEARS | Pair after pair, each a match. The hornbill's beard grows while the star counts to 40 |
| vo07 | KL has a road with his name. And in twenty twenty three, the road gave its name to a station. | A MAN. A ROAD. A STATION. | The name plate flies from his desk to a road sign to the station, and a ribbon is cut |
| vo08 | So next time you tap in at Conlay, mind your fingers. | TAP IN AT CONLAY? MIND YOUR FINGERS | A sticky green print on the gate. The passenger hides the onde-onde |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | A wink, and the magnifying glass comes up again |

Small print, as on screen:

- vo01: "Conlay MRT station, Kuala Lumpur." Then: "The gate only reads your card, of course."
- vo02: "William Lance Conlay, Commissioner of Police, Federated Malay States. Sources differ on the years."
- vo03: "He was sent to study the system London used."
- vo04: "Story as told in The Police Journal, 1949."
- vo05: "London kept its own system. His was tried in Malaya."
- vo06: "The registry in Kuala Lumpur used it for about 42 years, as reported around 1950."
- vo07: "Jalan Conlay. The MRT station opened on 16 March 2023."
- vo08: "The gate reads your card, not your fingers."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` sets how Senang and Conlay are said.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.2` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. The sounds were made for the earlier reels in this series.

## Where each claim comes from

| claim | source |
|---|---|
| Commissioner of Police of the Federated Malay States. The dates differ (1916 to 1924, 1925 or 1926), so the film says "about a hundred years ago" | [Wikipedia: William Lance Conlay](https://en.wikipedia.org/wiki/William_Lance_Conlay), read 28 Dec 2026 |
| Sent to Scotland Yard in 1904 to study the Henry system, thought it was not good enough and worked out his own | [The Police Journal, July 1949](https://vlex.co.uk/vid/the-conlay-system-of-896692808), read in search results only; Wikipedia |
| Henry saw no advantage in it. The London system came to Malaya, Conlay's was tried six months later, and it became the one they used | [Cyril Polson, Journal of Criminal Law and Criminology, 1951](https://scholarlycommons.law.northwestern.edu/cgi/viewcontent.cgi?article=3850&context=jclc), read in search results only |
| The criminal registry in Kuala Lumpur used it, and about 42 years later it had needed only one change | The Police Journal 1949 and Polson 1951, read in search results only |
| Conlay Road in Kuala Lumpur was named after him | Wikipedia; [TRX on road names](https://city.trx.my/kl-roads-whats-name), read in search results only |
| The station opened on 16 March 2023 and is near its namesake, Jalan Conlay | [Wikipedia: Conlay MRT station](https://en.wikipedia.org/wiki/Conlay_MRT_station) |

**Left out on purpose:** that London's way took seven years to learn and his a few weeks (found only on Wikipedia); that he was British Agent in Terengganu; the Pahang expedition of the 1890s. The owner saw all three questions in the draft and approved it as it is.

**Drawn, not known:** the moustache belongs to the station, not to the man. The cap is nobody's in particular.
