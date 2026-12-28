# This train station is a person

**Status: built 27 Dec 2026. Posts on 21 April 2027. The owner approved it on 28 Dec 2026, so it is ready on the calendar.**

**Style:** the flat, colourful science-cartoon look, hornbill in the lead. World, characters and copy are our own. Logo top right for the whole video.

40 s, 20 bars of music at 120 beats a minute, loops into its first frame.

**One name, handed on.** A boy lands from Sumatra, starts a village, and the village, the station and the mosque end up with his name. His wooden house sits on level seven of a car park.

- **Hook (0-1.9 s):** a train station with a face and a songkok. "This train station is a person."
- **The turn (2.2-5.2 s):** the picture climbs seven floors of parked cars and finds a kampung house on top.
- **The story (5.6-20.6 s):** the boat, the land by the river, the village, one name plate that is copied twice, the towers, and the hornbill in front of the one house that stays.
- **The part people remember (21-30.4 s):** 24 numbered pieces of wood fly apart, sleep in a box for three years, and fly back together on a roof.
- **What the viewer takes away:** the next time the train says "Abdullah Hukum", look up.
- **Loop:** the picture drops back down the car park to the station. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This train station is a person. And his house is on level seven. Of a car park. | THIS TRAIN STATION IS A PERSON. HIS HOUSE IS ON LEVEL 7 OF A CAR PARK | The station blushes. Seven floors of cars go by. BEEP! |
| vo02 | Abdullah Hukum came from Sumatra, with his dad. He was fifteen. | HE CAME FROM SUMATRA. HE WAS FIFTEEN | A boat, a father, a boy, a hornbill on the mast |
| vo03 | He got some land by the river, and started a village. | HE GOT SOME LAND BY THE RIVER AND STARTED A VILLAGE | A sign goes in, a river comes through, three houses pop up |
| vo04 | The village took his name. Then the station took the village's name. | THE VILLAGE TOOK HIS NAME. THE STATION TOOK THE VILLAGE'S NAME | The hornbill carries the name plate from him to the gate to the station |
| vo05 | Then the towers came, and the village had to go. But not this house. | THEN CAME THE TOWERS. THE VILLAGE HAD TO GO. BUT NOT THIS HOUSE | Towers in sunglasses. The houses leave with suitcases. The hornbill opens its wings: "NOT THIS ONE!" |
| vo06 | They labelled every piece of wood. Took it apart. And put it to sleep for three years. | EVERY PIECE GOT A LABEL. TAKEN APART. ASLEEP FOR 3 YEARS | Numbers on every plank, everything floats apart, a crate in a night cap |
| vo07 | Then a small crew built it again, on top. And the mosque up there has his name too. | BUILT AGAIN ON TOP. THE MOSQUE UP THERE HAS HIS NAME TOO | Three birds in helmets, planks flying home. The mosque is drawn plainly, without a face or a joke |
| vo08 | So when the train says Abdullah Hukum, look up. | WHEN THE TRAIN SAYS HIS NAME, LOOK UP | The hornbill leans out of the front window |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Everybody waves from level seven, then all the way down |

Small print, as on screen:

- vo01: "Abdullah Hukum LRT and KTM station, Kuala Lumpur." Then: "On top of a seven-storey car park at KL Eco City, as reported in 2016."
- vo02: "News reports: he came in 1850, aged 15. Accounts of his life differ."
- vo03: "Kampung Sungai Putih, between today's Jalan Bangsar and the Klang River."
- vo04: "Later called Kampung Haji Abdullah Hukum. The LRT station opened in 1998."
- vo05: "The village made way for KL Eco City."
- vo06: "Wood repaired in Melaka, then kept in a store for 3 years and 2 months."
- vo07: "Rebuilt in 2016 in about three months, with a new roof. Drawings are not to scale."
- vo08: "Want to visit? Ask the building first."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` sets how Senang, Abdullah and Hukum are said.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.2` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

The sounds were made for the earlier reels in this series, except `horn.ogg` (two notes, two toots) and `chime.ogg` (three bells), both made here from sine waves.

## Where each claim comes from

All pages were opened and read on 27 Dec 2026, except where it says otherwise.

| claim | source |
|---|---|
| The station is named after him, and carries the village's name | [FMT, 5 Aug 2022](https://www.freemalaysiatoday.com/category/top-lifestyle/2022/08/05/abdullah-hukum-village-head-who-unified-the-races), [Malay Mail / Bernama, 25 Sep 2016](https://www.malaymail.com/news/malaysia/2016/09/25/history-of-abdullah-hukum-continues-to-be-preserved-in-kl-eco-city-granddau/1213521), [Wikipedia: Abdullah Hukum station](https://en.wikipedia.org/wiki/Abdullah_Hukum_station) (named after the village; LRT opened 1 Sep 1998) |
| Real name Muhammad Rukun, of Kerinci descent. Came with his father in 1850, aged 15 | Malay Mail 2016; [FMT Bahasa / Bernama, 22 Sep 2016](https://www.freemalaysiatoday.com/category/bahasa/2016/09/22/di-tengah-kl-eco-city-sebuah-rumah-kampung-100-tahun); FMT 2022 |
| He was given land for a new settlement at Sungai Putih, "now the area surrounding Jalan Bangsar". Kampung Sungai Putih was later called Kampung Haji Abdullah Hukum | FMT 2022 |
| The kampung was replaced by KL Eco City | FMT 2022; FMT Bahasa 2016 |
| Every piece of wood was recorded and marked before the house was taken down, from Sept 2012, over three months. The wood was treated in Melaka, then stored in Rawang for 3 years 2 months | FMT Bahasa 2016 (the conservation contractor) |
| Rebuilt on the top floor of the seven-storey car park building at KL Eco City, on "Tingkat 7". Ten workers, about three months, a new roof, and one main post changed | FMT Bahasa 2016 |
| Masjid Jamek Abdullah Hukum is in the same building, on top of the parking | FMT Bahasa 2016; Malay Mail 2016 |

**Left out, because the reports do not agree or could not be confirmed:** how old he was when he died (108 in Bernama's report, other ages elsewhere); that he named Bangsar's road (one version only, and `bangsar-two-names` already tells that story); whether visitors can go up to the house today.
