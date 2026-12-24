# TRX vs Merdeka 118 (facts, side by side)

**Style (owner, 2026-12-24): flat, colourful science-cartoon look, "in Kurzgesagt style".** For this video only; the standing choice for the next ones is still paper collage. World, birds and copy are our own. Logo top right for the whole video.

Length: 32.7 s. The kingfisher roots for TRX, the hornbill for Merdeka 118. A scoreboard counts the rounds. Towers, land, malls and the viewing deck are drawn to scale.

- **Hook (0-3 s):** "Only one of these has homes you can buy." On screen from frame 0: "TRX OR 118? WHICH ONE HAS HOMES?"
- **Open loop:** which one has the homes?
- **Second loop:** it's 2-2, so the homes decide it.
- **Close:** TRX has finished homes. Merdeka 118 has none on sale yet.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Only one of these has homes you can buy. | TRX OR 118? WHICH ONE HAS HOMES? | Two birds face off under a house on a balloon, one tower on each side |
| vo02 | Taller? Merdeka one one eight, by over two hundred metres. | TALLER? 454 m, 679 m, 225 m more. Score 0-1 | The hornbill flies up the tower past the kingfisher on TRX, a counter runs to 679 m |
| vo03 | More land? TRX. Seventy acres, against forty. | MORE LAND? 70 acres, 40 acres. Score 1-1 | The skyline folds flat into two floating plots seen from above |
| vo04 | Bigger mall? TRX, again. | BIGGER MALL? 1.3M SQ FT, ABOUT 0.8M SQ FT. Score 2-1 | Two shopping bags with faces; the TRX bag swells and nudges the other |
| vo05 | Higher view? Merdeka one one eight. Over five hundred metres up. | HIGHER VIEW? 500 m+, TRX tower: 454 m. Score 2-2 | Visitors on a glass deck above the clouds, the top of the TRX tower below them |
| vo06 | Two all. So who has the homes? | TWO ALL! WHO HAS HOMES? | The house drops between the birds; we fly in through its door |
| vo07 | TRX. Two projects finished, one more selling. | TRX HAS HOMES. 2 finished, 1 selling. Score 3-2 | Windows light up in two blocks, the third is an outline with a crane |
| vo08 | Merdeka one one eight? None on sale yet. Launch target: twenty twenty seven. | NONE ON SALE YET. LAUNCH TARGET: FIRST HALF OF 2027 | Dashed outlines behind a fence, a calendar page tears off |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the opening city, the birds wave |

Small print, vo02 to vo08: "Public figures, Dec 2026." plus what is to scale in that scene.

Scale: towers and deck by height (widths are drawn about 1.5x). Land by area (70 acres = 415 px square, 40 acres = 314 px). Malls by the front of the bag (400 px and 314 px square). Land layouts, the condo blocks and the dashed outlines are sketches, not plans.

## Rebuild

- Voice: local Kokoro `bm_george`, 1.18x. `python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py`, then `python tools/build.py`. Malay names get their sounds from `tools/say.tsv`.
- Music: "Pilates and Yoga" (Arulo), Mixkit Free License: `curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3`
- Render: `npm run render -- -q delivery --keyframe-interval 2 --max-bitrate 10M`, then loudness: `ffmpeg -i in.mp4 -c:v copy -af loudnorm=I=-15:TP=-1.5 -t 32.7 -ar 48000 -c:a aac -b:a 192k -movflags +faststart out.mp4`

## Where each claim comes from

Read from search extracts on 24 Dec 2026. The news sites were blocked, so the full pages were not opened.

| Claim | Source |
|---|---|
| Merdeka 118 is 678.9 m | arch2o.com/merdeka-118, thestar.com.my (11 Dec 2026) |
| TRX's tallest tower, Exchange 106, is 453.6 m | skyscrapercenter.com, building 24971. Wikipedia also mentions 445.5 m; "over two hundred metres" holds for both |
| TRX is 70 acres | theedgemalaysia.com/node/737948 |
| Merdeka 118 precinct is 40 acres, both stadiums included | thestar.com.my (25 May 2026). Wikipedia says 19 acres; TRX is bigger either way |
| The Exchange TRX has 1.3 million sq ft to let | edgeprop.my/content/1907851 |
| 118 Mall has about 0.8 million sq ft to let | MARC Ratings, Oct 2026: 750,324 sq ft. klmalls.com: about 800,000 |
| The View at 118 is over 500 m up, open from 15 Dec 2026 | thestar.com.my (11 Dec 2026), rustourismnews.com (15 Dec 2026). That is higher than the whole of Exchange 106 |
| TRX: two finished, one selling | TRX Residences and Core Residence are complete; Beverly Residence is on senanghomes.com, ready Q2 2032 |
| Merdeka 118: no homes on sale, launch target first half of 2027 | MARC Ratings, Oct 2026. The launch was first expected by the end of 2020, so say "target", never a promise |

**Not claimed:** which one is the better buy, prices, rents, or that TRX has no viewing deck.
**Name:** the tower was renamed Menara Merdeka Maybank in July 2026. The video keeps "Merdeka 118", which the press still uses.
**Recheck on posting day:** whether Merdeka 118 homes have launched. If they have, the hook is wrong.
**TikTok:** no project names or prices on screen (owner's rule).

Post captions: `post.yaml`.
