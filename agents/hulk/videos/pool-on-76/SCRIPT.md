# This pool is 76 metres long. It is on level 76

33.3 s · 9:16 · 30 fps · architect's 3D model (Three.js frames + HyperFrames words) · voice: Kokoro af_heart (local, free) · original music

**No name on purpose.** The developer has its own rules for agents' online ads: no project or developer name, no exact place, no brochure pictures. So the film shows a made-up model in a made-up city, says "Kuala Lumpur", and gives the name in a private chat.

**Open loop (0:00):** a 76-metre pool, on level 76? **Close (0:15):** two towers rise under it.
**Second loop (0:04):** is 76 metres a lot? **Close (0:09):** an Olympic pool runs out 26 metres earlier.
**Third loop (0:25):** which one is it? **Close:** comment SWIM.
**Loop (0:29):** there and back is 152 metres. Ready? Go. The swimmer dives into frame 0.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | This pool is seventy-six metres long. | Behind the starting block. A swimmer sets off, a bronze ruler runs along the pool | This pool is 76 metres long. |
| 0:02 | And it's on level seventy-six. | The camera falls back: the deck hangs over a white city with nothing under it. A plumb line drops to the street | And it's on level 76. |
| 0:04 | Seventy-six metres. Is that a lot? Let's bring up an Olympic pool. | From above. A 50 by 25 metre pool rises beside ours with a swimmer already in it | 76 metres. Is that a lot? · Here's an Olympic pool. |
| 0:08 | Fifty metres. It runs out here. Twenty-six metres short. | The other swimmer hits the wall and stands up. Ours swims on | It runs out at 50 metres. · 26 metres short. |
| 0:12 | So what holds it up? Two towers, side by side. Seventy-eight storeys. | The Olympic pool drops away. Two towers stack up, floor by floor, and click under the deck | So what holds it up? · 0 → 78 storeys · Two towers |
| 0:16 | There's an onsen on the same floor. The gym is one floor up. And above that, just a deck, and the sky. | The top three levels slide apart: warm baths, runners and a lifter, two people and a telescope | An onsen, same floor. · The gym, one floor up. · Then a deck, and the sky. |
| 0:22 | It's freehold. It's in Kuala Lumpur. And they're already building it. | Both towers against the sky; a crane goes up | Freehold · Kuala Lumpur · Being built now |
| 0:26 | Want to know which one it is? Comment Swim, and we'll tell you. | An empty name plate | Which one is it? · Name: ? · Comment SWIM and we'll tell you. |
| 0:29 | Now. There and back is a hundred and fifty-two metres. Ready? Go. | Back to the block, an arrow goes there and back, the swimmer lifts their arms and dives | There and back: 152 metres. · Ready? Go. |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print, always on: "Indicative model, not the real drawings. Sizes approximate." From 0:22: "Not finished yet. Under construction (Dec 2026)".

## Where each claim comes from

| Claim | Source |
|---|---|
| Pool of about 76 m on level 76, onsen on the same level, gym on level 77, viewing deck on level 78, two 78-storey towers, freehold, under construction | The project's public page on senanghomes.com and public property reporting, read 25 Dec 2026. The owner knows the project; its name stays out of this public folder |
| An Olympic pool is 50 m by 25 m | World Aquatics facility rules |
| 26 m short; there and back is 152 m | 76 - 50 and 2 × 76 |

Shown but not claimed: that the pool runs across both towers (our own guess, so the film calls the model indicative), how wide it is, how the baths and the gym look. Not said: the height in metres, a finish year, a view, a record, a third block on the site.

## Rebuild
`tools/tts.py` (af_heart, 1.1) → `tools/align.py` → `tools/sfx.py` → `tools/build.py` → `tools/music.py` (reads the voice times) → `tools/render_model.js <frames> 14 3` (about an hour here) → `tools/encode_model.py <frames>` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
