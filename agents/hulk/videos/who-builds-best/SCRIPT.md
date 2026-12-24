# Who builds Malaysia's best homes? (the crown that fits nobody)

**Status: built 24 Dec 2026, 34 s.** Queued in `video_plan.yaml` for 22 Jan 2027, 20:30 MYT. How it turned out: `REVIEW.md`. Captions: `post.yaml`.

**Style (owner, 2026-12-24): "write the script for kurzgesagt style".** Flat, colourful science-cartoon look: deep space, saturated colours, round planets with faces, soft glows, one long zoom from space down to a front door. World, characters and copy are our own. Logo top right for the whole video.

34 s (30.5 s of voice plus gaps, 17 bars of music), loops into its first frame.

**One object: a golden crown.** It flies like a comet from planet to planet, tries each one on and never stays. In the end it shrinks and fits one small building.

- **Hook (0-2 s):** "Who builds Malaysia's best homes?" On screen from frame 0: "WHO BUILDS THE BEST HOMES?"
- **Open loop:** who gets the crown?
- **Second loop:** none of them, so what do I check?
- **Close:** ask for the QLASSIC score.
- **What the buyer takes away:** a question to ask before signing, and the range to compare the answer with.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Who builds Malaysia's best homes? | WHO BUILDS THE BEST HOMES? | Already moving: the crown skids off one planet's head and three planets stretch to catch it |
| vo02 | The biggest seller? EcoWorld. But under half of that was homes. | ECOWORLD SELLS THE MOST, then UNDER HALF of what it sold was homes: 48% HOMES, 44% INDUSTRIAL, 8% COMMERCIAL | The crown lands. The planet opens like an orange into three slices, drawn to scale: houses, factories, shops. The crown drops through the gap |
| vo03 | Affordable homes? Scientex. Almost fifty thousand built. | SCIENTEX, AFFORDABLE HOMES, counter runs to ALMOST 50,000 | Tiny houses pop up all over the planet, one house for every 1,000. The crown gets stuck on the rooftops and bounces off |
| vo04 | Top of the awards? Sime Darby Property. Three years running. | SIME DARBY PROPERTY, NO. 1 DEVELOPER AWARD, then NO. 1, THREE YEARS RUNNING: 2024, 2025, 2026 | Three trophies swing round the planet like moons. The crown settles, the planet smiles, then it starts to wobble |
| vo05 | So who gets the crown? | WHO GETS THE CROWN? | Music stops. The crown hangs in space, all three planets look up |
| vo06 | None of them. You live in a building, not a brand. | A BUILDING, NOT A BRAND | The crown falls. We dive after it through clouds and over a city. It shrinks and lands on one small, surprised building. It fits |
| vo07 | Finished buildings can get a score. It's called QLASSIC. | CHECKED + SCORED, workmanship, out of 100, then QLASSIC | The hornbill in a hard hat checks tiles, a door and paint. Ticks fly into a dial |
| vo08 | Four big developers average seventy eight to eighty six. | BIG DEVELOPERS AVERAGE 78 TO 86 | A ruler from 0 to 100, drawn to scale. Four unnamed flags land at 78, 82, 84 and 86, and the stretch between them glows |
| vo09 | So before you sign, ask for it. Not built yet? Ask for their last one. | BEFORE YOU SIGN: ASK FOR THE SCORE, then NOT BUILT YET? ASK FOR THEIR LAST ONE | A pen stops just above the contract. Then an empty plot with a crane; an arrow hops to the finished building beside it |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | We pull back out to space. The crown takes off again and flies into the first frame |

Small print, one line per scene:

