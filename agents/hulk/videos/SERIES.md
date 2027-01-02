# Flat science-cartoon reels (the owner's "kurzgesagt style")
The owner, 24 Dec 2026: "continue this style video creation till end of the session and resume automatically when next session starts". One reel at a time, on branch `claude/practical-keller-6ngkw0`. New reels are not scheduled and not merged to `main` until the owner says so.

How: copy the last folder, change `tools/lines.tsv`, make the voice (`tools/tts.py`, `tools/align.py`), then `assets/lib/world.js`, `tools/build.py`, `tools/music.py`. See the "Rebuild" part of `the-other-14/SCRIPT.md`.

| # | Reel | Folder | State |
|---|---|---|---|
| 1 | Who builds Malaysia's best homes? | `who-builds-best` | on `main`, 26 Jan 2027 |
| 2 | Where did the other 14 points go? | `the-other-14` | on `main`, 11 Feb 2027 |
| 3 | The best view can have the weakest shower | `weakest-shower` | on `main`, 30 Jan 2027 |
| 4 | You own half of this wall | `half-this-wall` | on `main`, 3 Feb 2027 |
| 5 | Same size, same pool, 30% more | `same-size-bigger-fee` | on `main`, 5 Feb 2027 |
| 6 | Your neighbours can vote out your Airbnb | `neighbours-vote-airbnb` | on `main`, 2 Mar 2027 |
| 7 | Skip your condo fee, lose your TV | `skip-the-condo-fee` | on `main`, 9 Feb 2027 |
| 8 | One flat. 414 parking bays | `one-flat-414-bays` | on `main`, 28 Feb 2027 |
| 9 | Your shoes are breaking the rules | `your-shoes-break-the-rules` | on `main`, 20 Feb 2027 |
| 8 | Floor 88 is really floor 46 | `floor-88-is-46` | on `main`, 23 Feb 2027 |
| 10 | Your pet has three days | `your-pet-has-three-days` | on `main`, 8 Mar 2027 |
| 11 | Your condo can clamp your car | `your-condo-can-clamp-your-car` | on `main`, 24 Mar 2027 |
| 12 | Your condo is insured. Your sofa is not | `your-sofa-is-not-insured` | on `main`, 27 Mar 2027 |
| 13 | Your towel is not allowed out | `your-towel-is-not-allowed-out` | on `main`, 5 Apr 2027 |
| 14 | At 11pm your karaoke has to whisper | `your-karaoke-has-to-whisper` | on `main`, 12 Apr 2027 |
| 15 | You can't pick the colour of your own front door | `your-front-door-has-two-faces` | on `main`, 19 Apr 2027 |
| 16 | Your stove is not allowed to be home alone | `your-stove-needs-a-babysitter` | on `main`, 26 Apr 2027 |
| 17 | Say no to this plumber and you could go to jail | `say-no-to-the-plumber` | on `main`, 3 May 2027 |
| 18 | Your cat pushed the plant. You broke the rule | `the-cat-did-it` | on `main`, 10 May 2027 |
| 19 | When are you buying a house? (Hari Raya) | `when-are-you-buying-a-house` | on `main`, 10 Mar 2027 |
| 20 | Your condo is your castle. No moat allowed | `your-condo-is-your-castle` | on `main`, 24 May 2027 |
| 21 | Whose cockroach is this? | `whose-cockroach-is-this` | on `main`, 31 May 2027 |
| 22 | One nail can flood three homes | `one-nail-three-homes` | built 28 Dec 2026, waiting for a date |

**Malaysian law, official text:** lom.agc.gov.my is allowed here now. Open the site in a browser (Playwright), ACT > Principal > Updated, search "strata"; by-laws are under P.U.(A) 107/2015. Share units (reel 5) are in Act 757, First Schedule.

**Blinking birds, fixed 28 Dec 2026 (owner):** in 35 reels made by several sessions the birds blinked every few frames in the closing scene, because the blink was worked out with a time below zero (`%` keeps the minus sign in JavaScript). Copy the `c = ` line of `bird()` only from a reel that has the fix. Only the closing seconds were rendered again and joined to the old file; the picture before that and the sound are unchanged.

## Script first (owner, 28 Dec 2026)
No film is made before its script is approved on senanghomes.com/adminaccess, tab Video scripts, and at most 2 films are made a day. This covers the flat reels too. How it works: `VIDEO_RULES.md` section 0 and `SCRIPT_APPROVAL.md` (on branch `claude/sharp-brahmagupta-dfc92q` until it is on `main`).

The page is live since 29 Dec 2026. The scheduled task for this look writes drafts only (owner, 29 Dec 2026: "Keep it for drafts"). New drafts go straight to the page, which holds the newest version; `drafts/` keeps the first one as a model. Project films come before facts (owner, 27 Dec 2026) and at most four scripts wait at once, so write a new fact draft only when fewer than two facts (type `education`) are waiting on the page.

**From 2 Jan 2027 every new script follows the five owner rules in `VIDEO_RULES.md` section 3:** an odd opening, one story with one money fact, the answer in the last 5 seconds, 30 to 45 seconds, and a last line that asks people to send it to a specific friend ("follow senanghomes" comes just before the answer). They win over the older model in `drafts/` and over the closing line in the scheduled task's text. Scripts approved before stay word for word as they are.

| Draft | Working title | Stands |
|---|---|---|
| `drafts/charged-by-300-neighbours.json` | This phone is being charged by 300 people (by-law 28(3), corridor socket) | on the page since 29 Dec 2026, approved by the owner 29 Dec 2026, film made 30 Dec, on the calendar for 14 June 2027 |
| page only, `mattress-keeps-coming-home` | This mattress keeps coming home (by-law 26(5), bulky things) | on the page since 29 Dec 2026, planned for 21 June 2027, approved by the owner 2 Jan 2027 |
| page only, `secret-floor-nineteen` | 18 floors. So who built number 19? (by-law 28(1)(a), an added level) | on the page since 30 Dec 2026, approved by the owner 30 Dec 2026, film made 31 Dec, on the calendar for 28 June 2027 |
| page only, `bathtub-under-the-floor` | There's a bathtub under this floor (by-law 27(9), the layer under bathroom tiles) | on the page since 31 Dec 2026, planned for 5 July 2027, approved by the owner 2 Jan 2027 |

## Next topics
- **Your air-con's other half has a fixed address.** (Needs a money fact first, else drop it.) By-law 29(4): the outdoor unit goes only where the management has approved it, and its water into a proper drain. `your-front-door-has-two-faces` has one line on painting its pipes.

Also built here, in another look: `pay-with-love` (pink 3D doll's house, Valentine's Day), on `main`, 14 Feb 2027.

Done by others, not to repeat: missing lift floors and 3A (`Floor 88 is really floor 46`, 23 Feb 2027).
