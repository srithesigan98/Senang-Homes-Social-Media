# The best view in this condo belongs to the dog. Talisa, Bangsar Hill Park

39.6 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro bm_george (local, free) · original music

**Open loop (0:00):** the best view in this condo belongs to *him*? A Chihuahua in sunglasses?
**Close (0:20):** the condo has a pet-friendly park on its roof. He gets the roof, you get the pool.
**Second loop (0:15):** he owns the roof, but he can't reach the lift button. So he needs a human.
**Loop (0:37):** "And remember who's boss. Because..." A cat is in his seat. Boss jumps, the cat goes, and the first line starts again.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | The best view in this condo belongs to him. | Boss in sunglasses, close. Pull back: his sofa, his coconut, his rooftop | THE BEST VIEW IN THIS CONDO · BELONGS TO THE DOG |
| 0:03 | His name is Boss. He weighs two kilos. | A stare. Then he sits on a kitchen scale | HIS NAME IS BOSS · HE WEIGHS 2 KILOS |
| 0:05 | All his life, he's heard one word. No. | Three doors, three signs, ears lower every time. A hand drops a big NO. | ALL HIS LIFE HE'S HEARD ONE WORD · (signs) NO DOGS · NO PETS · NO. |
| 0:08 | Then somebody gave him a roof. | The hand lowers a park on ropes, tied with a bow, with Boss on it | THEN SOMEBODY GAVE HIM A ROOF |
| 0:11 | On top of fifty seven storeys. Grass. A hoop. A tunnel. | The camera falls away down the tower, then dives back up to the lawn | ON TOP OF 57 STOREYS · GRASS · A HOOP · A TUNNEL |
| 0:15 | One problem. He can't reach the button. | Five jumps under a lift button | ONE PROBLEM · HE CAN'T REACH THE BUTTON |
| 0:17 | So Boss needs a human. That's you. | A human walks in, picks him up and presses it | SO BOSS NEEDS A HUMAN · THAT'S YOU |
| 0:20 | This is Talisa, at Bangsar Hill Park. He gets the roof. You get an Olympic-length pool. | The tower and the developer's picture of the rooftop. The sofa. Then straight down 57 floors to the pool | TALISA · BANGSAR HILL PARK, KL · ARTIST'S IMPRESSION · HE GETS THE ROOF · YOU GET AN OLYMPIC-LENGTH POOL |
| 0:25 | It's due in early twenty twenty eight. In dog years, that's forever. | The building site. A calendar flips; Boss grows a white beard | IT'S DUE IN EARLY 2028 · IN DOG YEARS THAT'S FOREVER |
| 0:30 | So before you buy, check the dog licence, and the house rules. | Boss at a desk with a magnifying glass | BEFORE YOU BUY · DOG LICENCE ✓ · HOUSE RULES ✓ |
| 0:34 | Comment Bangsar for the details, and follow Senang Homes. | The ask | COMMENT "BANGSAR" FOR THE DETAILS · FOLLOW |
| 0:37 | And remember who's boss. Because... | A ginger cat in his seat. A look. A leap | AND REMEMBER WHO'S BOSS |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print changes with the scene: "Shared, pet-friendly rooftop park. Paper model, after the developer's artist's impressions." / "Talisa is Tower B: leasehold, due Q1 2028. Paper model, simplified, not to scale." / "In KL, dogs need a licence and breed rules apply. House rules too. Details may change."

"The best view" is the joke about the rooftop, not a promise about any home. Views from the homes differ.

## Where each claim comes from

| Claim | Source |
|---|---|
| Pet-friendly rooftop park, semi-indoor Olympic-length pool, pet friendly, leasehold, under construction, vacant possession expected Q1 2028 | senanghomes.com/projects/bangsar-hill-park-tower-b-talisa/, read 26 Dec 2026 |
| Grass, a hoop, a tunnel | The rooftop picture on the same page (artist's impression) |
| 57 storeys | The Edge Malaysia, on Block B, read through search only |
| From RM907,200 after rebate for 917 sq ft, price list of 21 Nov 2026 (Instagram caption only) | senanghomes.com, same page |
| Dogs in Kuala Lumpur need a licence; in high-rise homes only small breeds, the Chihuahua among them; the management's consent and house rules count too | timeteccloud.com, asklegal.my and Malay Mail, 9 Nov 2026, read through search only |

Not claimed: that every pet or every dog is allowed, that a home has a view, "the tallest", how many homes there are, the distance to the LRT, returns, short stays.

## Rebuild
`tools/tts.py` (bm_george, 1.14) → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
