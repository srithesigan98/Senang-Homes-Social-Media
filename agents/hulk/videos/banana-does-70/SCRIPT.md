# This banana skin is about to do 70 km/h. M Aspira, Taman Desa, Kuala Lumpur

38.4 s · 9:16 · 30 fps · paper collage, Vox style (Three.js paper stage + HyperFrames) · voice: Kokoro bm_george (local, free) · original music

**Open loop (0:00):** how does a banana skin do 70 km/h?
**First close (0:09):** a valve opens and the fans pull it into a pipe.
**Second loop (0:18):** 1,618 homes. What happens to all their bins? **Close (0:26):** the pipe.
**Third loop (0:29):** ask where the rubbish goes. **Close (0:31):** the good answer is under the floor.
**Loop (0:36):** "Right. Who has finished their banana?" A helmet lands on the next skin, and the film starts again.

| Time | Voice | Picture | On-screen text |
|---|---|---|---|
| 0:00 | This banana skin is about to do seventy kilometres an hour. | A banana skin in a crash helmet, hands on hips, on an open rubbish hatch. A giant finger pushes the hatch shut | THIS BANANA SKIN IS ABOUT TO DO 70 KM/H · NO DIVING |
| 0:04 | First, it waits. In a chute, on a closed valve. | It falls past four floors and lands behind a milk carton, a tea bag, an eggshell and a fish bone. Lift music. The clock spins | FIRST, IT WAITS · ON A CLOSED VALVE · CLOSED |
| 0:07 | Then the valve opens. And the fans pull. | The floor goes. They hang on, one by one they don't | THE VALVE OPENS · THE FANS PULL · FWOOP! |
| 0:10 | Under the road. Past the traffic. | It flies through a cut-open pipe while everybody above it honks | UNDER THE ROAD · UP TO 70 KM/H · HONK |
| 0:12 | And into one sealed box. One truck. Gone. | Lumps climb a pipe neck and plop into a box. The lid slams, a lorry takes it away | 1 SEALED BOX · 1 TRUCK · GONE. |
| 0:15 | A hospital in Sweden did it first. In nineteen sixty-one. | The lorry drives straight into a snowy 1961. A nurse, a brick hospital, a banana skin in a wool hat | A HOSPITAL IN SWEDEN DID IT FIRST · 1961 |
| 0:19 | Now picture one thousand, six hundred and eighteen homes. And all their bins. | Two towers; 1,618 windows light up, one for each home. Then the bins arrive | 1,618 HOMES · AND THEIR BINS |
| 0:23 | M Aspira, in Taman Desa, is getting the pipe instead. | The banana skin stands on the mountain of bins and winks. One slurp, all gone | M ASPIRA · TAMAN DESA, KL · GETS THE PIPE INSTEAD |
| 0:27 | Show galleries show you the lobby. Ask where the rubbish goes. | A very shiny lobby. A finger pushes it aside: behind it, the rubbish room | THEY SHOW YOU THE LOBBY · ASK WHERE THE RUBBISH GOES |
| 0:31 | Good buildings have a good answer. | The picture is taped on, the ground drops away, and the banana skin flies past underneath | AUTOMATED WASTE COLLECTION SYSTEM · IT'S IN THE BROCHURE · ARTIST'S IMPRESSION |
| 0:33 | Comment "ASPIRA" for the details, and follow senanghomes. | It winks and waves | COMMENT "ASPIRA" FOR THE DETAILS · FOLLOW |
| 0:36 | Right. Who has finished their banana? | Another skin, asleep on the hatch. A fist lowers the helmet | the question again |

The Senang Homes logo sits top right for the whole film (owner rule for every video, 2026-12-23). Small print changes with the scene: "How these systems usually work, simplified. Up to 70 km/h, according to their makers." / "1 yellow window = 1 home. Not the real layout. Paper bins, for the joke. Details may change." / "This show gallery and agent are made up. The system: see the developer's brochure."

## Where each claim comes from

| Claim | Source |
|---|---|
| Waste travels at up to 70 km/h | Envac (its Bergen and city pages) and Stream, a Malaysian maker, both quote "up to 70 km/h" for this kind of system; read as search summaries on 25 Dec 2026. It is not a figure for M Aspira |
| Waits in the chute on a closed valve; the valve opens; fans pull it through pipes to sealed containers, which a truck collects | How the same makers describe suction waste systems. Simplified |
| First one: a hospital in Sweden, 1961 | Sollefteå Hospital, 1961: Envac's own history and Wikipedia |
| M Aspira: 1,618 units, two towers, Automated Waste Collection System | Mah Sing's public e-pamphlet for M Aspira (says it is approved by the National Housing Department; advertising permit to 26 Aug 2027) |
| Taman Desa, sizes, bedrooms, pool, courts, shuttle, 99-year leasehold, June 2029 (caption only) | Same e-pamphlet |
| From RM538,800 for 706 sq ft (Instagram caption only) | senanghomes.com/projects/m-aspira/, read 25 Dec 2026 |

Not claimed: which make or type of system M Aspira uses, its speed, no smell, no bins, no trucks, storey counts, returns, short stays, a view. The towers are a counting chart: 686 windows in one (14 across) and 932 in the other (19 across, plus one), as in the pamphlet's unit split, not the real floor plan. The internal sales kit was not used.

## Rebuild
`tools/tts.py` (bm_george, 1.16) → `tools/align.py` → `tools/props/sprites.py` → `tools/props/shoot.cjs` → `tools/props/print.py` → `tools/sfx.py` → `tools/build_cues.py` → `tools/music.py` (reads the voice times) → `tools/build.py` → `hyperframes render`.
Credits: `assets/CREDITS.md`.
