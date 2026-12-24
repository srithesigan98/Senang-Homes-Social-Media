# Who blew out 20 candles? (a new condo's lease is already running)

**Style (owner, 2026-12-23): paper collage, Vox style, animated. No filming.** Logo top right for the whole video. **Not scheduled and not posted: the owner picks the date.**

Site category: Buyer guides > Freehold vs leasehold > How many years are left? Comment word: LEASE. The posted "Freehold vs leasehold" (24 Nov, comment word TITLE) explained the two tenures. This one asks where the years went before anyone moved in.

- **Hook (0-1.6 s):** "Who blew out twenty candles?" A brand-new condo sits on a birthday cake with 99 candles, and 20 are already out. BM option: "Siapa tiup dua puluh lilin?"
- **Open loop:** the condo is new and nobody has moved in, so where did 20 years go?
- **Whodunit:** buyer, bank or land? The land did it: the lease runs from the land title, not from the keys.
- **Second loop:** what is left when the loan is paid? 44. Can you light them again?
- **Close:** only if the state agrees, and no neighbour votes no.
- **Replay loop:** "So before you book, just ask..." runs into the hook, "...who blew out twenty candles?"

| id | beat | spoken | on screen | picture |
|---|---|---|---|---|
| vo01 | hook | Who blew out twenty candles? | WHO BLEW OUT 20 CANDLES? | The condo in a party hat on a cake, a gust bends the flames |
| vo02 | open | This condo is brand new. Nobody's even moved in. | BRAND NEW, NOBODY'S IN | Knock, knock, knock; the door opens on an empty room: hello? hello? |
| vo03 | the gap | It has a ninety nine year lease. Twenty years are already gone. | 99-YEAR LEASE, 20 YEARS GONE | Number candles count from 99 down to 79 |
| vo04 | question | So, who did it? | WHO DID IT? | A line-up: buyer, bank, land. Everyone points along the row |
| vo05 | answer | The land did. The clock starts when the land gets its title, not when you get your keys. | THE LAND, CLOCK STARTS HERE, DAY 1, 20 YEARS, NOT HERE | The land blows a candle out; a stamp starts the stopwatch, 20 candles go out while the tower goes up, then the key arrives |
| vo06 | second loop | Now take a thirty five year loan. When you finish paying, forty four are left. | 35-YEAR LOAN, YEAR 0 to 35, 44 YEARS LEFT | The buyer grows a beard while 79 counts down to 44 |
| vo07 | close | Can you light them again? Only if the state agrees, and no neighbour votes no. | LIGHT THEM AGAIN? ASK THE STATE, AND EVERY VOTE, ONE "NO" STOPS IT | A match held back by a finger; doors open with YES, YES, YES, NO |
| vo08 | replay | So before you book, just ask... | COMMENT "LEASE", we'll check the years left for you | A land title with "Lease ends: 20??" under a magnifying glass, then back to the hook |

Small print, 5.4 to 19.8 s: "Example: 99-year lease to 2106. Keys and loan both start in 2027." From 20.1 s: "Apply before the lease ends. The state sets a premium. General info."

## Where each figure comes from
Checked on 24 Dec 2026 against that day's listing data on senanghomes.com. `tools/lease-years.cjs` repeats the sum.

| Claim | Source |
|---|---|
| 20 of 99 years gone | Two listed condos: leases end in 2106, keys in 2027. 2106 - 2027 = 79 left, 99 - 79 = 20 |
| Their leases are 99 years long | The site gives only the end year. Search summaries of listing pages give 99 years for both, ending 7 June 2106 ([project guide](https://dourr.com/my/projects/riana-trees-residences-pantai-sentral-park)) and 3 December 2106 ([EdgeProp](https://edgeprop.my/new-launches/sale/2561269/kuala_lumpur/batu_/nonlanded/condominium-apartment-servicedresidence/tuju-residences-.-retail)) |
| 44 left after the loan | 79 - 35. Assumes the loan starts in the year of the keys. Loans on new condos often start earlier, which leaves a little more |
| This is the short end, not the usual case | 16 leasehold projects on the site show both an end year and a handover year: 79 to 97 years left at handover, middle value 94. The captions say so |
| The lease runs from the land title | The site's guide, `/blog/freehold-vs-leasehold-malaysia`: "counted from when the land title was registered, not from the day your unit is completed" |
| The state decides, apply before it ends, premium payable | Same guide, National Land Code section 90A. Search summaries agree, and one cites a 2017 Selangor assembly answer that section 90A has applied there since 1 January 2017 |
| "No neighbour votes no" | Same guide: the management corporation applies on a unanimous resolution. Under the Strata Management Act 2013 that means every valid vote cast is in favour, so one "no" stops it and people who do not vote do not count ([law firm slides](https://mahwengkwai.com/wp-content/uploads/2023/06/2023-03-29-AGM-for-Stratified-Developments_-Essential-Insights-for-Developers-JMBc-MCs-and-Property-Managers.pdf), read as a search summary). Several property guides give the same rule and cite section 90A(8), for example [clickbina](https://clickbina.com/guides/leasehold-extension-malaysia/) and [bidnest](https://bidnest.my/en/blog/leasehold-vs-freehold-lelong-properties) |

**Not seen at the source:** the text of the National Land Code (the government sites are blocked from here) and the two projects' land titles. One older article says the condo part of section 90A was not yet in force when it was written; later guides treat it as in force. **Worth a check by the owner:** ask a property lawyer to confirm the "every vote" line before it posts.

**Not claimed:** that every new condo has lost 20 years, that leasehold is a bad buy, that an extension will be refused, or what it costs. No project is named on screen or in the captions.

Captions: `post.yaml`.
