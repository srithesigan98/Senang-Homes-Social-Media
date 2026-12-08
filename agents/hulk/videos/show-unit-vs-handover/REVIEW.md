# Review — Show Unit vs. Handover: 3D Reality Check (Senang Homes Reel)

## Storylines Considered
1. **The Strip-Down Architectural Cutaway (Built):** One deterministic Three.js WebGL 3D condo cutaway floating over `#0B1A16` / `#142E2B` emerald-night studio space (`grain-overlay` texture), starting lit as a furnished warm show unit, diving inward as mirrors, cove lights, walnut slats, wardrobe, oak planks, and sofa peel away to expose raw bare concrete + dangling construction bulb, popping 3 coral/mint/peach 3D defect pins, highlighting a wall drill-warning frame, and closing on a `Comment "KEYS"` CTA.
2. **Infinite 3D Blueprint Tunnel (Not built):** Forward dolly through a wireframe architectural corridor passing floating `Tiles`, `Water Seal`, and `DB Box` inspection gates.
3. **Orbiting Key & Checklist Diorama Plinths (Not built):** Three frosted glass architectural plinths spiraling down around a spinning oversized brass condo key.

## Fixes Applied During Review
- **P0** · `t=0s–20.5s` · `stage3d.html` camera projection vs `heads.html`/`captions.html` → added `camera.setViewOffset(1080, 1920, 0, 175, 1080, 1920)`, `world.scale.setScalar(0.76)`, and top/bottom `.scrim-top`/`.scrim-bot` gradient scrims → cleared concrete roof behind headers and bright ceramic tiles under white captions (`74/74` WCAG contrast passed vs `54/74` previously).
- **P0** · `t=10.3s–21.5s` · `stage3d.html` bare ceiling + `hud` DOM occlusion → replaced full `4.4 × 3.8` concrete roof with an L-shaped cutaway cornice (`bareCeilingBack`, `bareCeilingLeft`) so Beat 2–4 interiors stay visible, and wrapped `.hud` defect chips vs `#hud-dlp` in disjoint `.clip` time windows → eliminates all `6` `text_occluded` info warnings and fixes blocked ceiling view.
- **P1** · all scenes · WebGL runtime & safe margins → switched `THREE.PCFSoftShadowMap` to `THREE.PCFShadowMap` (`0` runtime console warnings), narrowed `.hud`, `#hud-dlp`, and `.g` captions to `left: 118px; width: 650px`, and tightened skyline silhouettes (`0` TikTok/Reels/Shorts safe-zone warnings).
- **P1** · `t=14.8s–16.0s` · `stage3d.html` Pin 2 (`Water seals`) & Beat 4 wall hazard → elevated `Pin 2` (`(1.72, 0.28, 0.58)`), tuned Beat 3 camera, lowered `.scrim-bot` height (`865px`), and replaced thin wireframe box with a solid coral glowing X-ribbed `hazardBox` (`15.8s` snapshot confirms all 3 pins cleanly visible).

## Creative Calls & Visual Choices
- **Distinct 3D WebGL visual language:** Chose real-time deterministic Three.js PBR geometry + procedural CanvasTextures + `grain-overlay` instead of repeating the flat `#F3F0E7` 2D ledger look, after `gemini-3.1-flash-image` returned HTTP 503 capacity outages across all probes and the user picked Route 2 + 3.
- **Local audio + compliance:** Paired Kokoro (`af_heart` at `1.05x`) voiceover + reused instrumental bed (`track.mp3` at `0.13`) + synced SFX (`pop`, `click-soft`, `whoosh-short`, `whoosh-cinematic`, `impact-bass-1/2`); kept `0` real unit prices, `0` bank rates, and explicit `"Guide only · Check your SPA defect terms"` copy.

## Measured vs Visual Inspection
- **Measured (`npx hyperframes check --json` report `66ff0e82-6659-4052-ae5d-09bd6fc5a892.json`):** `ok: true`, `0` runtime errors/warnings, `0` layout errors/warnings across TikTok, IG Reels, and YT Shorts, `74/74` contrast checks passing, `0` craft warnings (`218` samples), and `0` audio errors.
- **Looked at (`review-beats.jpg`, `review-seam-01.jpg`, `review-phone.jpg`, `contact-sheet.jpg`, `frame-00-at-15.8s.png`):** Verified Frame 0 warm show unit, bare-shell strip at `6.8s`, all 3 3D defect pins at `15.8s`, coral wall X-frame at `19.6s`, clean cut at `21.51s`, and `360px` mobile legibility.
- **Sound check:** The soundtrack (`vo01`–`vo05`, `track.mp3`, SFX) was normalized via FFmpeg and verified numerically via `npx hyperframes audio` — it was **measured, not heard**.

## Weakest Shot & Future Refinement
- **Weakest shot:** `close.html` (`21.51s–27.2s`) — crisp typography, emerald gradient ground, and CTA contrast, yet visually plain 2D compared to the preceding 3D cutaway; adding a subtle rotating 3D brass apartment key beside the closing headline would tie the final card back into the 3D world.

## Kept Warnings
- `timeline_track_too_dense` on `compositions/captions.html` (`17` caption groups) and `compositions/heads.html` (`4` beat headers), plus `composition_file_too_large` (`641` lines) on `compositions/stage3d.html`: kept intentionally so synchronized captions/headers share single continuous tracks and the Three.js cutaway meshes, shaders, and timeline remain cohesive in one WebGL stage.
