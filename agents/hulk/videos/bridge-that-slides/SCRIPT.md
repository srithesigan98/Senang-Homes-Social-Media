# This bridge can slide

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 24 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

38.2 s (19 bars of music), loops into its first frame.

**The cast: a bridge with a face,** two towers that sway, a goose and a hornbill who pull a loaf of bread apart.

- **Hook (0-2 s):** "This bridge can slide. And you're standing on it." On screen from frame 0: THIS BRIDGE CAN SLIDE
- **Open loop:** why would anyone build a bridge that slides?
- **Second loop:** if the ends are free, what holds it up?
- **Close:** two legs on joints that turn. And your condo may hide a tiny version
- **What the buyer takes away:** look down at a viewing: a straight strip is planned, a crooked crack is a question
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This bridge can slide. And you're standing on it. | THIS BRIDGE CAN SLIDE | Goose and hornbill on the skybridge, which slides left and right between two towers with faces |
| vo02 | It joins KL's Twin Towers, 170 metres up. | KL'S TWIN TOWERS, 170 METRES UP | The goose rides a tape measure from 0 M to 170 M |
| vo03 | But tall towers sway in the wind. And each one sways on its own. | TALL TOWERS SWAY, EACH ONE ON ITS OWN | A cloud blows, the two towers lean out of step |
| vo04 | Hold a bridge tight at both ends, and something has to give. | HOLD IT TIGHT AT BOTH ENDS, SOMETHING HAS TO GIVE | Two birds pull a loaf until it snaps; below, a bolted bridge cracks |
| vo05 | So the engineers let go. When the towers move, the ends slide. In, and out. | SO THEY LET GO, THE ENDS SLIDE IN AND OUT | The hornbill takes the bolt out; the end of the bridge rolls in and out of the tower |
| vo06 | And two long legs hold it up from below. On joints that turn. | TWO LONG LEGS HOLD IT UP, ON JOINTS THAT TURN | Two striped legs swing up to the middle of the bridge, a joint turns up close |
| vo07 | Your condo may have a tiny version. See that metal strip on the floor? It hides a gap, so two blocks can move. | YOUR CONDO? A TINY VERSION, THIS STRIP HIDES A GAP, SO TWO BLOCKS CAN MOVE | A metal strip between two blocks lifts like a lid, a frog looks out of the gap |
| vo08 | So at your next viewing, look down. A straight strip is planned. A crooked crack? Ask. | LOOK DOWN, STRAIGHT? PLANNED, CROOKED? ASK | Two floors side by side: a straight strip, a crooked crack |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The spring, rumble and clank are shared house sounds.

## Where each claim comes from

| Claim | Source |
|---|---|
| The skybridge joins the towers on the 41st and 42nd floors, 170 m up | [Wikipedia, Petronas Towers](https://en.wikipedia.org/wiki/Petronas_Towers), opened |
| It is not fixed rigidly to the towers: it slides in and out as they sway | the same page, and [Otis](https://www.otis.com/en/sg/our-company/global-projects/project-showcase/petronas-twin-towers), search results, **not opened** |
| Two legs from level 29 on bearings that turn; the towers can move independently | [Thornton Tomasetti](https://www.thorntontomasetti.com/project/petronas-twin-towers?print=1), the structural engineers, search results, **not opened** |
| Buildings have movement gaps, covered by a strip | [Wikipedia, Expansion joint](https://en.wikipedia.org/wiki/Expansion_joint), opened |

**On screen for honesty:** "Sway drawn bigger than real life".
**Not claimed:** that the bridge is loose or not attached, that every condo has such a strip, or that a crooked crack is dangerous. The film says ask.
**Simplified:** the legs, joints and sliding ends are drawn as one simple mechanism.
**Weakest fact:** the turning joints, read through search results only.
