# You can walk to Tokyo from this condo. In slippers. Sentral Suites, KL Sentral

40.7 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro bm_george (local, free) · original music

**Open loop (0:00):** you can walk to Tokyo from a condo in Kuala Lumpur? In slippers?
**The catch, straight away (0:03):** well, you walk the first 420 metres.
**Close (0:22):** "Hello, Tokyo." And everybody looks at the slippers.
**Second loop (0:30):** is it really that close? Don't take our word for it: bring your slippers and time the walk before you buy.
**Loop (0:38):** "Passport. Suitcase. Shoes?" The traveller looks down at two bunny slippers, which is frame 0.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | You can walk to Tokyo from this condo. In slippers. | Two bunny slippers, close. Pull back: a traveller in pyjamas with a yellow suitcase, at the condo door, next to a signpost | YOU CAN WALK TO TOKYO · IN SLIPPERS · (signpost) TOKYO 5,300 KM |
| 0:03 | Well. You walk the first four hundred and twenty metres. | A link bridge over a traffic jam. A tape measure unrolls ahead of the slippers | WELL. YOU WALK THE FIRST 420 METRES |
| 0:07 | Link bridges, covered walkways, and you're at KL Sentral. | The bridge turns into a covered walkway; a station sign drops in on chains | LINK BRIDGES · COVERED WALKWAYS · AND YOU'RE AT KL SENTRAL |
| 0:10 | After that, everything has wheels. Or wings. | The traveller hops on the suitcase. It rolls; then it grows wings | EVERYTHING HAS WHEELS · OR WINGS |
| 0:13 | Some airlines take your suitcase right there. Then the airport train, twenty eight minutes, non-stop. | The suitcase rides the bag drop belt and waves goodbye. A train window, a traveller fast asleep | SOME AIRLINES TAKE YOUR SUITCASE RIGHT THERE · AIRPORT TRAIN, 28 MIN, NON-STOP |
| 0:19 | One flight. About seven hours. | A paper plane; the traveller rides on top, the suitcase flies behind | 1 FLIGHT · ABOUT 7 HOURS |
| 0:22 | Hello, Tokyo. Nice slippers. | Fuji, a red tower, cherry trees, a crossing. An office worker, a school child, a lady with an umbrella and a shiba all look down | HELLO, TOKYO · NICE SLIPPERS |
| 0:24 | This is Sentral Suites. Three towers, one thousand four hundred and thirty four homes. And it's finished. | The condo in paper: three towers rise, 1,434 windows light up one by one, a hand stamps it | SENTRAL SUITES · KL SENTRAL, KUALA LUMPUR · 3 TOWERS · 1,434 HOMES · AND IT'S FINISHED |
| 0:30 | So don't take our word for it. Bring your slippers, and time the walk before you buy. | The picture of the project; then the bridge again, with a stopwatch | DON'T TAKE OUR WORD FOR IT · ARTIST'S IMPRESSION · TIME THE WALK BEFORE YOU BUY |
| 0:35 | Comment Sentral for the details, and follow Senang Homes. | The ask | COMMENT "SENTRAL" FOR THE DETAILS · FOLLOW |
| 0:38 | Passport. Suitcase. Shoes? | The front door, two ticks, one question | PASSPORT ✓ · SUITCASE ✓ · SHOES? |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print changes with the scene: "About 420 m to KL Sentral station. The rest is train and plane. Paper model, not to scale." / "KLIA Ekspres to Terminal 1. Bag drop: selected airlines. Check trains and flights first." / "Paper towers: 1 window = 1 home, simplified. Leasehold to 2115. Details may change."

## Where each claim comes from

| Claim | Source |
|---|---|
| Three towers, 1,434 homes, completed, leasehold to 2115, commercial title, by MRCB; about 420 m to KL Sentral over link bridges and covered walkways through NU Sentral | senanghomes.com/projects/sentral-suites/, read 25 Dec 2026 |
| 458, 458 and 518 homes per tower (the windows) | The developer's public brochure |
| 650 to 1,166 sq ft; from RM770,000 for 650 sq ft, price list of 21 Nov 2026 (Instagram caption only) | senanghomes.com, same page |
| Airport train: about 28 minutes, non-stop, KL Sentral to KLIA Terminal 1 | kliaekspres.com/about-us |
| Some airlines take bags at KL Sentral | Malay Mail, 24 Feb 2026; kliaekspres.com flight check-in page |
| Kuala Lumpur to Tokyo without a stop, about 7 hours | flightconnections.com, flightsfrom.com (6 h 40 to 7 h 25) |
| 5,300 km | Our own sum between the two cities: 5,327 km, rounded |

Not claimed: that the walk is covered or indoors all the way, how many minutes the walk takes (the film asks people to time it), rental or price growth, short stays, a view, homes left.

## Rebuild
`tools/tts.py` (bm_george, 1.17) → `tools/align.py` (vo02 word times were then set by hand from the wave) → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
