# What if nobody lived next door? 6 Kapas, Bangsar, Kuala Lumpur

38.1 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro af_heart (local, free) · original music

**Open loop (0:00):** what if nobody lived next door?
**First close (0:12):** then the whole floor is yours, corridor included.
**Second loop (0:16):** sounds made up? **Close (0:17):** someone built it.
**Hidden loop:** she has cotton in her ears from the first frame. **Close (0:27):** kapas is Malay for cotton.
**Loop (0:36):** "Then tonight, ask yourself..." runs straight into "What if nobody lived next door?"

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | What if nobody lived next door? | She sits up in bed with cotton in her ears. A drill comes through one wall, karaoke through the other | WHAT IF NOBODY LIVED NEXT DOOR? · DRRRR |
| 0:02 | Remove the one with the drill. | A giant hand lifts his flat out of the building, drill still running | ~~THE DRILL~~ |
| 0:03 | The one with the karaoke. | One finger flicks hers off the edge | ~~THE KARAOKE~~ |
| 0:05 | And the one who moves furniture at midnight. | Night falls, the sofa goes left, right, left. The hand crumples his flat into a ball and throws it away | ~~THE MIDNIGHT MOVER~~ · SKRRRT |
| 0:07 | The one upstairs? Sorry. Nobody can fix that. | A boy lies on the floor above and drops marbles on her bed. The hand wags a finger | THE ONE UPSTAIRS? SORRY. · TOK! |
| 0:10 | But now, nobody needs the corridor. So you keep it. | Morning. Her walls lie down, floor boards turn over from her bed outwards, furniture pops up | NOBODY NEEDS THE CORRIDOR · SO YOU KEEP IT |
| 0:14 | And the lift opens into your own lobby. | The lift opens onto her own mat | YOUR OWN LIFT LOBBY · HOME |
| 0:16 | Sounds made up? Someone built it. On a hill in Bangsar. | Five storeys land on her floor, a second tower stacks up, the hill grows out of cut green paper | SOUNDS MADE UP? · SOMEONE BUILT IT · ON A HILL IN BANGSAR |
| 0:19 | Two towers. Nineteen homes. One home on each floor. | Each storey gets its number, 1 to 19, then slides out like a drawer | 2 TOWERS · 19 HOMES · 1 ON EACH FLOOR |
| 0:23 | It's called 6 Kapas. Kapas is Malay for cotton. Yes. The stuff in your ears. | A cotton branch, then she stands there with the cotton in, and pulls it out | 6 KAPAS · KAPAS = COTTON |
| 0:28 | It's freehold, and it's finished. So you can walk in, and listen. | The picture taped on. The storeys above lift off again: she reads, a bird sings, the music has stopped | FREEHOLD · FINISHED IN 2021 · ARTIST'S IMPRESSION · WALK IN AND LISTEN |
| 0:33 | Comment "KAPAS" for the details, and follow senanghomes. Then tonight, ask yourself... | She cups her ear; then back to bed, and the neighbours are back | COMMENT "KAPAS" FOR THE DETAILS · FOLLOW |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print for the whole film: "Paper model, simplified, not to scale. One home per floor. Not a promise of silence."

## Where each claim comes from

| Claim | Source |
|---|---|
| Two towers, 19 homes, one home on each floor (10 in Tower A, 9 in Tower B) | senanghomes.com/projects/6-kapas/, read 25 Dec 2026; iProperty and PropertyGuru building pages say the same |
| Own lift lobby | Same page ("with its own lift lobby"); the floor plan in the developer's e-brochure for buyers marks a private lift lobby |
| On a hill in Bangsar | Same page: "a quiet hillside enclave of Bangsar"; the developer calls the site one of the highest points in Bangsar |
| Freehold, completed in 2021, so buyers view the actual home | Same page |
| Kapas is Malay for cotton | Wiktionary, Glosbe and the Austronesian Comparative Dictionary (kapas: cotton) |
| Sizes, pool, developer, list price (Instagram caption only) | Same page, price list updated 23 Nov 2026 |

Tower A's penthouse takes levels 10 and 11, so the top storey in the model is drawn taller. The rest of the building is simplified: the flat with the three neighbours is any condo, not a real one, and the rooms are not 6 Kapas's layout.

Not claimed: silence, soundproofing, a view, rental income or return, short stays, pets, prices on screen. 6 Kapas is not Kapas Heights and not 12 Kapas.

## Rebuild
`tools/tts.py` (af_heart, 1.12) → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
