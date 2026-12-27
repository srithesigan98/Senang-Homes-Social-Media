# He sold his land to go to Mecca

**On the calendar:** 17 May 2027, Hari Raya Aidiladha (owner, 28 December 2026). The day follows the moon sighting.

**Style:** hand-painted Japanese animated cinema, for the "real story" films of the ten-film mix (owner, 27 December 2026). Only the feeling is borrowed; posts name no studio or director. **Topic:** land that people sold, and why. Logo top right for the whole video.

52.25 s, loops into its first frame.

**The cast:** a rice farmer of about sixty with a grey moustache, his buffalo, his granddaughter, a young lecturer with a typewriter. The farmer is made up; what he does is what some villagers did.

- **Hook (0-2 s):** "He sold his land to go to Mecca." On screen from frame 0
- **Open loop:** what did he come home to?
- **Turn (0:18):** next morning, the field is somebody else's
- **Second loop:** who did something about it?
- **Close:** a savings fund, so that people could go and keep the land
- **What the viewer takes away:** land is slow to buy and quick to sell. Before you sell, ask what you will come home to
- **CTA (owner, 28 Dec 2026):** only the wish, "Selamat Hari Raya Aidiladha", and "Follow Senang Homes, for more information like this."

**Tone:** the pilgrimage is never the mistake. He went, and it was everything he had hoped for. The story is about having to sell the land that fed the family.

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | He sold his land to go to Mecca. | He sold his land / to go to Mecca | The farmer at the edge of his rice field at dawn, a bundle under his arm |
| vo02 | In those days, a rice field was a savings account. So was the buffalo. | (picture only) | He plants rice in water that mirrors the sky; the buffalo watches |
| vo03 | So when his turn came, the savings had to be sold. | (picture only) | On the veranda he signs a paper; the buyer holds the notes |
| vo04 | He went. It was everything he had hoped for. | (picture only) | A white steamship leaves; the village waves |
| vo05 | He came home, and people called him Haji. | Haji / the title of one who has made the haj | His granddaughter hugs him, the family stands around in baju Melayu |
| vo06 | Next morning, he walked to his field. It was somebody else's. | (picture only) | Mist. He stands at the fence. Another man ploughs |
| vo07 | A young lecturer kept hearing this story. So in nineteen fifty-nine, he sent the government a plan. | 1959 | Night, a green lamp, a typewriter |
| vo08 | Save a few coins at a time. And keep the land. | Save a little. Keep the land. | A coin drops into a bamboo tube on the window sill, the field outside |
| vo09 | It opened in nineteen sixty-three. Twelve hundred people came, with about thirty-six ringgit each. Today, it's called Tabung Haji. | 1963 / Tabung Haji, the pilgrims' savings fund | A counter, a queue, a small savings book |
| vo10 | Land is slow to buy, and quick to sell. So before you sell, ask what you will come home to. | What will you come home to? | He walks along his field with his granddaughter and a kite |
| vo11 | Follow Senang Homes, for more information like this. | Selamat Hari Raya Aidiladha | Same picture, then back to the first one |

Small print, as on screen:

- The farmer is made up. Some villagers paid this way. Scenes are painted.
- Ungku Aziz, economics lecturer, Universiti Malaya, 30 Sept 1959.
- The first day, 30 Sept 1963: 1,281 people, RM46,610 in all.

Voice: local Kokoro, `bm_george` at 1.1.

## Where each claim comes from

| Claim | Source |
|---|---|
| Ungku Aziz, then an economics lecturer at Universiti Malaya, studied how people saved for the haj and gave the government a working paper on 30 September 1959 to improve the economy of future pilgrims | [Tabung Haji on Wikipedia](https://en.wikipedia.org/wiki/Tabung_Haji), opened 27 December 2026; the paper's title, "Rancangan Membaiki Keadaan Ekonomi Bakal-bakal Haji", is in a [Malay Mail article](https://www.malaymail.com/news/what-you-think/2024/11/16/tabung-haji-building-financial-and-spiritual-foundations-zuraini-md-ali-and-nor-hayati-hussain/157024) of 16 Nov 2024, opened 27 December 2026. Sinar Harian also gives 30 September 1959 for the paper. One other text, read through search only, says December 1959 |
| The fund took its first savings on 30 September 1963: 1,281 people, RM46,610, so about RM36 each | Same page; [Sinar Harian](https://www.sinarharian.com.my/article/8975), opened the same day, gives the same day, people and sum. The Malay Mail article gives the same day and the same 1,281 people, but RM45,610. Both come to about RM36 each |
| Villagers saved for the haj by buying land, rice fields and livestock. Some sold livestock and inherited property to pay for the journey, and they and their families struggled during it and after they came home | Opened 27 December 2026: [isaham.my](https://www.isaham.my/blog/sejarah-penubuhan-tabung-haji) for the land, rice fields and livestock as savings; [Malay Wikipedia on Lembaga Tabung Haji](https://ms.wikipedia.org/wiki/Lembaga_Tabung_Haji) for the selling ("Ada juga yang menjual ternakan dan harta benda warisan") and the struggle. It says "some" and "inherited property", not "land", so the film says "some villagers" and sells the land of a made-up farmer |
| It is called Tabung Haji today (formed in 1969 when the savings corporation joined the haj office; short name since 1995) | Wikipedia, same page |
| Haji is the title of somebody who has made the haj | Common knowledge |

**Not claimed:** that this is one real farmer, that the land was sold cheaply, how long the voyage took, that the lecturer heard the story from him, or that anybody should invest in Tabung Haji.

**Watch out:** the selling of property is told by Malay Wikipedia and general histories, not by a record of one sale. Never say "many" or give a number. Universiti Malaya keeps an Ungku Aziz archive if somebody wants a stronger source.

**In the news:** the report of a royal commission on how Tabung Haji was run from 2014 to 2020 came out on 29 July 2026, and the government ordered investigations (Wikipedia, same page). The film only tells how the fund began. It says nothing on how it is run, and does not tell anybody to save there. Look at the news again the week before it posts.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.1` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/sfx.py` makes the horn and the coin. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.
