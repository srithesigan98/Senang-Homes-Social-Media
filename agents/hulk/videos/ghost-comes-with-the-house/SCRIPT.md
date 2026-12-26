# This house has a ghost. Does the seller have to tell you?

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the ghost, the hornbill seller with the zipped beak and the sick horse are new. Logo top right for the whole video.

38 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This house has a ghost. Does the seller have to tell you? | THIS HOUSE has a ghost, MUST THE SELLER tell you? | A ghost waves from the roof. The hornbill seller whistles and sweats |
| vo02 | Usually, no. In Malaysia, keeping quiet is not the same as lying. | USUALLY? NO., KEEPING QUIET, IS NOT LYING | The seller zips up its beak |
| vo03 | The law even has an example. A man sells a sick horse. He knows, and says nothing. That's not fraud. | THE LAW'S EXAMPLE, A SICK HORSE, HE KNOWS and says nothing, THAT'S NOT FRAUD | A law book opens. A green horse is sold with a straight face |
| vo04 | But lying is. So ask. Did someone die here? Does it flood? | BUT LYING IS, SO ASK | The seller's beak grows. The goose asks its two questions |
| vo05 | If they lie, and that's why you bought it, you may be able to cancel the deal. | IF THEY LIE, YOU MAY CANCEL the deal | The contract is torn up and the money flies back |
| vo06 | Painting over the damp? Hiding it on purpose, can be fraud too. | PAINTED OVER the damp?, HIDING IT can be fraud too | A roller paints over the damp, and the damp comes back |
| vo07 | And here's a trick, right from the law book. Say, if you keep quiet, I'll take it there's no ghost. Now their silence, is an answer. | THE LAW BOOK TRICK, TEXT THEM THIS, THEIR SILENCE is an answer | The goose sends the message. The dots blink, and nothing comes |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The ghost on the roof: first frame |

Small print, as on screen: "Unless they have a duty to speak. Contracts Act 1950, Section 17." "Contracts Act 1950, Section 17, example (a)." "Saying something they don't believe is true, to fool you. Section 17(a)." "A court may have to decide. Not if a simple check would have shown it. Section 19." "Contracts Act 1950, Section 17(b)." "Section 17, example (c). Send it in writing, so you can keep it. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

Contracts Act 1950, Act 136 ([official text](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20136.pdf)), read on 26 Dec 2026. The point that there is no general duty to tell a buyer about a haunted house is also in [iProperty's guide](https://www.iproperty.com.my/guides/haunted-house-malaysia-can-i-take-legal-action).

| Claim | Section |
|---|---|
| Keeping quiet about facts that matter is not fraud, unless there is a duty to speak or the silence counts as speech | Act 136, 17, Explanation |
| The unsound horse sold at auction: the seller says nothing, and it is not fraud | 17, illustration (a) |
| Saying something is true without believing it, to deceive, is fraud | 17(a) |
| Hiding a fact on purpose is fraud | 17(b) |
| "If you do not deny it, I shall assume that the horse is sound." He says nothing, and his silence equals speech | 17, illustration (c) |
| A contract agreed because of fraud can be cancelled by the person who was fooled, unless ordinary care would have uncovered it | 19 |

Left out of the film: a close relationship can create a duty to speak (illustration (b)), and a developer's sale contract has its own rules.
