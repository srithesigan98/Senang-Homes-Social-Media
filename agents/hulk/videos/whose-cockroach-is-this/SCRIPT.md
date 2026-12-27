# Whose cockroach is this?

**Status: built 27 Dec 2026, on the calendar for 31 May 2027.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best` and the reels after it, same voice and birds. World, characters and copy are our own. Logo top right for the whole video.

36 s, 18 bars of music at 120 beats a minute, loops into its first frame.

**One walk of one cockroach.** A cockroach with a suitcase, a straw hat and a bow tie looks for a home. Whose problem it is depends on where it stands. At every corner the whole world rolls a quarter turn, because a cockroach just keeps walking. Under the floor, more cockroaches live rent-free in all scenes.

- **Hook (0-3.1 s):** it lands on the doorstep. The management goose and the owner, a hornbill, point at each other: "YOURS!" "NO, YOURS!" It hops over the line, left, right, left, and the label jumps from MANAGEMENT to OWNER.
- **In the corridor, one step inside (3.6-8.1 s):** two steps, two different people in charge.
- **By-law 13 (8.9-13.1 s):** "take all necessary steps" is a dance with footprints on the wall. The hornbill hides a slipper behind its back until the word "out".
- **The guest list (13.9-16.6 s):** termites, rats and insects queue at the door of a club called HOME. All crossed out. The cockroach tries glasses and a moustache. SORRY!
- **Wrap it, wipe it (17.6-20.7 s):** the rubbish bag gets a string and a bow, the party on top is thrown out, the leak is mopped up. The guests jump down the drain by themselves.
- **The shared pipes (21.6-24.5 s):** down there runs a train, the PIPE LINE. The goose comes in from above with a torch: "TICKETS?" CLOSED.
- **What the viewer takes away (25.4-29.9 s):** at a viewing, look under the sink. A whole family is having dinner. "WE'RE EATING!" The doors slam. SOLD.
- **Loop:** goose and hornbill shake hands. Then someone comes down on an umbrella. "HI!" First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | Whose cockroach is this? It depends where it stands. | WHOSE COCKROACH IS THIS? | The doorstep, "YOURS!" "NO, YOURS!", three hops |
| vo02 | In the corridor? The management's. | IN THE CORRIDOR: MANAGEMENT'S JOB | It walks left, the goose jumps |
| vo03 | One step inside, and it's yours. | ONE STEP INSIDE: YOUR JOB | It walks right, the hornbill jumps |
| vo04 | By-law thirteen. Take all necessary steps, to keep pests out of your home. | TAKE ALL NECESSARY STEPS | The dance, the slipper |
| vo05 | Termites. Rats. Insects. The whole guest list. | PESTS? NOT TONIGHT | The club door, the list, SORRY! |
| vo06 | So wrap your rubbish tightly. And clean up what leaks out. | WRAP YOUR RUBBISH. CLEAN UP THE LEAKS | The string, the bow, the mop |
| vo07 | The pipes everyone shares? That's the management again. | SHARED PIPES? MANAGEMENT'S JOB | The PIPE LINE, "TICKETS?", CLOSED |
| vo08 | Viewing a condo? Look under the sink first. Somebody may have moved in already. | VIEWING A CONDO? LOOK UNDER THE SINK | The family dinner, SOLD |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | The handshake, the umbrella. First frame |

Small print, as on screen:

- vo01: "Strata homes in Peninsular Malaysia. Act 757 and the strata by-laws of 2015."
- vo02: "The management must 'properly maintain and manage' the common property. Act 757, section 59."
- vo03: "By-law 13: the owner must 'prevent his parcel from infestation'. Tenants too: by-law 2(3)."
- vo04: "'A proprietor shall take all necessary steps'. Strata by-law 13."
- vo05: "'Termites, vermin, rodents, pests and insects'. Strata by-law 13."
- vo06: "By-law 26: rubbish 'securely wrapped', spills 'promptly removed and cleaned up'."
- vo07: "By-law 3(2): the management maintains pipes used for more than one home."
- vo08: "Our own tip, not a rule."

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin>` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`. All sounds were made for earlier reels in this series and other videos of the channel.

## Where each claim comes from

The law was read in the official English and Malay text on [lom.agc.gov.my](https://lom.agc.gov.my): the Strata Management (Maintenance and Management) Regulations 2015, P.U.(A) 107/2015, by-laws in the Third Schedule, and the Strata Management Act 2013 (Act 757). The site listed no amendment to P.U.(A) 107/2015 on 27 Dec 2026.

By-law 13, in the official English: "A proprietor shall take all necessary steps to prevent his parcel from infestation by termites, vermin, rodents, pests and insects provided that any netting installed shall first be approved by the management corporation."

| Claim | Source |
|---|---|
| In the corridor it is the management's | Act 757, section 59(1)(a): the management corporation must "properly maintain and manage the subdivided building or land and the common property". **Our reading:** the law does not name cockroaches in corridors; keeping the common property in good order includes them |
| One step inside, and it's yours | By-law 13: the owner must "prevent his parcel from infestation". By-law 2(3): "proprietor" includes the family, a tenant, an occupier and an invitee |
| Take all necessary steps | By-law 13, word for word |
| Termites, rats, insects | By-law 13: "termites, vermin, rodents, pests and insects" |
| Wrap your rubbish tightly | By-law 26(4): the owner "shall ensure that the refuse is securely wrapped" |
| Clean up what leaks out | By-law 26(3): "Any spillage from his refuse shall be promptly removed and cleaned up by the proprietor" |
| The pipes everyone shares are the management's | By-law 3(2): the management corporation shall "maintain, repair and, where necessary, renew or upgrade sewers, pipes, wires, cables and ducts" used "in connection with the enjoyment of more than one parcel or the common property" |
| Look under the sink first | Our own tip, and the small print says so |
| No rubbish in the corridor, nothing down the sink (Instagram text) | By-law 26(6)(b) and 26(6)(a) |
| A net needs a yes first (Instagram text) | By-law 13, last part |
| Peninsular Malaysia | Act 757, section 1(2): "applies only to Peninsular Malaysia and" Labuan |
