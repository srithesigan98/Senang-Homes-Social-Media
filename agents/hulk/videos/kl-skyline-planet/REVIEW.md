# Review: Offices or homes? (planet version)
- **Status:** built 24 Dec 2026, queued for 10 Jan 2027 as the normal video on every platform. The paper version follows on 14 Jan.
- **Built:** one drawn world with camera moves instead of cuts: tug, 25 to 1, the planet, the race by year, 2023, today, through a window into a flat, back to the planet, into the first frame. Helpers and the three birds are reused from `trx-vs-merdeka-118`; the towers with faces, the planet and the flat are new. Not copied from Kurzgesagt's own videos.
- **Measured:** 1080x1920, 30 fps, 28.0 s, 12 MB, -15.0 LUFS, peak -3.0 dBFS, no black or frozen stretches. The voice sits 5 to 12 dB above music and effects. A speech-to-text pass on the mixed audio gives the script back with every figure right ("Senang" is heard as "Sanang"). First and last frames match.
- **Data:** the race and the planet are drawn from `tools/counts.json`, not by hand: 204 towers (105, 81, 18), 178 since 2000, 14 + 3 + 5 in 2023.
- **`hyperframes check`:** ok: true, 0 errors, 13 warnings, all kept (sound tails overlap in the editor's lanes; dense captions track).
- **Looked at:** one frame per second of the final render, larger stills, and every camera move in close steps.
- **Not done:** nobody has listened to it. Voice is local Kokoro. The figures must be recounted on the day.
- **Weakest shot:** the lower third of the race is plain ground (left empty because app buttons cover it).
