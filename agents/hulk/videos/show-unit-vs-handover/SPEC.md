# SPEC — Show Unit vs. Handover (3D WebGL Vertical Reel)

- **Format:** `1080×1920`, `30fps`, SDR, ~27–30s (`FILM` derived from Kokoro alignment).
- **Visual System (3D Studio Diorama — distinct from flat 2D ledger):**
  - Backdrop (`backdrop`): `#0B1A16` deep emerald studio night (`renderer.setClearColor`), subtle soft radial spotlight glow via CSS scrim behind canvas (`#142E2B` center fading to `#0B1A16`), finished with HyperFrames registry `grain-overlay` (`opacity: 0.08`).
  - Show-Unit Warm Material Palette: matte warm limestone concrete (`#D8D0C2`), walnut wood slats (`#6B442A`), oatmeal linen sofa (`#EDE7DA`), amber cove strip emissive (`#FFAA55`), warm brass trim (`#D9A441`), slate-tinted balcony glass (`#6BA89E` transparent).
  - Bare-Handover Strip Palette: cool concrete slab (`#666D69`), exposed screed floor (`#4C524F`), exposed ceiling bulb cord (`#1B1E1D`), muted tungsten spot (`#FFE1A8`).
  - Brand Overlays: `#F3F0E7` ivory (`Outfit` SemiBold), `#FFAA78` peach (`Gelasio` Medium Italic), `#F87947` coral-orange accent pins & CTA button, `#8FD9B6` mint accents, `#142E2B` high-contrast foreground text on coral CTA.
- **Lighting Rig (`references/types/3d.md`):**
  - Warm directional key light (`#FFE2C4`, intensity `2.2`, shadows enabled / soft bias) at `(5.5, 7.5, 5.0)`.
  - Cool architectural rim light (`#5CD6B8`, intensity `1.35`) at `(-6.0, 4.0, -4.5)`.
  - Warm interior cove point light (`#FFA85C`) fading `1.8 → 0.0` during Beat 2 strip-down + subtle ambient hemisphere fill (`#9EE6D2` sky / `#142E2B` ground).
  - Soft grounded contact shadow plane beneath the cutaway plinth (`opacity: 0.45`).
- **Deterministic Seeking:**
  - Three.js ES module bundled locally (`assets/lib/three.module.js`, `assets/lib/three.core.js`).
  - Redrawn synchronously on GSAP property setter (`driver.t`) + initial `draw(0)` at Frame 0. Zero `requestAnimationFrame`, zero unseeded `Math.random()`.
- **Safe Area & Layout Discipline:**
  - All 2D headers, 3D defect readout badges, CTA card, and synced captions sit inside `[120..860]` horizontally and `[292..1210]` vertically so TikTok, Instagram Reels, and YouTube Shorts UI chrome stay 100% unobstructed.
  - Banned defaults: zero glowing neon cyan wireframe soup, zero orbiting dizzy spins (smooth purposeful dive + corner inspection), zero text inside 3D textures that distorts (`HUD labels stay flat crisp HTML overlays`), zero hard cuts to black on Frame 0.
