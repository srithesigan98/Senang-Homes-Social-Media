# The lift mirror isn't for your hair

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 27 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

36.8 s (18 bars of music), loops into its first frame.

**The cast: a vain goose in sunglasses,** a bird in a wheelchair, a chick who stands in the way, and a lift with a voice.

- **Hook (0-2 s):** "The mirror in your lift isn't for your hair." On screen from frame 0: NOT FOR YOUR HAIR
- **Open loop:** then what is it for?
- **Second loop:** what else is the lift hiding?
- **Close:** it helps a wheelchair back out, and one day it could help you
- **What the buyer takes away:** check the lift at a viewing: a mirror, bumps, a voice
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | The mirror in your lift isn't for your hair. | NOT FOR YOUR HAIR | The goose combs a purple quiff in the lift mirror |
| vo02 | Watch. A wheelchair rolls in. And in a small lift, there's no room to turn around. | A WHEELCHAIR ROLLS IN, NO ROOM TO TURN | The lift from above: NEEDS THIS MUCH ROOM is wider than the lift |
| vo03 | So the only way out is backwards. And you can't see who's behind you. | THE ONLY WAY OUT, BACKWARDS, BEHIND YOU? | WHAT YOU SEE: JUST A WALL. Behind, a chick stands in the door |
| vo04 | Now add a mirror. Look. There's the door. There's the little one. Stop! | NOW ADD A MIRROR, STOP! | A mirror drops in, the door and the chick show up in it, the wheels stop |
| vo05 | And the lift is hiding more. The bumps on the buttons? Some people read them with a finger. | WHY THE BUMPS? READ WITH A FINGER | A finger feels the 8: EIGHT! |
| vo06 | The voice that calls your floor? It's for someone who can't see the number. | WHY THE VOICE? CAN'T SEE THE NUMBER | EIGHTH FLOOR, says the lift |
| vo07 | And one day, it could be for you. A pram. A broken leg. Two bags of rice. | ONE DAY IT COULD BE YOU | Pram, plaster leg and rice bags take turns in the lift |
| vo08 | So at your next viewing, forget your hair. Check the lift. A mirror? Bumps? A voice? | FORGET YOUR HAIR, CHECK THE LIFT | A checklist: MIRROR, BUMPS, VOICE |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The spring, tick and ding are shared house sounds.

## Where each claim comes from

| Claim | Source |
|---|---|
| Where a wheelchair cannot turn in a small lift, a device such as a mirror lets the user see behind when backing out | Malaysian Standard MS 1184:2014, Amendment 1:2017, clause 15.4.3, [a copy](https://www.scribd.com/document/403000915/MS-1184-2014-AMD-1-2017-P-pdf), and [RIBA's lift checklist](https://www.architecture.com/-/media/GatherContent/Business-Benchmarking/Additional-Documents/19-Passenger-liftspdf.pdf) for the UK, search results, **not opened** |
| Raised signs to feel on the buttons and spoken floor numbers | [a summary of MS 1184](https://sydneyaccessconsultants.com.au/articles/580-understanding-ms-1184-2014-a-comprehensive-guide-to-universal-design-and-accessibility-in-malaysia.html), search results, **not opened** |
| The dots on the button spell 8 | braille number sign (dots 3, 4, 5, 6), then dots 1, 2, 5 |

**Not claimed:** that every condo lift must have a mirror, or that a lift without one breaks a rule. Bigger lifts let a wheelchair turn.
**Simplified:** mirrors in lifts have other uses too (they make a small space feel bigger, and people like them). The film talks about the one in the standard.
**Weakest fact:** the standard was read as a search result, not as the full document.
