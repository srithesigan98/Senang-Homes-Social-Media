# Your pet has three days

**Status: built 26 Dec 2026, on the calendar for 8 March 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

36 s, 18 bars of music, loops into its first frame.

**One object: a ginger cat with a clock on its collar.** The clock says 3 DAYS and it is ticking.

- **Hook (0-1.7 s):** "Your pet has three days." The cat looks down at the clock. It rings.
- **The idea to keep (7-11 s):** the law never says "no pets". It says "not this pet".
- **What can happen (16-20 s):** ignore the letter and they can remove the animal, and the owner pays.
- **What the viewer takes away:** the building can have its own pet rules, so ask to read them before you buy.
- **Loop:** the heart on the collar flips back to 3 DAYS.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your pet has three days. | YOUR PET HAS THREE DAYS | The cat up close, a clock on its collar. It rings |
| vo02 | Three days to move out of your condo, once this letter comes. | THREE DAYS TO MOVE OUT. ONCE THIS LETTER COMES | The camera pulls back. A little suitcase, then a notice slides in under the door with the cat's photo on it |
| vo03 | But here's the twist. The law never says, no pets. It says, not this pet. | HERE'S THE TWIST. THE LAW NEVER SAYS NO PETS. IT SAYS, NOT THIS PET | A "no pets" sign spins and its red bar falls off. Then five pets, and a spotlight on one |
| vo04 | The one that keeps everyone up. The one that bites. The one that's illegal. | THE ONE THAT KEEPS EVERYONE UP / THAT BITES / THAT'S ILLEGAL | The cat sings at the moon and the neighbours wake up. A crocodile in the bathtub. A tiger behind a cat mask |
| vo05 | Ignore the letter, and they can remove it themselves. And send you the bill. | IGNORE THE LETTER. THEY CAN REMOVE IT. AND SEND YOU THE BILL | The cat sleeps on the letter while the clock runs to 0. A goose in a guard's cap comes with a carrier. Then a long bill rolls down |
| vo06 | And your building can add its own pet rules. Your neighbours vote on them. | YOUR BUILDING CAN ADD ITS OWN PET RULES. YOUR NEIGHBOURS VOTE ON THEM | A second book lands on top of THE LAW: HOUSE RULES. Then the whole building holds up paws, yes and no |
| vo07 | So before you buy, don't just ask, are pets okay? Ask to read the house rules. | BEFORE YOU BUY, DON'T JUST ASK ARE PETS OKAY? ASK TO READ THE HOUSE RULES | A viewing: "SURE!" says the goose, the cat has its doubts. Then the cat puts on glasses and reads |
| vo08 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Home, eyes half shut, a heart on the collar. It flips to 3 DAYS. First frame |

Small print, as on screen:

- vo01-02: "Strata Management Regulations 2015, by-law 14. Strata homes in Peninsular Malaysia."
- vo03: "By-law 14(1): not 'any particular animal' that may annoy or endanger the other owners."
- vo04: "By-law 14(1): 'annoyance or nuisance', danger to 'safety or health', or against a written law."
- vo05: "By-law 14(2). They don't pay for reasonable damage to your home while doing it, either."
- vo06: "Strata Management Act 2013, sections 32 and 70. It takes a special resolution of the owners."
- vo07: "The Act lets anyone with a 'proper interest' see a building's additional by-laws."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. The sounds were made for the earlier reels in this series.

## Where each claim comes from

All of it was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws), and the Strata Management Act 2013 (Act 757).

| Claim | Source |
|---|---|
| Three days, once the letter comes | By-law 14(2): the owner "shall within three days upon the receipt of a written notice from the management corporation remove the particular animal from the building" |
| Not "no pets", but "not this pet" | By-law 14(1): in a residential building an owner "shall not keep any particular animal in his parcel or on the common property thereof that may cause annoyance or nuisance to the other proprietors or which may be dangerous to the safety or health of the other proprietors or which contravenes any written law or rules and regulations of the relevant State or the local authority" |
| Loud, biting, illegal | The three grounds in by-law 14(1). The singing cat, the crocodile and the tiger are our examples |
| They can remove it, and you pay | By-law 14(2): if the owner fails to do so, the management "may take whatever action deemed necessary to remove the particular animal from the building", and "all cost incurred shall be charged to and imposed on the proprietor" |
| Damage to your home | By-law 14(2)(b): the management "shall not be liable for any damage reasonably caused to the property of the proprietor in the process of removing such animal" |
| The building can add pet rules, by vote | Act 757, sections 32(3)(c) and 70(2)(c): a joint management body or management corporation may "by special resolution" make additional by-laws, and "the keeping of pets" is on the list |
| Ask to read the house rules | Act 757, sections 32(5)(c) and 70(4)(c): additional by-laws must be made available for inspection to a person with "a proper interest in so applying" |
| Every stage of a building's life | By-law 1(2): from the developer's time, through the joint management body, to the management corporation |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |

**Our reading:** that a serious buyer has "a proper interest". The Act does not name buyers. The voice only says "ask".
**"House rules"** is the everyday name; the Act calls them "additional by-laws".
**Early days of a building:** before the owners take over, the developer makes the additional by-laws, with the Commissioner's approval (section 32(2)). "Your neighbours vote on them" is true from the first joint management body on.
**Never on screen:** "pets are allowed". A building's own rules and the city's rules can say no, for example for dogs. The fine for breaking a by-law is a money amount and stays out.
**Not checked:** the city's own rules on animals in flats, how often buildings send these letters, and whether a building may ban all pets outright. The reel claims none of these.
**Overlap:** `neighbours-vote-airbnb` also shows a vote, about short stays. `your-shoes-break-the-rules` uses the same by-laws.
