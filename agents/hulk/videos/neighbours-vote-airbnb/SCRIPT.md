# Your neighbours can vote out your Airbnb

**Status: built 25 Dec 2026, not scheduled.** Waiting for the owner's date.

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

36 s, 18 bars of music, loops into its first frame.

**One object: a red suitcase.** It belongs to a goose on holiday, and every scene decides whether it may stay.

- **Hook (0-2.5 s):** "Your neighbours can vote out your Airbnb." Four neighbours raise a red cross and a spring throws the guest at the camera.
- **Open loop:** can they really do that?
- **Close:** read the house rules, and know that one meeting can change them.
- **What the buyer takes away:** before buying a home for short stays, ask to read the building's house rules. Pay the charges on time, or lose the vote.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your neighbours can vote out your Airbnb. | YOUR NEIGHBOURS CAN VOTE OUT YOUR AIRBNB | A condo, a holiday flat with bunting, a goose in a sun hat. Four red crosses go up, a spring throws the goose and the suitcase at the camera |
| vo02 | In 2020, Malaysia's top court said yes, they can. | MALAYSIA'S TOP COURT SAID YES, THEY CAN | A kingfisher judge. A scale with the vote on one side and the suitcase on the other. Two knocks of the gavel, the vote weighs more |
| vo03 | To the law, a few nights is not a lease. It's only permission to stay. | A FEW NIGHTS IS NOT A LEASE. IT'S ONLY PERMISSION TO STAY | Rain. A big umbrella called THE LAW keeps a one-year lease dry. The goose stays outside with a wet ticket |
| vo04 | So a building can make a rule. No short stays. | A BUILDING CAN MAKE A RULE. NO SHORT STAYS | A queue of suitcases rolls in, a sign pops up, the barrier comes down |
| vo05 | It takes 3 out of 4 votes, and 21 days' notice. | IT TAKES 3 OUT OF 4 VOTES. + 21 DAYS' NOTICE | Four birds on benches: three ticks, one cross. A calendar fills up to 21 |
| vo06 | Owe the building money? You don't get a vote. | OWE THE BUILDING MONEY? YOU DON'T GET A VOTE | The hornbill next to a long unpaid bill. A claw takes the voting paddle away |
| vo07 | But they can't ban a normal lease. The law protects that one. | THEY CAN'T BAN A NORMAL LEASE. THE LAW PROTECTS IT | The umbrella again. The neighbours throw their red crosses, all of them bounce off |
| vo08 | So before you buy for Airbnb, ask to read the house rules. And remember, one meeting can change them. | BEFORE YOU BUY FOR AIRBNB, ASK TO READ THE HOUSE RULES. ONE MEETING CAN CHANGE THEM | The hornbill reads the board with a magnifying glass. Red crosses come up on the right and the green tick turns into a cross |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the building. The goose flies in again. First frame |

Small print, as on screen:

- vo01: "For condos, flats and other strata homes in Peninsular Malaysia."
- vo02: "Federal Court, 5 October 2020. The owners of one building had voted to stop short stays. The court let the rule stand."
- vo03: "The court saw those short stays as a licence, not a tenancy. So the part of the law that protects leases did not help."
- vo04: "Strata Management Act 2013, section 70(2). Before strata titles are out: section 32(3)."
- vo05: "“Not less than three-quarters of the valid votes cast.” Only votes cast at the meeting count, so turn up."
- vo06: "Any charges unpaid seven days before the meeting. Same Act, Second Schedule, paragraph 21."
- vo07: "Section 70(5): no house rule can “prohibit or restrict the transfer, lease or charge” of a home with a strata title."
- vo08: "The management must keep a record of them. Some states and councils have short-stay rules of their own."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` spells out the sound of "Airbnb", or the voice swallows its vowels.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the spring, gavel, rain, wheels and claw; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

The Act: Strata Management Act 2013 (Act 757), read on 24 Dec 2026 on the official law site, [lom.agc.gov.my](https://lom.agc.gov.my).

| Claim | Source |
|---|---|
| The owners can make a house rule by vote | Section 70(2): "A management corporation may, by special resolution, make additional by-laws ... for regulating the control, management, administration, use and enjoyment of the subdivided building". Section 32(3) says the same for a joint management body, before strata titles are out |
| 3 out of 4 votes, 21 days' notice | Section 2, "special resolution": "at least twenty-one days' notice", "a majority consisting of not less than three-quarters of the valid votes cast at the general meeting" |
| Owe money, no vote | Second Schedule, paragraph 21(2): "A proprietor shall not be entitled to vote if, on the seventh day before the date of the meeting, all or any part of the Charges, or contribution to the sinking fund, or any other money due ... are in arrears" |
| They can't ban a normal lease | Section 70(5): "No additional by-law shall be capable of operating (a) to prohibit or restrict the transfer, lease or charge of, or any other dealing with any parcel" |
| Ask to read the house rules | Sections 32(5) and 70(4): the management keeps a record of the additional by-laws and lets "any person" with "a proper interest" inspect them |
| The top court said yes in 2020 | Federal Court, Innab Salil & Ors v Verve Suites Mont' Kiara Management Corporation. Reported on the day by [FMT, 5 Oct 2020](https://www.freemalaysiatoday.com/category/nation/2020/10/05/building-managements-can-stop-short-term-rentals-rules-apex-court), and by law firms [Skrine](https://www.skrine.com/insights/alerts/october-2020/federal-court-management-body-can-stop-short-term) and [Allen & Gledhill](https://www.allenandgledhill.com/publication/articles/17245/federal-court-holds-house-rule-prohibiting-short-term-rentals-of-residential-units-not-in-violation-of-section-70-5-of-strata-management-act-2013) |
| A few nights is a licence, not a lease | The same ruling, as the law firms sum it up: the arrangements were "mere licences" and not "dealings" under section 70(5) |
| Still so today | A Court of Appeal case in 2025 followed it, if the vote is done properly ([Malay Mail, 11 Jan 2026](https://www.malaymail.com/news/malaysia/2026/01/11/annoyed-by-airbnb-guests-at-your-property-know-your-rights-and-what-to-do/204266)). No national short-stay law was found up to December 2026 |

**Read only through search summaries:** the judgment and the news and law-firm pages. This session cannot open those sites. The Act was read in full.
**Never on screen:** the name of the building in the case.
**Left out:** the fine in the Act (no money amounts in this series), and the count of the vote in that building, seen in one source only.
**Watch out:** our own listings sometimes say a project allows short stays. This reel says that can change. The two fit together, but do not post it on the same day as one of those.
**Overlap:** the tip `airbnb-check` (carousel) lists three checks before buying for short stays. This reel is about how the rule is made. `airbnb-rules` in `video_plan.yaml` is still only an idea.
