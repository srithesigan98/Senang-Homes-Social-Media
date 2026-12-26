# Your condo can clamp your car

**Status: built 26 Dec 2026, on the calendar for 24 March 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

36 s, 18 bars of music, loops into its first frame.

**One object: the clamp is a yellow car park creature.** One eye, two striped jaws, a padlock under its eye. It bites a small red car.

- **Hook (0-2.3 s):** "Your condo can clamp your car." The jaws are open on the first frame and snap shut on "clamp".
- **The joke everybody knows (9-14 s):** "just five minutes". The law has no five minute rule.
- **The turn (23-26 s):** the law puts a clamp on the clamp fee too.
- **What the viewer takes away:** if a stranger takes your bay, ask the management. The same rule works for you.
- **Loop:** the clamp sleeps beside the car, the wheel rolls over the line, one eye opens. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your condo can clamp your car. | YOUR CONDO CAN CLAMP YOUR CAR | The clamp has its jaws around the front wheel. It bites |
| vo02 | No warning needed. It's in the law. | NO WARNING NEEDED. IT'S IN THE LAW | A warning sign pops up and falls over. A book, BY-LAW 25, lands on the roof |
| vo03 | Block someone's car. Park outside the lines. Or borrow your neighbour's bay, for just five minutes. | BLOCK SOMEONE'S CAR. PARK OUTSIDE THE LINES. BORROW YOUR NEIGHBOUR'S BAY FOR JUST FIVE MINUTES | The car park from above. One drive, three wrongs, and each time a clamp comes up out of a hole in the road |
| vo04 | Sorry. The law has no five minute rule. | SORRY. THE LAW HAS NO 5-MINUTE RULE | A goose in a guard's cap looks for it in the book. The clamp bites, the "5 MIN ONLY!" sign falls, the owner comes back and drops the bubble tea |
| vo05 | And if the clamp scratches your car? They don't have to pay. | THE CLAMP SCRATCHES IT? THEY DON'T HAVE TO PAY | The clamp drags its teeth along the door. A repair bill flies to the goose and comes straight back |
| vo06 | Car alarm keeps crying for nothing? They can ban your car from coming home. | ALARM CRYING FOR NOTHING? THEY CAN BAN YOUR CAR | A butterfly sits on the car's nose and it cries like a baby. Then the gate comes down, and it rains |
| vo07 | But the law puts a clamp on them too. The clamp fee has a limit. | THE LAW CLAMPS THEM TOO. THE CLAMP FEE HAS A LIMIT | The goose pumps up the fee. A bigger clamp in a judge's wig bites the tube: LIMIT |
| vo08 | And if a stranger takes your bay? Now, the clamp works for you. | A STRANGER TAKES YOUR BAY? NOW THE CLAMP WORKS FOR YOU | A purple car takes YOUR BAY. The clamp, now with a collar and a tail of chain, jumps on it like a guard dog |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Car and clamp asleep. The wheel rolls over the line. First frame |

Small print, as on screen:

- vo01-02: "Strata Management Regulations 2015, by-law 25. Strata homes in Peninsular Malaysia."
- vo03: "By-law 25(1) and (2): clamped or towed away, 'without prior notice'."
- vo04: "By-law 25 gives no waiting time."
- vo05: "By-law 25: not liable for 'any damage or loss' caused by the clamping or towing."
- vo06: "By-law 25(7): if the false alarms become 'a frequent nuisance' to the other owners."
- vo07: "By-law 25 sets a maximum for the clamp charge. Real towing and holding costs come on top."
- vo08: "Ask your management to do it. The by-law gives the clamp to them, not to you."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. The sounds were made for the earlier reels in this series.

## Where each claim comes from

All of it was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws), by-law 25 "Vehicles". The same site's list of regulations showed no change to it on 26 Dec 2026.

| Claim | Source |
|---|---|
| They can clamp your car, no warning needed | By-law 25(1): "An improperly parked vehicle may be towed away or wheel-clamped by the management corporation, at the vehicle owner's cost without prior notice". By-law 25(2) says the same for the wrong bay |
| Block someone's car | By-law 25(1): every vehicle must be parked "without causing any obstruction to any adjacent vehicle or the flow of traffic" |
| Outside the lines; your neighbour's bay | By-law 25(2): "any vehicle parked outside the designated car parking bay or in any parking bay designated for another proprietor" |
| No five minute rule | By-law 25 gives no waiting time |
| They don't have to pay for a scratch | By-law 25(1)(b) and (2)(b): the management "shall not be liable for any damage or loss caused to such vehicle by the towing or wheel-clamping of the vehicle" |
| Crying alarm: they can ban the car | By-law 25(7): "If the false alarms become a frequent nuisance or annoyance to other proprietors, the management corporation may prohibit the vehicle from entering the development area for such period and upon such terms as the management corporation shall deem fit and proper" |
| The clamp fee has a limit | By-law 25(1)(a) and (2)(a): a charge "which shall not exceed ringgit two hundred, and with any towing cost and holding charge actually incurred". The amount is in the Threads and Instagram text only |
| It works for you | By-law 25(2) covers "any unauthorised vehicle parked in common property" and any car in a bay "designated for another proprietor". The power is the management's, not the owner's |
| Every stage of a building's life | By-law 1(2): from the developer's time, through the joint management body, to the management corporation |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |

**Not in the by-law:** what happens if your neighbour said yes. It makes no exception, but it says the management "may" clamp, not that it must.
