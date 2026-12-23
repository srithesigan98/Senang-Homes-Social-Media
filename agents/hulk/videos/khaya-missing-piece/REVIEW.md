# Review: The Missing Piece
- **Built:** storyline 1 of 3 (STORYLINES.md). One object, the red cut-out, carries hook, question, answer and loop.
- **Measured:** 1080x1920, 30 fps, 38.0 s, no black or frozen stretches; delivery copy near -14.5 LUFS. `hyperframes check` re-run on the final sources: ok: true, 5 warnings, all kept (two are the big "?" at 10.6 s, which sits just above the Reels/Shorts top line as it lands).
- **Looked at:** one frame per second of the final render, plus first against last frame (match).
- **Not done:** nobody has listened to it. Voice is local Kokoro; music is the bed already used in three earlier reels.
- **90% view figure:** kept as is, owner's decision on 2026-12-23 (source: developer brief; one public listing says "over 80%").
- **Confirm before posting:** the 11% price gap, if either price list has changed since Dec 2026.
- **Weakest shot:** the price bars, whose lower third is plain floor (left empty because app buttons cover it).
- **Kept on purpose:** dense captions track (one lane, word-timed).

## Logo (2026-12-23)
Owner rule: the Senang Homes logo is top right on every video. It was added to the finished MP4 and cover in `scripts/posters/`, not to `index.html`. After a rebuild, run `scripts/video_logo.py IN OUT --theme plate --y 199` on both.

## TikTok cut (2026-12-23)
The TikTok check held the full version back: the "Price per sq ft, -11%" scene counts as a price claim about a real project. `tools/tiktok_cut.py` takes that scene out (15.5-22.4 s, voice line and effects too) and gives 31.1 s, -14.5 LUFS. First item in `tiktok_queue.yaml`; `tiktok_backlog.py` posts it after its own check. Checked: a frame every 2 s, the join frame by frame, voice in sync with the full version (4 ms). Nobody has listened to it.
