# The sea just ate your garden. It's not yours any more.

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the wave with teeth, the hungry river and the coast tiles are new. Logo top right for the whole video.

38 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The sea just ate your garden. And now, it's not yours any more. | THE SEA ate your garden, NOT YOURS any more | A wave bites off the garden. A sign says STATE LAND |
| vo02 | That's really the law. When the sea moves in, that piece of land goes to the state. | THAT'S THE LAW, THE SEA MOVES IN, THAT PIECE goes to the state | On the plan the water crosses the border, and the piece floats away with a stamp |
| vo03 | Nobody has to sign anything. The water moves, and your land gets smaller. | NOBODY SIGNS, YOUR LAND gets smaller | The wave eats the form too. The goose ends up on a very small island |
| vo04 | Rivers can do it too. A hungry river, can take a whole back yard. | RIVERS TOO, A HUNGRY RIVER | A river takes the hornbill's laundry, then the yard |
| vo05 | So when the sea goes back out, you get a bigger garden? Nope. Your border stays where it is. | THE SEA GOES BACK, BIGGER GARDEN?, NOPE, YOUR BORDER STAYS | The goose sets up a beach umbrella on the new sand. A border post drops in front of it |
| vo06 | And it's happening right now. About fifteen percent of Malaysia's coast, is being washed away. | RIGHT NOW, ABOUT 15% of Malaysia's coast | Twenty pieces of beach. Three are washed off |
| vo07 | So before you buy by the water, measure. The land on the paper, may already be in the sea. | BUYING BY THE WATER?, MEASURE, THE LAND ON PAPER may be in the sea | The goose rolls out a tape. The land on the title has fish in it |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The garden and the wave: first frame |

Small print, as on screen: "Land the shoreline has moved over." "National Land Code, Section 49." "When the shoreline itself moves, not one high tide. Section 49." "When the river bed moves over your land. Section 49." "With one small exception, in Section 353." "1,348 km of 8,840 km is eroding. National Coastal Erosion Study, 2015." "Ask a licensed land surveyor. Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

National Land Code (Revised 2020), Act 828 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20201015_828_BI_WJW015175%20National%20Land%20Code%20Act%20828%20(Pewartaan).pdf)), read on 26 Dec 2026. The coast figure is from the National Coastal Erosion Study 2015: [The Star, 2017](https://www.thestar.com.my/news/nation/2017/12/18/15-of-coastline-being-eroded-dr-wan-junaidi-rm90mil-allocated-for-erosion-control-project/), where the minister gives about 15%, and [Eco-Business](https://www.eco-business.com/news/long-overlooked-east-malaysias-disappearing-shorelines-in-spotlight-as-government-tackles-coastal-erosion/).

| Claim | Section |
|---|---|
| When the shoreline or a river bed moves over your land, that part stops being yours and belongs to the state | Act 828, 49 |
| When the shoreline or river bed moves back, your border does not move out with it | 49 |
| The shoreline is the high-water mark of ordinary spring tides, so one very high tide does not count | 5 |
| The small exception for a sea wall or river wall the owner built lawfully | 353(2)(ii) |
| A new title can be issued for land partly taken by the sea or a river | 166(1)(f) |
| 1,348 km of 8,840 km of coast is eroding, about 15% | National Coastal Erosion Study 2015 |

Left out of the film: Sabah and Sarawak have their own land laws, but the 15% covers the whole country. The study is from 2015; we found no newer national figure.
