# Your condo is your castle. No moat allowed

**Status: built 27 Dec 2026, on the calendar for 24 May 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

38 s, 19 bars of music at 120 beats a minute, loops into its first frame.

**One walk through a home that thinks it is a castle.** A condo owner may defend the home in three ways: locks, screens, child safety. The camera walks from room to room behind the king, who wears a saucepan as a helmet. In the flat below, the neighbours put up with all of it.

- **Hook (0-3.6 s):** a moat in the corridor of floor 12, with a crocodile. The neighbour rows home with the shopping. The guard pulls the plug. "MY MOAT!"
- **The law (4.2-6.9 s):** the by-law on a scroll, "A proprietor may install...", and three shields.
- **Locks (7.5-9.9 s):** a masked civet cat, five padlocks, a door in the face. The king sleeps through it.
- **Screens (10.9-14.3 s):** mosquito knights bend their lances on the mesh. Then a macaque arrives. The king eats a banana in front of it.
- **Child safety (15.3-18.5 s):** the little prince gallops at the balcony on a stick horse, bounces off the safety gate and lands on a cushion. "AGAIN!"
- **The three conditions (19.6-24.8 s):** the tower goes back inside the walls, the crooked grille is screwed on straight, the pink castle flat turns as plain as the flats around it.
- **Ask first (25.8-28.6 s):** a net, and a golden helmet for the outside look. The management stamps YES.
- **What the viewer takes away (29.1-31.9 s):** at a viewing, ask which grille is approved.
- **Loop:** the king fills the moat again. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Your condo is your castle. But no moat in the corridor. | CONDO CASTLE. NO MOAT ALLOWED | Moat, crocodile, plug, "MY MOAT!" |
| vo02 | The by-laws let you defend it. In three ways. | DEFEND IT IN 3 WAYS | Scroll, saucepan helmet, three shields |
| vo03 | One. Locks. To keep the burglars out. | 1. LOCKS. BURGLARS OUT | Five padlocks, a door in the face |
| vo04 | Two. Screens. Against mosquitoes. And monkeys. | 2. SCREENS. MOSQUITOES OUT. MONKEYS TOO | Bent lances, a macaque on the mesh |
| vo05 | Three. Child safety. To keep the little prince in. | 3. CHILD SAFETY. KEEP THE PRINCE IN | Stick horse, gate, cushion, "AGAIN!" |
| vo06 | But stay inside your walls. | STAY INSIDE YOUR WALLS | The guard pushes the tower in |
| vo07 | Fit it properly. | FIT IT PROPERLY | Plasters become screws, a spirit level |
| vo08 | And match the building. | MATCH THE BUILDING | The pink castle flat turns plain |
| vo09 | A net, or a new look outside? Get a yes first. | A NET? A NEW LOOK? GET A YES FIRST | Management office, the stamp |
| vo10 | Buying with small kids? Ask which grille is approved. | BUYING WITH KIDS? ASK WHICH GRILLE | Four grilles, the plain one glows |
| vo11 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The moat fills up. First frame |

Small print, as on screen:

- vo01: "Strata by-laws 2015, by-law 22. The moat is our joke. Strata homes in Peninsular Malaysia."
- vo02: "By-law 22(3): what an owner 'may install'."
- vo03: "'Any locking or safety device for protection of his parcel against intruders'. By-law 22(3)(a)."
- vo04: "'Any screen or other device to prevent entry of animals or insects'. By-law 22(3)(b)."
- vo05: "'Any safety structure or device to prevent children from harm'. By-law 22(3)(c)."
- vo06 to vo08: "By-law 22(3): not on common property, 'competent and proper', in keeping with the building."
- vo09: "Netting: by-law 13. The look of the outside: by-law 11, in writing."
- vo10: "Our own tip, not a rule."

Voice: local Kokoro `bm_george`, 1.2x. A `|` in `tools/lines.tsv` is a breath of 0.2 s.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

The sounds were made for the earlier reels in this series, except one, made with ffmpeg:

- `toot.ogg`, a short toy trumpet: `-f lavfi -i "aevalsrc='st(0,if(lt(t,0.13),587.33,if(lt(t,0.26),587.33,880)));0.2*(sin(2*PI*ld(0)*t)+0.6*sin(4*PI*ld(0)*t)+0.45*sin(6*PI*ld(0)*t)+0.25*sin(8*PI*ld(0)*t))*if(lt(t,0.26),min(1,min(mod(t,0.13)*80,(0.13-mod(t,0.13))*60)),min(1,(t-0.26)*80))':s=48000:d=0.8" -af "lowpass=f=4200,afade=t=out:st=0.5:d=0.3" -c:a libvorbis -q:a 5`

## Where each claim comes from

The law was read in the official English and Malay text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, by-laws in the Third Schedule, and the Strata Management Act 2013 (Act 757). The site listed no amendment to P.U.(A) 107/2015 on 27 Dec 2026.

By-law 22, in the official English:

- (1) "A proprietor shall not do anything to his parcel which may encroach on any part of the common property or any other parcel."
- (3) "A proprietor may install- (a) any locking or safety device for protection of his parcel against intruders or to improve safety within his parcel; (b) any screen or other device to prevent entry of animals or insects into his parcel; or (c) any safety structure or device to prevent children from harm; Provided that such installations shall not encroach on any part of the common property and any locking or safety device, screen, any other device or structure shall be installed by the proprietor in a competent and proper manner and shall have an appearance that will complement the building and shall be in keeping with the appearance of the rest of the building."

| Claim | Source |
|---|---|
| No moat in the corridor | By-law 22(1) and the condition in 22(3): nothing may "encroach on any part of the common property". The moat and the crocodile are our joke, and the small print says so |
| The by-laws let you defend it, in three ways | By-law 22(3): "A proprietor may install", with the three points (a), (b) and (c) |
| Locks, to keep the burglars out | By-law 22(3)(a) |
| Screens, against mosquitoes and monkeys | By-law 22(3)(b): "entry of animals or insects". Mosquitoes and monkeys are our own examples |
| Child safety | By-law 22(3)(c) |
| Stay inside your walls | By-law 22(3): "shall not encroach on any part of the common property" |
| Fit it properly | By-law 22(3): "in a competent and proper manner" |
| Match the building | By-law 22(3): "in keeping with the appearance of the rest of the building" |
| A net: get a yes first | By-law 13: "any netting installed shall first be approved by the management corporation" |
| A new look outside: get a yes first | By-law 11: no change to "the appearance, colour code and façade to any part on the exterior of his parcel without the prior written approval of the management corporation and, where necessary, the approval of the appropriate authority" |
| Ask which grille is approved | Our own tip, and the small print says so |
| Your building can add rules of its own (Instagram text) | Act 757, section 70: a management corporation may make additional by-laws that are not inconsistent with these |
| Renting? You too (Instagram text) | By-law 1(1): the by-laws bind tenants and occupiers too |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