- vo02: "Latest full-year sales, big listed developers. EcoWorld: 12 months to Oct 2026."
- vo03: "Company count, Nov 2026. 'Affordable' is the company's own definition."
- vo04: "The Edge Malaysia Top Property Developers Awards. They score money as well as quality."
- vo07: "QLASSIC is run by CIDB. It checks a sample, so still inspect your own unit. Not every building has a score."
- vo08: "Averages from four developers' own reports, 2025 and 2026."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` needs `QLASSIC` as `kjˈuː lˈæsɪk` ("Q-lassic"); the other names come out right.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word, so a new voice line moves the picture with it. The three facts drawn to scale (the 48/44/8 slices, one house per 1,000 homes, the four scores) are constants near the top.

## Where each claim comes from

Read on 24 Dec 2026. EcoWorld, Gamuda and the awards were read as full articles; the rest from search extracts, because the sites are blocked here.

| Claim | Source |
|---|---|
| EcoWorld sold the most | RM5.55bn, year to Oct 2026 ([EdgeProp](https://app.bigdata.com/documents/4BF75155767485520F314E07EE4B8133)). Next: SP Setia RM5.11bn ([EdgeProp](https://www.edgeprop.my/content/1915445/s-p-setia-beats-fy2025-sales-target-rm511b-pivots-industrial-growth-and-de-gearing)), Sime Darby Property RM4.2bn ([company](https://www.simedarbyproperty.com/press-releases/sime-darby-property-achieves-highest-profit-and-record-sales-fy2025)), IOI RM3.91bn, Sunway RM3.8bn ([company](https://sunwayproperty.com/news-events/after-record-sales-in-2025-sunway-property-sets-stage-for-further-growth-in-2026/)), Gamuda RM3.2bn ([EdgeProp](https://app.bigdata.com/documents/00B44B579498B1A0AB6509B73737109F)). The years end in different months |
| Under half of it was homes | Homes 48%, industrial 44%, commercial 8% (same EcoWorld article) |
| Scientex, almost 50,000 | 48,754 on 18 Nov 2026 ([company profile](https://scientex.com.my/wp-content/uploads/2026/11/Scientex-Corporate-Profile_20261118.pdf)); its website now says 49,506 |
| Sime Darby Property, three years running | No. 1 in 2024, 2025 and 2026 ([EdgeProp](https://app.bigdata.com/documents/EA2BC2759EBF759E0A9F25BF515959F6)) |
| Averages of 78 to 86 | Matrix Concepts 77.8%, year to Mar 2026 ([report](https://annualreport.com.my/mchb-2026/wp-content/uploads/2026/07/MCHB-Integrated-Annual-Report-2026.pdf)); Mah Sing 82.33%, 2025 ([Asia Records](https://asiarecords.com/mah-sing-corporation-recognised-by-asia-records-for-excellence-in-quality-housing-delivery-across-township-and-high-rise-developments/)); Sime Darby Property 84%, 2025 ([report](https://www.simedarbyproperty.com/sites/default/files/2026-04/SDP%20IAR2025.pdf)); IJM property division 85.5%, year to Mar 2026 ([report](https://ir2.chartnexus.com/ijm/docs/ar/ar2026.pdf)) |
| QLASSIC is a workmanship score for finished buildings | [CIDB](https://www.cidb.gov.my/eng/qlassic-quality-assessment-system-for-building-construction-works/). It checks a sample ([MBAM](https://mbam.org.my/wp-content/uploads/2023/03/Article-QA-on-QLASSIC-Defect-Inspector-and-VP.pdf)) |

**Not claimed:** that any developer is bad, that Scientex is the cheapest in the country (nobody publishes a fair comparison), that a score is a promise about one unit, or which developer to buy from.
**Left out on purpose:** the developers who fell behind. Naming them could start a fight with companies whose homes we list. Also profits and prices (no prices on screen, TikTok).
**Fairness:** on 24 Dec 2026 senanghomes.com lists nothing by the three named developers, so we are not promoting our own stock.
**Names:** plain text in our own lettering, never company logos. No project names.
**Recheck on posting day:** the Scientex count, and whether SP Setia or Sime Darby Property has reported 2026 sales above EcoWorld's (both report around late February 2027).
