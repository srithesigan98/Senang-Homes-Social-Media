# This hill is asleep

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 13 April 2027, the owner has not approved one.

**Style:** hand-painted Japanese animated cinema, as the owner asked on 26 Dec 2026. Only the feeling is borrowed: big skies, wind, a gentle giant, quiet moments. Characters, places and copy are our own, and posts do not name any studio or director. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

44.78 s, loops into its first frame.

**The cast:** a hill that is really a sleeping pangolin (our own; the Malayan pangolin sleeps curled up and looks a lot like a hill), a house hunter with a long braid and a green scooter, an engineer with a stethoscope, a hen.

- **Hook (0-2 s):** "This hill is asleep. And there's a house on its back." On screen from frame 0: This hill is asleep
- **Open loop:** what wakes it?
- **Second loop:** how can a buyer tell?
- **Close:** water that cannot get out; look for it after heavy rain, then ask an engineer how the hill is sleeping
- **What the buyer takes away:** visit a hillside home after heavy rain, look at drains, wall and slope, and ask a geotechnical engineer
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This hill is asleep. And there's a house on its back. | This hill is asleep | A sleeping pangolin as big as a hill, a white house on its back, a house hunter with a scooter below |
| vo02 | When it rains, the hill drinks. | (picture only) | In the rain it stretches its long snout down to a stream and drinks |
| vo03 | Then it lets the water out again, through little holes in the wall. | Weep holes | Clear water runs out of small holes in the wall; she holds her hand under one |
| vo04 | If the holes are blocked, the water stays inside. And the hill can't sleep. | Blocked | Blocked holes and roots close up; the camera tilts up to one enormous open eye above the wall |
| vo05 | It will tell you. Trees that lean. Cracks that grow. Water that turns muddy. | Trees that lean / Cracks that grow / Water that turns muddy | The trees tilt, two cracks run across the path, the clear stream turns brown |
| vo06 | A hill like that, may turn over. | (picture only) | Night storm: the hill stirs, the house on its back stands crooked |
| vo07 | So before you buy, visit after heavy rain. Look at the drains. Look behind the house. | Visit after heavy rain | She clears wet leaves out of the drain behind the house, a hen watches |
| vo08 | Then ask an engineer, how the hill is sleeping. | Ask an engineer | The engineer listens to the hill with a stethoscope |
| vo09 | If it sleeps well, the view is wonderful. Just close the gate, quietly. | (picture only) | Sunrise: she shuts the gate very quietly, a finger on her lips; the hill sleeps and smiles |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- Builders call them weep holes.
- A geotechnical engineer. In danger: leave, then call 999.

Voice: local Kokoro, the house voice, slower than usual, with room for the pictures.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.05` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Leaning trees, growing cracks and muddy water are early signs of a landslide | [The Star, January 2025](https://www.thestar.com.my/news/nation/2025/01/14/interactive-early-warning-signs-of-a-landslide---here-is-what-you-need-to-look-out-for) (list of the Mineral and Geoscience Department), [Utusan, October 2024](https://www.utusan.com.my/rencana/2024/10/pembangunan-tanpa-kawalan-berisiko-tanah-runtuh/), search results, **not opened** |
| A wall that holds back a slope has small holes to let the water out; when they are choked the water stays behind it | [BCA Singapore on safe slopes](https://www1.bca.gov.sg/public/resources/safe-slope-and-slope-protection-structures) lists a choked weep hole with no water after rain as a sign of trouble, [EdgeProp on retaining walls](https://edgeprop.my/content/1906454/serious-attention-needed-prevent-retaining-wall-failures-again), search results, **not opened** |
| Trapped water builds up pressure in a slope | [Utusan, November 2025](https://www.utusan.com.my/nasional/2025/11/tekanan-dalam-tanah-punca-dinding-pecah-jmg/), search result, **not opened** |
| Ask for a geotechnical assessment | [New Straits Times, November 2016](https://pressreader.com/malaysia/new-straits-times/20161120/281904477768534), search result, **not opened** |

**Tone:** landslides have cost lives in Malaysia. Nobody is hurt or in danger in the pictures, no real place is named, and the small print says to leave first.

**Not claimed:** that a wall that drips is safe, or that a dry one is not. That is the engineer's job.

**For an engineer to look at before it posts:** the scenes with the holes in the wall.

**Close to another video:** `wall-that-holds-neighbours` (21 March) is about a wall inside a home.
