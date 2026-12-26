# Your condo is insured. Your sofa is not.

**Status: built 26 Dec 2026, on the calendar for 27 March 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music, loops into its first frame.

**One object: the insurance is a yellow raincoat.** The condo wears one. The sofa stands next to it in the rain.

- **Hook (0-3 s):** "Your condo is insured. Your sofa is not." The condo leans over, and all the water on its hood lands on the sofa.
- **The turn (9-12 s):** the raincoat covers the ceiling and the walls. The sofa, the fan, the TV and the rice cooker stay wet.
- **The part people remember (13-18 s):** turn your home upside down and shake it. Everything that falls out is on you.
- **What the viewer takes away:** ask for a copy of the building's policy, in writing. For your own things, ask about householder insurance.
- **Loop:** the wind takes the sofa's raincoat away, and it is back in the rain. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your condo is insured. Your sofa is not. | YOUR CONDO IS INSURED. YOUR SOFA IS NOT | The condo in its raincoat, the sofa in the rain. The condo leans over and the water on its hood lands on the sofa |
| vo02 | By law, your management must insure the building. Fire, lightning, even a burst pipe. | BY LAW, THEY MUST INSURE THE BUILDING. FIRE. LIGHTNING. EVEN A BURST PIPE | A goose in a guard's cap stands on THE LAW. A raincoat unrolls down the cold condo. A flame, a flash and a pipe can't hurt it |
| vo03 | But only the building. The ceiling. The walls. Not your things. | BUT ONLY THE BUILDING. THE CEILING. THE WALLS. NOT YOUR THINGS | A flooded living room. Raincoat cloth rolls over the hole in the ceiling and down the walls. The sofa and its friends wait for theirs |
| vo04 | Here's an easy test. Turn your home upside down, and shake it. | HERE'S AN EASY TEST. TURN YOUR HOME UPSIDE DOWN AND SHAKE IT | The condo's own hands pick up a home like a toy box, turn it over and shake it |
| vo05 | Everything that falls out, is on you. | EVERYTHING THAT FALLS OUT IS ON YOU | The floor opens. The owner falls out, then the fan, the TV and the rice cooker. The sofa lands on the owner. The kitchen stays in, it is screwed on |
| vo06 | And the new kitchen you built? Check their policy. If it's left out, you pay to fix it. | THE NEW KITCHEN YOU BUILT? CHECK THEIR POLICY. IF IT'S LEFT OUT, YOU PAY TO FIX IT | A proud new kitchen. A magnifying glass goes down the policy: walls, ceiling, lifts, and a red cross at the kitchen: LEFT OUT. A door falls off and the owner throws coins at it |
| vo07 | So ask for a copy, in writing. They have to give it to you. | ASK FOR A COPY IN WRITING. THEY HAVE TO GIVE IT TO YOU | The owner writes "Dear, a copy please!" The goose holds on to the policy, the by-law pulls harder |
| vo08 | For everything that fell out, there's a cover called, householder insurance. | FOR EVERYTHING THAT FELL OUT, THERE'S A COVER CALLED HOUSEHOLDER INSURANCE | A raincoat drops on every one of them, each in its own size. They dance in the rain |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Condo and sofa side by side in their raincoats. The wind takes the sofa's away. First frame |

Small print, as on screen:

- vo01-02: "Strata Management Act 2013, section 93. Strata homes in Peninsular Malaysia."
- vo03: "Section 93(2) covers 'the building'. Your things need a policy of your own."
- vo04-05: "A rule of thumb. Insurers call it 'contents': your household goods and personal effects."
- vo06: "By-law 8(7): what their policy leaves out, you repair at your 'own cost and expense'."
- vo07: "By-law 3(6): a written request and a small fee get you copies of all the policies."
- vo08: "Every policy has its own limits. Read it first. General information, not insurance advice."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. The sounds were made for the earlier reels in this series.

## Where each claim comes from

The law was read in the official text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management Act 2013 (Act 757), Part VIII "Insurances", and the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, Third Schedule (the by-laws). The site listed no amendment to the Act on 26 Dec 2026. The insurers' pages were read the same day. No insurer is named in the video or the captions.

| Claim | Source |
|---|---|
| By law, the management must insure the building | Section 93(1): "Any person or body who has a duty or is responsible under this Act to maintain and manage any building shall insure such building under a damage policy with a licensed insurer" |
| Fire, lightning, even a burst pipe | Section 93(2): "destroyed or damaged by fire, lightning, explosion, bursting or overflowing of water tanks or pipes, windstorms and any other occurrence specified in the policy" |
| Only the building: ceiling and walls, not your things | Section 93(2) pays for "the rebuilding of the building or its replacement by a similar building" and "the repair of damage" to it. Contents are not in the section. [An insurer's page](https://www.chubb.com/my-en/articles/personal/common-misconception-around-home-insurance.html): "it is compulsory for the management corporation (MC) of the building to ensure that the whole building is insured against fire. However, the contents of your unit will not be covered" |
| The shake test | Our own rule of thumb, and it says so on screen. [An insurer's guide](https://www.allianz.com.my/content/dam/onemarketing/azmb/wwwallianzcommy/product-document/HOHH-Annual-PW_ENG.pdf), page 10: a householder policy "covers Your household goods only, i.e. the movable possessions in your property" |
| The new kitchen: check their policy | The Act does not say whether an owner's own cupboards are "the building", and insurers treat it in their own ways, so the video says "check" |
| If it's left out, you pay to fix it | By-law 8(7): a proprietor shall "forthwith repair and make good at his own cost and expense any damage to his parcel if such damage is excluded under any insurance policy effected by the management corporation" |
| Ask for a copy, in writing; they have to give it | By-law 3(6): the management shall, "on the written request of a proprietor of a parcel and on payment of a fee which shall not exceed fifty ringgit, furnish to the proprietor ... the copies of all policies of insurance effected under the Act". The amount is in the Instagram text only |
| Householder insurance | Same guide, page 10. It lists fire, burst pipes, flood and theft with forced entry among the usual risks. Cover and limits differ from policy to policy |
| Every stage of a building's life | Section 93(1) says "any person or body"; by-law 2(1)(a) puts the developer and the joint management body in the management corporation's place |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |

**Left out on purpose:** gated landed homes. Section 97: the building on a land parcel is the owner's to insure, not the management's. The video says "condo".
