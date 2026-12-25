# There's a pickleball court up here. Beverly Residence, TRX, Kuala Lumpur

33.0 s · 9:16 · 30 fps · clean architect's 3D model (Three.js model + HyperFrames) · voice: Kokoro af_heart (local, free) · original music

**Open loop (0:00):** a pickleball court in the sky, with nothing under it. What holds it up?
**Close (0:17):** 53 storeys rise and the court clicks in on level 52.
**Second loop (0:23):** will it really get built? **Answer (0:25):** the same group finished One Equine 15 months early.
**Loop (0:31):** "So. Whose serve is it?" The tower drops away, the rally goes on, and the film starts again.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | There's a pickleball court up here. | Two model people play on a court that floats between the towers of TRX | There's a pickleball court up here. · Level 52 |
| 0:02 | Small problem. There's nothing under it. | One of them misses. The ball falls 52 storeys | Small problem. Nothing under it. |
| 0:05 | So here's the plot. Just over an acre. Freehold. In TRX. | The ball lands and the plot draws itself around it | 1.08 acres · Freehold · In TRX |
| 0:09 | The mall is two hundred metres that way. The MRT, about eight hundred. | Bronze lines walk to the mall and on to the MRT entrance | The Exchange TRX, about 200 m · MRT Tun Razak Exchange, about 800 m |
| 0:14 | Now, add a building. Fifty-three storeys. Three hundred and fifteen homes. | Floors stack up out of the plot | 0 → 53 storeys · 315 homes |
| 0:18 | And there's your court. There's a pool on the same floor. And an ice bath, for whoever loses. | The top clicks in under the court; the pool; a tray slides out with the ice bath, hot bath, sauna and salt room | There's your court. · Level 52 · Sky pool · And an ice bath for whoever loses. |
| 0:23 | This is Beverly Residence. | The whole tower over the white city | Beverly Residence · TRX, Kuala Lumpur. Freehold. |
| 0:25 | The same group's One Equine was finished fifteen months early. | The camera keeps turning | 15 months early · One Equine, Seri Kembangan. Beverly Group with Surbana Jurong. |
| 0:29 | Comment Beverly for the floor plans. | Closer | Comment BEVERLY for the floor plans |
| 0:31 | So. Whose serve is it? | The tower drops away. The court stays up, and they play on | So. Whose serve is it? · the hook again |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print: "Indicative model. Map © OpenStreetMap, Overture" on every frame; "Not built yet. Expected completion: Q2 2032" from the name to the end of the call to action.

## Where each claim comes from

| Claim | Source |
|---|---|
| Freehold, TRX, 315 homes, 53 storeys, pickleball court and sky pool on level 52, onsen, ice bath, sauna, salt room, about 200 m to The Exchange TRX, about 800 m to MRT Tun Razak Exchange, expected completion Q2 2032 | senanghomes.com/projects/beverly-residence-trx/, read 25 Dec 2026 (price list of 10 Dec 2026) |
| 700 to 3,649 sq ft, 1 to 4+1 bedrooms, from RM1,712,270 for 700 sq ft (Instagram caption only) | Same page, checked again in the listing search on 25 Dec 2026 |
| 1.08 acres, freehold, 315 homes, Beverly Group | [EdgeProp](https://www.edgeprop.my/content/1916901/beverly-group-launch-rm11-bil-serviced-apartment-project-trx), read as a search summary on 25 Dec 2026 |
| One Equine finished 15 months ahead of its schedule; a joint venture between Beverly Group and Surbana Jurong | [StarProperty](https://www.starproperty.my/news/one-equine-completed-ahead-of-schedule-scores-85-in-qlassic/136241) and [Sinar Harian](https://www.sinarharian.com.my/article/789688/bisnes/one-equine-siap-15-bulan-lebih-awal-catat-skor-85-peratus-qlassic), read as search summaries on 25 Dec 2026. The statement is the group's own |

Not found in the press, only in the listing: the 53 storeys and what is on level 52. Not claimed: the quality score (sources differ on whether it covers one phase or the whole project), which floor the ice bath is on, a view, returns, short stays. The press gives a launch in late 2026, so the film says "Not built yet" and not "under construction".

**The model.** City: 12,397 real footprints from Overture Maps and OpenStreetMap; where the map has no height, it is estimated. The plot is read off the developer's own aerial picture and scaled to 1.08 acres. The tower, its top floor and the tray are our own sketch after the published facts, not the developer's drawings. The walking lines follow the streets on the map; they are not a measured route.

## Rebuild
`tools/tts.py` (af_heart, 1.1) → `tools/get_map_data.py` → `tools/build_geo.py assets/lib/geo.json` → `tools/render_model.js <frames> 14 3` (about 20 minutes) → `tools/encode_model.py <frames>` → `tools/sfx.py` → `tools/build.py` → `tools/music.py` (reads the voice times) → `hyperframes render`.
Credits: `assets/CREDITS.md`.
