# This house isn't his to sell

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 25 March 2027, the owner has not approved one.

**Style:** hand-painted Japanese animated film, as the owner asked on 26 Dec 2026 ("next content batch in ghibli style"). Only the feeling is borrowed: characters, places and copy are our own, and posts do not name any studio. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

42.1 s, loops into its first frame.

**The cast:** a mouse-deer in a mustard tie who sells what he does not own (the trickster of Malay folk tales, drawn anew), a careful young tapir with a small red backpack, a hornbill at the land office, an elephant from the bank, and the real owner.

- **Hook (0-2 s):** "This mouse-deer is selling a house. It isn't his." On screen from frame 0: This house isn't his to sell
- **Open loop:** so whose house is it?
- **Second loop:** how would a buyer find out?
- **Close:** an official search shows the name on the title, and it belongs to a tiger
- **What the buyer takes away:** before paying anything, match the name on the title with the seller's IC
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This mouse-deer is selling a house. It isn't his. | This house isn't his to sell | The mouse-deer spreads his arms in front of a white bungalow |
| vo02 | He has the keys. He has the photos. He even has a very nice tie. | "Keys? Yes.", "Photos? Yes.", "Nice tie? Oh yes.", one after another | He dangles the keys |
| vo03 | Five more buyers are coming, he says. So pay him today. | "Pay me today!" | He taps his watch, the tapir worries |
| vo04 | But there's one thing he can't borrow. The name on the title. | The name on the title | A title on a table. The owner line gets a red ring and a question mark |
| vo05 | In Malaysia, anyone can ask the land office who owns a piece of land. | Anyone can ask, at the land office | The hornbill behind a high counter |
| vo06 | It's called an official search. And the answer comes with a stamp. | Official search | The stamp comes down |
| vo07 | It can also show a bank, still holding on to the house. | A bank loan shows up on the search too | An elephant in a pinstripe suit holds the ribbon tied round the house |
| vo08 | So before any money leaves your pocket, match the name. The title, and the seller's I.C. | Match the name: title = seller's IC | The tapir compares two papers, the mouse-deer sweats |
| vo09 | And this house? It belongs to a tiger. | The real owner | A tiger in batik and hair curlers stands in the doorway with a watering can |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- Peninsular Malaysia, for a small fee.
- Ask for a "carian rasmi".

Voice: local Kokoro, the house voice, a little slower than usual.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.1` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Anyone can search the land office register, for a fee | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 384 (private search) and 385 (official search), **read** |
| An official search certificate names the registered owner and comes under the Registrar's hand and seal | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 385, **read** |
| It also shows entries still in force, such as a bank's charge or a caveat | [National Land Code, Act 828](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20%28Pewartaan%29.pdf), section 385, **read** |
| Match the name on the title with the seller's IC before paying | [Malaysian Bar on title searches](https://www.malaysianbar.org.my/article/about-us/committees/conveyancing-practice/importance-of-a-property-title-search), [EasyLaw on carian rasmi](https://www.easylaw.com.my/what-is-carian-rasmi), search results, **not opened** |

**Not claimed:** that a search stops every fraud. Titles and identity cards can be forged too, which is why a lawyer still does the sale.

**Simplified:** Sabah and Sarawak have their own land laws. A flat without a strata title yet is not in the register under the buyer's unit: the developer or the master title has to be checked instead.

**Close to other videos:** `scan-your-agent` (6 March, checking an agent) and `frozen-house-sale` (10 March, caveats). This one is about the owner's name.
