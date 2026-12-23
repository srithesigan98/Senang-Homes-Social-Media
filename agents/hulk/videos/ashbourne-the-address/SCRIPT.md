# The Address: The Ashbourne, U-Thant

27.5 s · 9:16 · 30 fps · architect's scale model (Three.js + HyperFrames) · voice: Kokoro af_heart (local, free) · original music

**Open loop (0:00):** why do embassies choose this street?
**Close (0:20):** the embassies found it first. Now, it's your turn.
**Loop (0:26.9):** the question returns over the same skyline, and the last frame runs into the first.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | Why do embassies choose this street? | White scale model of KL, Jalan Ampang in brass, two brass towers under the Twin Towers. The towers sink away. | Why do embassies choose this street? |
| 0:03 | Ireland is here. So is China. And Thailand. | Camera drops and flies west along Jalan Ampang | 218 Embassy of Ireland · 229 Embassy of China · 206 Royal Thai Embassy |
| 0:07 | It's quiet. It's green. And it's minutes from KLCC. | Camera turns to the Twin Towers; the park and street trees turn green | Quiet. Green. Minutes from KLCC. |
| 0:11.5 | Now, there's a freehold address among them. The Ashbourne. | An empty plot is outlined in brass, then two towers rise floor by floor | A freehold address among them. → The Ashbourne · Freehold, 41 storeys, Jalan Ampang |
| 0:15 | Four hundred and fifty-eight homes. Each with its own private lift lobby. | Developer's renders: arrival court, living room, lift lobby | 458 homes → Each with its own private lift lobby |
| 0:20 | The embassies found it first. Now, it's your turn. | Developer's render: terrace over the city | The embassies found it first. → Now it's your turn. |
| 0:24 | Comment Ashbourne for the layouts. | Back to the opening skyline | Comment ASHBOURNE for the layouts |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23).

## Where each claim comes from

| Claim | Source |
|---|---|
| Freehold, 41 storeys, 458 homes, private lift lobby for every home, near KLCC | senanghomes.com/projects/the-ashbourne-u-thant (updated 29 Nov 2026) |
| Ireland, 218 Jalan Ampang (The Amp Walk) | Embassy of Ireland's own site (dfa.ie), read through web search on 23 Dec 2026 |
| China, 229 Jalan Ampang | Malaysian Ministry of Health embassy list and several directories |
| Thailand, 206 Jalan Ampang | Royal Thai Embassy's own site, read through web search on 23 Dec 2026 |
| Plot position | Lot 20009 Seksyen 89A, reported beside Menara ALTY, 183 Ampang, Dedaun and Desa Angkasa (EdgeProp and other 2026 reports, read through web search). The one empty plot between those four on the map measures 3.756 acres; the listing says 3.76. |
| Streets, buildings, parks | Overture Maps 2026-12-16 / © OpenStreetMap contributors (credited on screen) |

Not claimed: prices, rental return, "almost sold out", metres to Ampang Park station (our site says about 600 m, PropertyGuru 690 m), completion date (our site Q1 2031, The Star reportedly Q4 2030), any embassy endorsement. No flags or emblems.
The gold towers are a simplified stand-in and many building heights are estimates, so "Indicative model" stays on screen in every model shot. Interiors carry "Artist's impression".

## Rebuild
`tools/tts.py` → `tools/align.py` → `tools/sfx.py` → `tools/build.py` → `tools/music.py` → `tools/render_model.js` (3D frames, about 20 min) → encode to `assets/video/model.mp4` → `hyperframes render`.
Piano samples: Salamander Grand Piano by Alexander Holm (CC BY 3.0); the tune is original. `assets/img` was sharpened from the listing's renders with Real-ESRGAN.
