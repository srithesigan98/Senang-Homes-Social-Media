# This house is still waiting

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 15 April 2027, the owner has not approved one.

**Style:** hand-painted Japanese animated cinema, as the owner asked on 26 Dec 2026. Only the feeling is borrowed: big skies, wind, a gentle giant, quiet moments. Characters, places and copy are our own, and posts do not name any studio or director. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

45.44 s, loops into its first frame.

**The cast:** a half-built house with ferns in it, a man with an umbrella and an old brochure, a pair of rhinoceros hornbills who moved in first, and a few hundred fireflies.

- **Hook (0-2 s):** "This house is still waiting for its family." On screen from frame 0: This house is still waiting
- **Open loop:** what happened to it?
- **Second loop:** how could he have known?
- **Close:** check the licence, the permit and the project on Teduh before signing; and sometimes the house does wake up
- **What the buyer takes away:** before signing or paying: the developer's licence, the advertising and sales permit, and a look at Teduh
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This house is still waiting for its family. | This house is still waiting | A man with an umbrella in front of an unfinished house |
| vo02 | He has the brochure. He has the loan. He does not have a door. | Brochure: yes / Loan: yes / Door: no | He holds the old brochure beside an empty hole in the wall where the door should be |
| vo03 | The rain moved in first. Then the ferns. Then a pair of hornbills. | (picture only) | Rain, ferns and a pair of hornbills live inside |
| vo04 | At night, the fireflies pretend that somebody is home. | (picture only) | Night: fireflies fill the empty windows like lamps |
| vo05 | In Malaysia, it's called an abandoned project. | Abandoned project / projek terbengkalai | Rows of empty houses disappearing in the jungle, a hornbill flies over the road |
| vo06 | So before you sign, or pay anything, ask for two things. | Before you sign, or pay anything / Ask for 2 things | A sales gallery with a model of pretty houses; the hornbill outside the window looks stern |
| vo07 | The developer's licence. And the permit to advertise and sell. | 1 Developer's licence / 2 Permit to advertise and sell | The hornbill as a schoolteacher on the desk; the words write themselves on two sealed papers |
| vo08 | Then check them yourself, on the housing ministry's website. It's called Teduh. In Malay, that means sheltered. | Check them on Teduh, the housing ministry's website / Teduh = sheltered | A couple under the wide crown of a rain tree looks it up on a phone, dry in the rain |
| vo09 | And sometimes, somebody comes back. And the house wakes up. | (picture only) | The house is finished: a new blue door is carried in, a painter on the ladder, the hornbills on the roof |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- Malay: lesen pemaju, and permit iklan dan jualan.
- A licence is no guarantee. Teduh lists abandoned projects too.

Voice: local Kokoro, the house voice, slower than usual, with room for the pictures.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.05` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Teduh, the housing ministry's site, shows a developer's licence, the advertising and sales permit, progress, and late, sick and abandoned projects | [Bernama](https://bernama.com/bm/news.php?id=2604153), [RinggitPlus](https://ringgitplus.com/ms/blog/berita-kewangan-peribadi/anda-boleh-semak-rumah-sebelum-beli-guna-portal-teduh.html), search results, **not opened** |
| Developers of private housing need a licence, and a permit to advertise and sell | [Selangor housing board guide for buyers, 2021](https://lphs.gov.my/storage/files/ac562881-96fc-4ce6-94ca-fd15cbb6d8dd/PDF/PANDUAN_PEMBELI_RUMAH_22_APRIL_2021.pdf), search result, **not opened** |
| Some abandoned projects are finished after all | [The Sun, December 2026](https://thesun.my/news/malaysia-news/1793-sick-abandoned-housing-projects-revived-since-2023-nga/): 38 abandoned projects solved and 1,755 sick ones finished or back on track since 2023, search result, **not opened, no number in the video** |
| "Teduh" means sheltered in Malay | Common knowledge; the site's name is also short for Transforming and Empowering Data Usage in Housing |

**Not claimed:** that a licence keeps a project from stopping. The small print says so.

**Watch out:** the government plans a new property development law to replace the Housing Development Act 1966. Check before posting that the two papers and the site still have these names.

**Close to other videos:** `late-keys` (3 January) is about keys that come late. This one is about keys that never came.
