# Review — Same Salary, Two KL Buyers (Senang Homes Reel)

## Storylines Considered
1. **Two Buyers, Same Salary (Built):** Side-by-side underwriting sheet (`#F3F0E7`) over `#142E2B` forest ground comparing `Buyer A` (`72% DSR`, `✗ REJECTED`) vs `Buyer B` (`54% DSR`, `✓ APPROVED`) on `RM5,000` net pay for an illustrative `RM550,000` KL condo (`~RM2,130/mo`), closing on a direct `Comment "BUDGET"` lead funnel.
2. **The RM1,100 Car Upgrade That Cost a Condo (Not built):** Object-to-object morph where a car key becomes an `RM1,100/mo` block that tips a balance scale until swapped for an `RM550/mo` car commitment.
3. **Reverse-Engineering a RM550K Condo Approval (Not built):** Result-first zoom-out opening on an `APPROVED` stamp and peeling back to show why lean monthly commitments fit the same income.

## Fixes Applied During Review
- **P0** · `t=0s–28.75s` · `stage.html` `.stamp` vs `.who` → moved `✗ REJECTED` and `✓ APPROVED` stamps out of the crowded top row into dedicated bottom column slots (`top: 366px`, below the DSR meter bar) → eliminates all 5 `text_occluded` / `content_overlap` errors against `Buyer A / Big car + card` and `Buyer B / Lean debt`.
- **P0** · `t=26.62s–28.52s` · `stage.html` `#n-wrap` → replaced colliding `Caveat` `span` lines (`line-height: 1.05`) with `<br/>` lines at `1.28` line-height and shifted `.note-wrap` up to `left: 522px; top: 432px; height: 132px` → eliminates line self-overlap and keeps `Buyer B`'s icon and label uncovered.
- **P0** · `t=17.25s` · `stage.html` inactive column dim (`opacity: 0.32`) → raised dimmed opacity to `0.68` so `#IVORY@` text on `#FOREST@` condo pills keeps WCAG AA contrast (`166/166` passed vs `174/176` previously).
- **P1** · `t=14.51s` · `stage.html` Beat 3 meter sync → updated `pa-n` and `#mfill-a`/`#mfill-b` incrementally when each car/card pill lands (`43% → 65% → 72%` and `43% → 54%`) instead of waiting until `"72%"` is spoken (`15.48s`), preventing a `2.4s` visual mismatch (`RM3,580/mo` paired with `43%`).
- **P1** · `t=28.62s` · `close.html` CTA wipe + seam → removed `immediateRender: false` on `.cta-box` wipe (`clip-path` initialized hidden in CSS) to fix the `0.46s` `line_unread` pre-flash, dropped `.sheet-wrap` + sticky note vertically (`y: 1500`) right before `CLOSE` (`29.02s`), and rendered `.a` (`Same RM5,000 pay.`) immediately on the cut so `seam-01` has zero blank green frames.
- **P1** · all scenes · vertical platform safe zone → shifted `.hg` / `.label` down to `top: 292px`, narrowed `.sheet-wrap` to `left: 120px; width: 740px` (`x: 120..860`), lifted captions to `top: 1098px` (`<= 1202px`), and left-aligned `.foot` (`ILLUSTRATION · GUIDE ONLY`) → reduced `outside_safe_zone` warnings from `34` to `0`.

## Creative Calls & Visual Choices
- **Frame 0 instant comparison:** Instead of opening on a blank canvas or slow logo reveal, `t = 0.00s` already shows the condo stake, `RM5,000` salary pill, `72% ✗ REJECTED` vs `54% ✓ APPROVED`, and peach-highlighted headline + caption so mobile feeds get the story immediately.
- **Local voice + reused instrumental bed:** Used local Kokoro `af_heart` narration (at `1.06x` speed) paired with the existing warm instrumental bed (`assets/bgm/track.mp3`, `0.13` nominal bed with `0.25s` fade-in and `2.0s` fade-out) after HeyGen TTS/BGM returned a paid-plan gate (`Free` tier) and the user approved this path.
- **Strict illustrative compliance:** Labeled `RM550K` / `RM2,130` / `72%` / `54%` explicitly as `ILLUSTRATION · GUIDE ONLY` on screen, kept bank names and hardcoded statutory DSR caps out, and excluded currency figures from the TikTok caption in `post.yaml`.

## Measured vs Visual Inspection
- **Measured (`npx hyperframes check --json` report `9df8930d-c77c-436f-b38f-053687bf9125.json`):** `ok: true`, `0` runtime errors, `0` layout errors/warnings across TikTok, IG Reels, and YT Shorts safe areas, `166/166` contrast checks passing, `0` craft errors/warnings (`280` samples at `0.125s`), and `0` audio errors.
- **Looked at (`review-beats.jpg`, `review-seam-01.jpg`, `review-phone.jpg`, `contact-sheet.jpg`):** Verified legible hierarchy at `1080×1920` and `360px` phone width, clean cut at `29.02s`, sticky-note clearance above `Buyer B`, and exact sync between `RM3,580/mo` and `72% DSR` at `14.51s`.
- **Sound check:** The soundtrack (`assets/bgm/track.mp3`, `vo01`–`vo06` WAVs, and SFX clips) was measured with FFmpeg loudnorm + `npx hyperframes audio` telemetry — it was **measured, not heard** directly.

## Weakest Shot & Future Refinement
- **Weakest shot:** `close.html` (`29.02s–35.0s`) — clean typography and orange CTA bar, but visually flatter than the annotated ledger in `stage.html`; adding a subtle illustrated KL apartment key card / checklist stamp animation and a custom HeyGen neural voice (if a paid tier is enabled later) would sharpen the closing 5 seconds further.

## Kept Warnings
- `timeline_track_too_dense` (`lint` warnings on `compositions/captions.html` with 21 caption groups and `compositions/heads.html` with 5 timed headers): kept intentionally because captions and beat headers must share one continuous root-synced track aligned to word timestamps rather than splitting into separate sub-files.
