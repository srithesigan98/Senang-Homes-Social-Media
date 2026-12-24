# The Dotted Line: One Seputeh Residence, Kuala Lumpur

34.9 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro af_heart (local, free) · original music

**Open loop (0:00):** what if you cut your condo in two?
**Second loop (0:13):** so who gets the front door?
**Close (0:15):** both of you. Open it, and there are two more.
**Loop (0:33):** "Then ask your mum:" runs straight into "What if you cut your condo in two?"

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | What if you cut your condo in two? | Giant scissors are already biting into a paper condo | CUT YOUR CONDO IN TWO? |
| 0:02 | This one comes with a dotted line. | Dashes pop up along the wall between the two sides; the scissors follow them; the halves slide apart | THIS ONE HAS A DOTTED LINE |
| 0:05 | One side gets a bed, a bath, and a sink for midnight noodles. | Close on the studio side; a bowl of noodles lands by the sink | SIDE ONE · BED · BATH · SINK |
| 0:08 | The other side gets the kitchen, the sofa, and its own bed and bath. | The main side | SIDE TWO · KITCHEN · SOFA · BED · BATH |
| 0:13 | So who gets the front door? | Mum (soup in hand) and you pull on one giant key | WHO GETS THE FRONT DOOR? |
| 0:15 | Both. Open it, and there are two more. | The key snaps into two; the red door opens on a foyer with a mustard and a teal door | BOTH. · TWO MORE DOORS INSIDE · 1, 2 |
| 0:17 | It's called dual-key. One door for mum, one door for you. | Each one steps out of their own door and takes their own key | DUAL-KEY · TWO HOMES IN ONE · MUM · YOU |
| 0:20 | Or, one for a tenant. | Mum's cut-out flips round: a tenant with a suitcase | TENANT |
| 0:22 | Want it whole again? Leave both doors open. | The halves slide back, tape goes on, footprints walk through both doors | WHOLE AGAIN? · BOTH DOORS OPEN: ONE HOME AGAIN |
| 0:25 | One Seputeh Residence. Freehold, in KL. Keys expected around the end of 2029. | A paper tower; the developer's dusk picture taped on | ONE SEPUTEH RESIDENCE · FREEHOLD · 383 HOMES · KEYS AROUND END 2029 · ARTIST'S IMPRESSION |
| 0:31 | Comment "SEPUTEH" for both dual-key plans. Then ask your mum: | Both floor plans land on a teal sheet; the sheet slides off and the scissors come back in | COMMENT "SEPUTEH" · 705 SQ FT · 928 SQ FT |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23).

## Where each claim comes from

| Claim | Source |
|---|---|
| The layout: bedroom, bath and sink on one side; kitchen, living, bedroom and bath on the other; one front door into a shared foyer with two inner doors | Public DKC floor plan (705 sq ft) on senanghomes.com |
| DKC 705 sq ft (2 bed, 2 bath) and DKF 928 sq ft (3 bed, 2 bath) are "dual-key ready" | `profiles/senang-homes/campaigns/oneseputeh.yaml`; same page. The small print on screen says "dual-key ready" throughout |
| Freehold, Jalan Syed Putra, 383 homes, Tun Sambanthan monorail 850 m, keys Q4 2029 / Q1 2030 | Same campaign file and page, read 24 Dec 2026 |
| Prices (Instagram caption only) | senanghomes.com, after rebate, price list updated 23 Nov 2026 |

The model is a simplified paper version of the plan, so "simplified, not to scale" stays on screen, and the tower photo carries "Artist's impression".

Not claimed: short stays (not allowed at One Seputeh, never imply them), rental income or return, soundproofing, separate titles, separate meters, prices on screen.

## Rebuild
`tools/tts.py` → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
