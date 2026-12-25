# In Malaysia, you can pay for a house with love

**Status: built 25 Dec 2026, made for 14 February 2027 (Valentine's Day). Not on the calendar yet.**

**Style:** glossy pink toy doll's house, 3D, asked for by the owner ("use barbie style content"). The dolls, clothes, house, lettering and jingle are our own. No Barbie or Ken name, logo, lettering or likeness, on screen or in the captions. Logo top right for the whole video.

36.5 s, 18 bars of music, loops into its first frame.

**One object: a pink plastic condo that opens like a doll's house.** Every line plays in another room.

| id | spoken | big title | picture |
|---|---|---|---|
| vo01 | In Malaysia, you can pay for a house, with love. | Pay with love? | A closed pink condo with a price tag, "PRICE ?". He throws his heart at the tag, the tag flips and the heart sticks |
| vo02 | No, really. The law has a name for it. Natural love, and affection. | It's in the law | The front opens. A board swings down from the study ceiling with the words of the law, and a marker runs over them |
| vo03 | So this Valentine's, skip the roses. Give your wife half the condo. | Skip the roses / Half the condo | The bouquet goes over his shoulder into the bin. The house splits in two halves, hers gets a ribbon. Small print: "or your husband" |
| vo04 | If you're married, the stamp duty is zero. Not a discount. Zero. | Stamp duty: 0 | Two rings go up. A grumpy rubber stamp is knocked away by a giant pink 0. A "10% OFF" tag is thrown out |
| vo05 | But, just dating? Love doesn't count. You pay the full duty, like any normal sale. | Just dating? | Another couple, candles. The heart balloon pops and the stamp squashes the little house: FULL STAMP DUTY, NORMAL SALE |
| vo06 | Still paying the home loan? Then there's a third person in this relationship. The bank. And it has to say yes. | Still got a loan? | The couple cuddle on a sofa. A bank with a bucket of popcorn sits down between them. Its paddle turns from "HMM..." to "YES" |
| vo07 | Roses die in a week. A name on the title doesn't. | Roses die. / Names stay. | The roses droop and drop their petals. A nameplate lands in front: OWNERS, Sayang & Sayang |
| vo08 | Follow Senang Homes, for more information like this. | Follow us | The house shuts, everyone waves, the tag flips back to "?". First frame |

Small print, as on screen: "or your husband" / "Lawyer and land office fees still apply. Dec 2026 rules." / "Each bank has its own steps. Ask yours first."

Voice: local Kokoro `af_heart`, 1.08x, American toy-advert reading.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice. `python3 tools/build.py` writes the word timings, titles, captions, sounds and `index.html`. `python3 tools/sign.py` makes the roof sign. `node tools/render_model.cjs <frames dir> 8 4` renders the doll's house (about 35 minutes on 4 cores; add times such as `0,8.2` for stills), and `python3 tools/encode_model.py <frames dir>` turns it into `assets/video/model.mp4`, which is not in git. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. `npm run check`, then `npm run render -- -q looks`. The scene is `assets/lib/model.js`, the dolls and plastics are `assets/lib/kit.js`.

## Where each claim comes from

| Claim | Source | How sure |
|---|---|---|
| The law has a name for it: natural love and affection | Contracts Act 1950 (Act 136), section 26(a), read in the official PDF on [lom.agc.gov.my](https://lom.agc.gov.my): an agreement without payment stands if it is in writing and registered, and "is made on account of natural love and affection between parties standing in a near relation to each other" | Read in the law |
| Married: stamp duty is zero, whole home or a share | Stamp Duty (Exemption) (No. 10) Order 2007, P.U.(A) 420/2007. Guides: [malaysiaproperty4u.com](https://malaysiaproperty4u.com/buying-guide/family-property-transfer/), [superhomes.my](https://www.superhomes.my/resources/how-to-transfer-property-title-family-malaysia-2026), [PwC tax booklet](https://www.pwc.com/my/en/publications/mtb/stamp-duty.html) | Several guides agree. The order itself could not be opened: the tax office site drops the connection, and the law site does not list it |
| It still holds in 2027 | The [official Budget 2027 tax list](https://belanjawan.mof.gov.my/pdf/belanjawan2027/ucapan/langkah-cukai.pdf) and [EY's Budget 2027 guide](https://www.ey.com/content/dam/ey-unified-site/ey-com/en-my/technical/take-5-business-alert/documents/ey-take-5-budget-2027.pdf) change the first-home exemption and say nothing about husband and wife. The list of orders on [lom.agc.gov.my](https://lom.agc.gov.my) shows no new stamp duty order about them, by title, on 25 Dec 2026 | No change found. **Check again just before posting:** the Stamp Act is being rearranged from 1 January 2027 |
| Just dating: full duty, like a sale | Stamp Act 1949 (Act 378), section 16(1), official text (reprint to 2006): a gift during lifetime "shall be chargeable with the like stamp duty as if it were a conveyance or transfer on sale" | Read in the law |
| The bank has to say yes | [Global Law Experts](https://globallawexperts.com/how-to-transfer-property-in-malaysia/), [iProperty](https://www.iproperty.com.my/guides/transferring-property-to-family-members): with a home loan, the bank's consent, or a new loan, comes first | Guides agree |

Left out on purpose: parents and children (a different rule with a limit), property gains tax, homes whose land needs the state's consent.
