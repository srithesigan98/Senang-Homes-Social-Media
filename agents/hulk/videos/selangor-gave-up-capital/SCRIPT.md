# Selangor gave up its own capital

**Status: built 24 Dec 2026, not queued.** Best day to post: 1 February 2027 (Federal Territory Day, a Monday).

**Style:** the flat, colourful science-cartoon look, voice and birds of `who-builds-best` and `the-other-14`. World, characters and copy are our own. Logo top right for the whole video.

40 s (20 bars of music), loops into its first frame.

**One object: the gold star that marks the state capital.** Coral is Selangor, blue is KL. The star goes Klang, KL, Klang, Shah Alam, and in the last seconds back to KL, where the film starts.

- **Hook (0-2 s):** "Selangor gave up its own capital." In the first frame KL is already climbing out of the map.
- **Open loop:** what do you do with a hole in the middle of your state?
- **Second loop:** why does an old line on a map matter to a buyer?
- **Close:** check the land title before you sign: KL or Selangor.
- **CTA (owner's words):** "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Selangor gave up its own capital. | SELANGOR GAVE UP ITS OWN CAPITAL | The real outline of Selangor, with a face. The KL piece, star on its towers, pulls loose and lands outside |
| vo02 | Since 1880, that had been Kuala Lumpur. | 1880, Kuala Lumpur is the capital | Rewind. KL drops back in, now three huts. The star hops from Klang to KL |
| vo03 | Then, in 1974, KL became a federal territory. | 1974, KL becomes a federal territory | The year rolls. KL steps out on two legs, turns blue, picks up a suitcase and waves |
| vo04 | And Selangor had a hole in the middle. | A HOLE in the middle of Selangor | KL walks off, the star falls into the hole. Music stops. The hornbill and the kingfisher look down |
| vo05 | It needed a new capital. So, Shah Alam. | NEW CAPITAL, Shah Alam, 1978 | The star jumps out, touches Klang, lands on Shah Alam. KL drops back into its place, still blue |
| vo06 | And on the border, up went this arch. Selangor's goodbye to KL. | THIS ARCH, Selangor's goodbye to KL | We dive into the line. The arch rises on it. Goose (Selangor) and kingfisher (KL) wave, one tear |
| vo07 | That line still matters. Every 1st of February, this side sleeps in. That side goes to work. | THE LINE still matters, then 1 FEBRUARY, same road, same morning, HOLIDAY / WORK | A calendar page flips. On the right a hammock and two palms, on the left a traffic jam. A mole digs under the line all the while |
| vo08 | Buying a home? The line decides your land office, and which council sends the bill. | BUYING A HOME? then SAME CONDO? different land office, different council bill | The same condo on both sides. Signs drop above each. The bills fly in and both buildings jump |
| vo09 | The tricky part? Cheras is on both sides. | THE TRICKY PART, then CHERAS is on both sides | Back to the map. A green road sign lands on KL's edge and splits, blue and coral. The birds pull at it |
| vo10 | So before you sign, check the title. KL, or Selangor? | BEFORE YOU SIGN, then CHECK THE TITLE, KL or Selangor? | The goose is about to sign. The hornbill's magnifier stops at STATE, which rolls from KL to Selangor |
| vo11 | Follow senanghomes, for more info. | Follow senanghomes, for more info | Back out to the map. The star flies back to KL, KL starts to wobble: first frame |

Small print, as on screen:

- vo01: "Map simplified. Kuala Lumpur is drawn larger."
- vo02: "Before 1880, the capital was Klang."
- vo03: "Federal Territory of Kuala Lumpur, 1 February 1974."
- vo05: "Klang filled in from 1974. Shah Alam took over on 7 December 1978."
- vo06: "Kota Darul Ehsan, on the Federal Highway. Opened 3 January 1982. Drawing simplified."
- vo07: "Federal Territory Day is a public holiday in KL, Putrajaya and Labuan, but not in Selangor."
- vo08: "The council bill is the assessment tax (cukai taksiran). Your Selangor council depends on the address."
- vo09: "The Selangor side is run by the Kajang or Ampang Jaya council, the KL side by DBKL."
- vo10: "Buying new, with no title yet? Look for the state in the sale agreement."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` teaches it Selangor, Kuala Lumpur, Shah Alam, Cheras and Senang.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the car horn; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word. The state outlines in it come from Natural Earth (1:10m, public domain), simplified.

## Where each claim comes from

Only the Constitution was read as a document. The rest was read as search summaries of the pages named, on 24 Dec 2026.

| Claim | Source |
|---|---|
| KL was part of Selangor and was taken out of it | Federal Constitution, Article 1(4): "The territory of the State of Selangor shall exclude the Federal Territory of Kuala Lumpur established under the Constitution (Amendment) (No. 2) Act 1973" ([FAOLEX copy](https://faolex.fao.org/docs/pdf/mal132821.pdf)) |
| Capital of Selangor since 1880, moved from Klang | [History of Kuala Lumpur](https://en.wikipedia.org/wiki/History_of_Kuala_Lumpur) |
| Federal territory from 1 February 1974 | [1974 agreement](https://en.wikipedia.org/wiki/1974_Federal_Territory_of_Kuala_Lumpur_Agreement) |
| KL lies inside Selangor, all round | [Kuala Lumpur](https://en.wikipedia.org/wiki/Kuala_Lumpur), and the outlines themselves |
| Klang in between, Shah Alam from 7 December 1978 | [List of capitals](https://en.wikipedia.org/wiki/List_of_capitals_in_Malaysia), [MBSA](https://mbsa.gov.my/en-my/infoshahalam/kenalishahalam/Pages/sejarah_shah_alam.aspx) |
| The arch marks the handover, on the border, opened 3 January 1982 | [Kota Darul Ehsan](https://en.wikipedia.org/wiki/Kota_Darul_Ehsan) |
| 1 February is a holiday in KL, Putrajaya and Labuan only | [Federal Territory Day](https://www.officeholidays.com/holidays/malaysia/federal-territory-day) |
| Separate land offices and councils | KL: the Federal Territories land office (PTGWP) and DBKL. Selangor: its own land offices and local councils |
| Cheras is on both sides | [Cheras](https://en.wikipedia.org/wiki/Cheras,_Kuala_Lumpur), [EdgeProp](https://www.edgeprop.my/content/1908460/delineation-between-selangor-kl-be-finalised-next-year-%E2%80%94-amirudin) |
| The sale agreement names the state | [Schedule H](https://www.hba.org.my/laws/housing_reg/2002/schedule_h.htm) has a State field for the land |

**Left out on purpose:** what Selangor was paid (we found the figure only in an opinion piece, so we say "gave up", not "gave away"), who built the arch (sources differ), and different price floors for foreign buyers (guides differ).
