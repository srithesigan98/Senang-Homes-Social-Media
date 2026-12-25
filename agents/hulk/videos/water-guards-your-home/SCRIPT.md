# A cup of water guards your home

**Status: built 25 Dec 2026, not scheduled.** Suggested date: 25 February 2027. Nothing posts until the owner approves a date.

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `lightning-hit-this-condo`. World, characters and copy are our own. Logo top right for the whole video.

36.05 s (18 bars of music), loops into its first frame.

**The cast: a cup of water as a guard,** green smells that want to come in, and a goose in a wig and a watchmaker's glass.

- **Hook (0-2 s):** "A cup of water is guarding your home." On screen from frame 0: A CUP OF WATER GUARDS YOUR HOME
- **Open loop:** guards it from what?
- **Second loop:** the guard has one weakness. Which?
- **Close:** it dries up in an empty home, so the smell means thirsty, maybe not broken
- **What the buyer takes away:** sniff the bathroom, then ask when the tap last ran
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | A cup of water is guarding your home. | A CUP OF WATER GUARDS YOUR HOME | A cup of water in a guard cap stands ON GUARD in a bend of pipe, green smells below |
| vo02 | It sits in a bend in the pipe. Under your sink. Under your shower. Under the floor. | IT SITS IN A BEND, SINK. SHOWER. FLOOR. | The same bend under a sink, a shower and a floor drain |
| vo03 | The smell from the sewer comes up. And the water says, no. | SEWER SMELL COMES UP, THE WATER SAYS NO | The smells climb the pipe and bump into the water: NO. |
| vo04 | Who gave us this bend? A watchmaker. In 1775. | WHO MADE THIS BEND? A WATCHMAKER IN 1775 | The goose in a wig bends a pipe among clocks, PATENT |
| vo05 | But the guard has one weakness. Leave a home empty for months, and slowly, it dries up. | ONE WEAKNESS, EMPTY HOME? IT DRIES UP | Months fly past, the guard shrinks |
| vo06 | And then? The smell walks right in. | THE SMELL WALKS IN | The smells march through the dry pipe into the bathroom |
| vo07 | So a smelly empty condo may not be broken. It may just be thirsty. Pour in some water. | SMELLY CONDO? MAYBE NOT BROKEN, MAYBE JUST THIRSTY, POUR IN SOME WATER | A jug fills the bend and the guard is back |
| vo08 | So at your next viewing, sniff the bathroom. Then ask, when did the tap last run? | SNIFF THE BATHROOM, THEN ASK ABOUT THE TAP | The goose sniffs the drain and asks WHEN? |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the start: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `lightning-hit-this-condo`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`. The splash comes from `pool-with-no-edge`.

## Where each claim comes from

| Claim | Source |
|---|---|
| A bend in the pipe holds water that keeps sewer gas out of the building; it can dry out when it is not used | [Wikipedia, Trap (plumbing)](https://en.wikipedia.org/wiki/Trap_(plumbing)), opened |
| Alexander Cumming, a watchmaker, patented the S-bend in 1775 | [Wikipedia, Alexander Cumming](https://en.wikipedia.org/wiki/Alexander_Cumming), opened |
| Months without use dry it out; a cup or two of water fills it again | [Star Tribune](https://www.startribune.com/article/494889441), search results, **not opened**; no Malaysian source |

**Said for honesty:** "may not be broken", "may just be thirsty".
**Not claimed:** how many months it takes in Malaysian weather, or that every bathroom smell is a dry trap. Leaks and blocked vents smell too.
**Simplified:** "gave us this bend" stands for the 1775 patent of an S-shaped bend for a toilet.
**Weakest fact:** "months", from one American article read through search results.
