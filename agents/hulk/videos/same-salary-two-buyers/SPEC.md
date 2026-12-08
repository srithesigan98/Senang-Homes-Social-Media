GOAL:    Make a RM5,000-salary KL buyer immediately understand how car/card commitments break home-loan DSR, and comment "BUDGET" for tailored under-RM600K KL options.
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps
TIME:    31.0 s x 30 fps = 930 frames (tightened to exact voice + 1.8 s hold after final line)
LOOK:    ground #142E2B (solid flat forest, 0% gradient, 0 particles);
         stage sheet #F3F0E7 (ivory assessment sheet, 840x700 px at x=120..960, y=460..1160, shadow 0 24px 48px rgba(0,0,0,0.35));
         ink #142E2B; muted #5B6B66; beige divider #E5DED0;
         Buyer A accent #F87947 (orange fill, #B5531C text on ivory, #9A3418 REJECTED stamp);
         Buyer B accent #8FD9B6 (mint fill, #186A4B text on ivory);
         headline highlight #FFAA78 (peach); sticky note #FFAA78;
         display Outfit SemiBold 82px (-1% tracking) + Gelasio Medium Italic 70px;
         section label Outfit Medium 28px (+16% tracking, uppercase);
         body/chips Outfit SemiBold 28-36px (strict 28px floor); handwriting Caveat 600 40px.
OBJECTS: 1) Drawn KL condo skyline card (vector condo silhouette + RM550K ILLUSTRATION badge, no generic European cottage);
         2) Two stroke-only buyer figures (Buyer A left in #F87947, Buyer B right in #186A4B / #8FD9B6);
         3) Monthly commitment blocks (Car loan, Card, Condo loan) that stack vertically inside each buyer column;
         4) Live DSR % readout + status stamps ("REJECTED" in #9A3418, "APPROVED" in #186A4B);
         5) Senang Homes official SVG logo (horizontal-reverse.svg) carried in once on the end card.
MOTION:  headline words blur(10px)->0 + opacity 0->1 (180ms power2.out, 60ms stagger);
         blocks drop y:-40->0 with back.out(1.3);
         stamps scale 1.7->1 rotate -20->-10 on power4.out (180ms);
         gauge width scaleX on power3.out (450ms);
         close sheet exits y+2000 rotate 8 on power3.in (420ms).
         Note: Frame 0 holds the complete hook scene immediately (never black, never blank).
SHOTS:   S1 Hook (0.0-4.3s): Frame 0 shows headline "Same RM5,000 salary." / "Two KL buyers", both buyers + condo + ?/X/✓ preview.
         S2 Stake (4.3-8.8s): Illustrative RM550K condo chip pops (~RM2,130/mo, 90% @ 3.8%, 35y), Buyer A & B columns highlight.
         S3 Buyer A Trap (8.8-16.0s): Buyer B dims to 32%; Buyer A stacks Car RM1,100 + Card RM350 + Home RM2,130 = RM3,580 -> 72% DSR -> REJECTED stamp.
         S4 Buyer B Clean (16.0-22.5s): Buyer A dims to 32%; Buyer B stacks Car RM550 + No Card + Home RM2,130 = RM2,680 -> 54% DSR -> APPROVED stamp.
         S5 The Rule (22.5-26.8s): Side-by-side antithesis strip ("Existing debt decides it" — 72% X vs 54% ✓) + Caveat note.
         S6 Close (26.8-31.0s): Assessment sheet drops away; two-line antithesis + "Comment BUDGET" orange CTA bar + Senang Homes logo hold >=2s.
BANNED:  black/navy void, glowing orbs, particles, gradients, generic European house image, "60-SEC EXPLAINER" tag,
         three cards in a row, breathing/floating loops on titles, docked corner logo, text < 28px, unclickable WA links.
QA:      Snapshot Frame 0, every scene midpoint, cut boundaries (-0.2/+0.2s), and 360px mobile sheet; check audio LUFS (-16 to -14).
