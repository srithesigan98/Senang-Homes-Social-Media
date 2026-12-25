# Skip your condo fee, lose your TV

**Status: built 25 Dec 2026, not scheduled.** Waiting for the owner's date.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

42 s, 21 bars of music, loops into its first frame.

**One object: a TV.** It is carried off in the first three seconds, turns up in the lorry and at the auction, and at the end the whole story turns out to have been on its screen.

- **Hook (0-3 s):** "Skip your condo fee, and they can take your TV." Two movers in blue caps walk off with it while the hornbill sits and shouts.
- **Open loop:** can they really do that, and what comes before it?
- **Turn (28 s):** but they can't lock you out of your own home.
- **Close:** short of money? Ask to pay bit by bit.
- **What the viewer takes away:** answer the letter within 14 days, or ask for instalments in writing. Do not ignore it.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Skip your condo fee, and they can take your TV. | SKIP YOUR CONDO FEE. LOSE YOUR TV | The hornbill watches a goose surfing on TV and throws a letter over its shoulder. Two movers lift the TV and run |
| vo02 | First, a letter. You get 14 days to pay. | FIRST, A LETTER. 14 DAYS TO PAY | A big envelope lands and opens. A round clock counts down from 14 |
| vo03 | After that, 10% interest a year. And your name can go up on the notice board. | AFTER THAT, 10% INTEREST A YEAR. YOUR NAME CAN GO ON THE NOTICE BOARD | The letter grows a red "+ 10%". A "NOT PAID" sheet with the hornbill's face lands on the lobby board |
| vo04 | Your access card can stop working. No more pool, either. | YOUR ACCESS CARD CAN STOP WORKING. NO MORE POOL | The hornbill in a swim ring taps its card: red light. Behind the glass the others float, one jumps in |
| vo05 | Renting it out? It hits your tenant too. | RENTING IT OUT? YOUR TENANT TOO | The goose is home with its shopping and its card is dead too. It thinks of the owner on a beach |
| vo06 | Still not paid? With a warrant, they can walk in and take your things. | STILL NOT PAID? WITH A WARRANT, THEY CAN WALK IN AND TAKE YOUR THINGS | Three knocks, the door opens, a kingfisher unrolls a warrant. Out go the plant, the TV and the sofa under the hornbill |
| vo07 | In 2017, they took TVs, and even rice cookers. | IN 2017, THEY TOOK TVs AND EVEN RICE COOKERS | A lorry with shelves. Three TVs and five steaming rice cookers fly in |
| vo08 | 14 days later, it can all be sold. | 14 DAYS LATER, IT CAN ALL BE SOLD | An auction. Lot 1 is the TV. Paddles go up, the hammer comes down, SOLD |
| vo09 | But they can't lock you out of your own home. A court said so in 2026. | BUT THEY CAN'T LOCK YOU OUT. A COURT SAID SO IN 2026 | Chains and a padlock burst off the hornbill's door. It walks in. A judge knocks twice |
| vo10 | Short of money? Ask to pay bit by bit. The rules allow it. | SHORT OF MONEY? ASK TO PAY BIT BY BIT | One long bill splits into five small ones, a coin for each. "OK!" |
| vo11 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The camera pulls back out of the TV. The hornbill is at home again, and here comes the next letter. First frame |

Small print, as on screen:

- vo01: "For condos, flats and other strata homes in Peninsular Malaysia."
- vo02: "Strata Management Act 2013, sections 34 and 78. Ignoring it without a good reason is an offence."
- vo03: "Counted by the day, unless the owners' meeting sets another rate." Then: "By-law 6(3), Strata Management Regulations 2015. The list can show your name, your unit and what you owe."
- vo04: "By-laws 6(4) and 6(5). Your card works again once everything is paid."
- vo05: "By-law 6(1): it covers your family, your tenant and anyone living in the home."
- vo06: "The Commissioner of Buildings gives the warrant. Daytime only, with an officer there. Sections 35 and 79."
- vo07: "Raids over unpaid fees, May to September 2017, as reported by national newspapers."
- vo08: "Unless you pay first, or ask the Magistrate's Court to give your things back."
- vo09: "Court of Appeal, 26 October 2026. They may still ask you to sign in each time."
- vo10: "By-law 6(6): the management may agree to instalments, in writing."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the gavel, coin, card reader, splash, knock, chain, lorry and footsteps; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

