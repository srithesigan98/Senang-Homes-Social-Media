# One flat. 414 parking bays

**Status: built 25 Dec 2026, on the calendar for 28 February 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

42 s, 21 bars of music, loops into its first frame.

**One object: a parking bay on a red rope.** The other end of the rope is always tied to a flat.

- **Hook (0-3 s):** "One flat. 414 parking bays." The camera pulls back from one small flat to all 414 bays under it, each one drawn.
- **Open loop:** why would anyone buy that?
- **First close (6 s):** you can't buy just the bay, it is tied to a flat.
- **Turn (24-30 s):** one court says no, a higher court says yes.
- **What the viewer takes away:** before you buy, look for the parking bay on the title. Not there? Ask whose it is.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | One flat. 414 parking bays. | ONE FLAT. 414 PARKING BAYS | A hornbill in its flat. The camera pulls back: 18 levels of 23 bays hang from it on a red rope |
| vo02 | Why would anyone buy that? | WHY WOULD ANYONE BUY THAT? | A goose and a kingfisher lean in from both sides with question marks |
| vo03 | Because you can't buy just the bay. On paper, it's tied to a flat. | YOU CAN'T BUY JUST THE BAY. IT'S TIED TO A FLAT | The goose drags a bay away. The rope snaps back and flips the goose head over heels |
| vo04 | Sell the flat, and the bay goes with it. | SELL THE FLAT, THE BAY GOES TOO | A crane lifts the sold flat. The bay swings below it with a car on top |
| vo05 | Sell only the bay? The law says no. | SELL ONLY THE BAY? THE LAW SAYS NO | The goose tries scissors on the rope. The Strata Titles Act lands on it |
| vo06 | So in 2009, a company in KL bought one flat, with all those bays. And opened a car park. | ONE COMPANY BOUGHT THEM ALL, AND OPENED A CAR PARK | One flat drops in, then the bays fly onto a heap while a counter runs to 414. A barrier goes up, cars roll in |
| vo07 | It ended up in court. In 2022, a judge said no. | IT ENDED UP IN COURT. A JUDGE SAID NO | A kingfisher at a desk brings the gavel down. Red cross |
| vo08 | In 2024, a higher court said yes. Letting a stranger park isn't selling the bay. | A HIGHER COURT SAID YES. LETTING PEOPLE PARK ISN'T SELLING | A goose in a wig at a taller desk. Green tick. A car comes, parks and leaves, and the bay is still tied |
| vo09 | Buying a condo? Look for the bay on the title. Not there? Ask whose it is. | LOOK FOR THE BAY ON THE TITLE. NOT THERE? ASK WHOSE IT IS | A strata title, a magnifying glass on "Accessory parcel". The bay flips to a blank line, then a question mark |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The camera pulls back out of a picture on the wall of the first flat. First frame |

Small print, as on screen:

- vo01-02: "A real case in Kuala Lumpur. Every bay is drawn here: 23 across, 18 down."
- vo03: "For a bay that is an 'accessory parcel': written on the flat's own strata title."
- vo04-05: "Strata Titles Act 1985, sections 34(2) and 69."
- vo06: "The company bought 420 bays with the flat. 414 of them were tied to it on paper."
- vo07: "High Court, 2022: the bays had to be used together with the flat."
- vo08: "Court of Appeal, October 2024." Then: "Renting out your own bay? Ask your management first. Lawyers still disagree on it."
- vo09: "No strata title yet? Look in your sale and purchase agreement." Then: "A bay on nobody's title is shared property. Strata Titles Act 1985, section 4."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. The sounds were made for the earlier reels in this series.

## Where each claim comes from

The rule was read in the Act itself, the Strata Titles Act 1985 (Act 318), on the official law site, [lom.agc.gov.my](https://lom.agc.gov.my). The court case was read only through search summaries of law firm pages, because this session cannot open those sites.

| Claim | Source |
|---|---|
| A bay like this can't be sold on its own | Section 69: "No accessory parcel or any share or interests therein shall be dealt with independently of the parcel to which such accessory parcel has been made appurtenant as shown on the approved strata plan." Section 34(2) says the same about the rights in it |
| It is written on the flat's title | The strata title form in the Act has the lines "Accessory Parcel" and "Total Area of Accessory Parcel" |
| A bay on nobody's title is shared | Section 4: common property is "so much of the lot as is not comprised in any parcel (including any accessory parcel)" |
| 2009, one flat, 420 bays, 414 of them tied to it | [Chee Hoe & Associates](https://cheehoe.com/court-of-appeal-does-the-act-of-operating-a-commercial-carpark-business-on-accessory-parcels-contravene-the-strata-titles-act-1985/), [HHQ](https://hhq.com.my/posts/operation-of-car-parks-within-strata-property-clarifying-proprietor-and-management-rights/), [Skrine, Nov 2024](http://www.skrine.com/insights/alerts/november-2024/strata-management-operation-of-car-park-facility) |
| 2022: the High Court said no | [Skrine, April 2022](https://www.skrine.com/insights/alerts/april-2022/can-a-parking-lot-which-is-an-accessory-parcel-be) |
| October 2024: the Court of Appeal said yes, because paying to park is a licence, not a tenancy and not a "dealing" | [2024] 6 MLJ 598, as told by [RDS Law Partners](https://www.rdslawpartners.com/post/court-of-appeal-affirms-the-validity-of-car-park-business-using-accessory-car-parks-parcels), Skrine and Chee Hoe |
| Lawyers disagree on renting out a bay | [Xavier & Koh](https://www.xklaw.com.my/can-you-freely-rent-out-your-condo-units-parking-lot/) say no; [TimeTec](https://www.timeteccloud.com/blog/can-a-unit-owner-rent-out-a-parking-lot-to-non-residents-under-malaysias-strata-act/) says to other residents, if the management agrees |

**One page disagrees:** a law firm article speaks of two flats, not one. The case notes that name the unit speak of one, so the reel says one.
**After 2024:** one law article from 2026 says the Federal Court, the highest court, has since agreed with the Court of Appeal. That judgment was not found, so the reel does not mention it.
**Not every bay works like this:** a bay can also be shared property that the management lends to you, or a parcel with its own title. That is why the small print says "for a bay that is an accessory parcel".
**Why the company did it this way** is our reading of the rule: a bay tied to a flat can only be bought with that flat.
**Never on screen:** the names of the building, the company and the developer, and the money in the case.
**Check again before posting:** the Act is under review, and a newer ruling may have come out.
**Overlap:** `same-size-bigger-fee` says a parking bay adds to your monthly fee. `half-this-wall` mentions in passing that a bay can come with a home.