Read on 24 Dec 2026 on the official law site, [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management Act 2013 (Act 757) and the Strata Management (Maintenance and Management) Regulations 2015 (P.U.(A) 107/2015), Third Schedule, by-law 6 "Defaulters".

| Claim | Source |
|---|---|
| A letter first, 14 days to pay | Section 78(1): a written notice demanding payment, the period "shall not be less than two weeks from the date of service". Section 34(1) before strata titles are out. By-law 6(1)(a): a defaulter is an owner who has not fully paid "at the expiry of the period of fourteen days of receiving a notice" |
| Ignoring it is an offence | Sections 34(3) and 78(3): "Any proprietor who, without reasonable excuse, fails to comply with the written notice ... commits an offence" |
| 10% interest a year | By-law 6(2): "interest at the rate of ten per cent per annum on a daily basis or at such rate as shall be determined by the management corporation at a general meeting" |
| Your name on the notice board | By-law 6(3): a list "showing the names of the defaulting proprietors, their respective parcels and the amount", which it "may display ... on the notice boards in the building" |
| Your card can stop working | By-law 6(4): may "deactivate any electromagnetic access device such as a card, tag or transponder", until the sum "has been fully paid". There can be a small charge to switch it back on |
| No more pool | By-law 6(5): "may stop or suspend a defaulter from using the common facilities or common services" |
| It hits the tenant too | By-law 6(1)(b): any restriction "shall include his family or any chargee, assignee, successor-in-title, lessee, tenant or occupier of his parcel" |
| With a warrant they can walk in and take things | Section 79(1): "a warrant of attachment ... authorizing the attachment of any movable property belonging to the defaulting proprietor". 79(2): in the presence of the Commissioner or an officer. 79(4)(a): "may, in the daytime, effect forcible entry into any house or building". Section 35 says the same before strata titles |
| Sold 14 days later | Section 79(8): "If the sum due is not paid within fourteen days from the date of attachment, the property attached ... shall be sold by auction". 79(7): the Magistrate's Court |
| Pay bit by bit | By-law 6(6): "may enter into any instalment payment scheme in writing with a defaulter ... upon such terms and conditions as the management corporation shall deem fit" |
| 2017: TVs and rice cookers | [Malay Mail, 5 Sep 2017](https://www.malaymail.com/news/malaysia/2017/09/05/ministry-begins-enforcing-strata-act-with-condo-raids-seizure-over-unpaid-m/1458089), [The Star, 5 Sep 2017](https://www.thestar.com.my/news/nation/2017/09/05/knock-knock-we-are-coming-for-you), [The Edge](https://theedgemalaysia.com/article/authorities-crack-down-apartment-fees-defaulters) |
| They can't lock you out, 2026 | Court of Appeal, 26 Oct 2026: [Malay Mail, 27 Oct 2026](https://www.malaymail.com/news/malaysia/2026/10/27/locked-out-over-maintenance-fees-court-says-jmbs-cant-do-that/240749), [FMT, 26 Oct 2026](https://www.freemalaysiatoday.com/category/nation/2026/10/26/jmbs-can-t-bar-owners-from-units-over-unpaid-fees-court-rules), [EdgeProp](https://www.edgeprop.my/content/1918036/jmbs-can-deactivate-access-cards-cannot-bar-owners-units), [The Star, 29 Oct 2026](https://www.thestar.com.my/news/nation/2026/10/29/strata-management-must-provide-alternative-access-to-maintenance-fee-defaulters-says-nga) |

**Read only through search summaries:** the court ruling and the 2017 raids. This session cannot open those sites. The Act and the by-laws were read in full.
**Not a fixed ladder:** after the 14 days the by-laws allow the interest, the list, the card and the pool all at once, in any order. The reel shows them one by one and says "can".
**The building may say no** to instalments. The voice says "the rules allow it", the small print says "may agree".
**Never on screen:** the name of the building in the court case or in the raids, and the fine in the Act (no money amounts in this series).
**Check again before posting:** the Act is under review, and the 2026 ruling could go to the Federal Court. No newer raids than 2017 were found, which is why the reel gives the year.
**Overlap:** `maintenance-sinking-fund` in the backlog is about what the fee pays for. `neighbours-vote-airbnb` only says that owners who owe get no vote.
