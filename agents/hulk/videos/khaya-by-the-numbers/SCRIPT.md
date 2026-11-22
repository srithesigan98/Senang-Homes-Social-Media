# Narration (locked for TTS: Kokoro af_heart) — "Khaya Residences by the numbers"

Property video built only from campaigns/khaya.yaml (developer brief, Sep 2026): no prices, sizes, rebates or
instalments (those live in the listings sheet, which this build session can't reach, and the owner's rule keeps
real prices off TikTok). No illustration numbers needed: every figure is a building fact from the brief.
Web cross-check (EdgeProp, PropertyGuru listings, Nov 2026): 61 storeys, 3.88-acre site, Abdullah Hukum and
Kerinchi LRT nearby — consistent with the brief. Everything else is stated exactly as the brief words it.

| id | beat | line | source |
|---|---|---|---|
| vo01 | hook | Khaya Residences in Bangsar, by the numbers. First, the tower: 61 floors. | khaya.yaml: "61 floors"; location: Bangsar; EdgeProp/PropertyGuru: 61-storey tower |
| vo02 | land + homes | It sits on 3.88 acres, and the homes run from level 10 to level 59. | khaya.yaml: "3.88 acres, 61 floors; levels 10 to 59 are residential floors" |
| vo03 | lifts | Getting around inside: 10 lifts in total serve the tower. | khaya.yaml: "10 lifts in total" |
| vo04 | view | 90% of units have an unblocked view of KL city and the TNB tower. | khaya.yaml: "90% of units have an unblocked view of KL city and the TNB tower" |
| vo05 | ground level | At ground level: 9 shoplots, plus 18,000 square feet for Anytime Fitness and a grocery store. | khaya.yaml: "9 ground-level shoplot units"; "18,000 sqft for Anytime Fitness and a grocery store" |
| vo06 | transit | Its nearest LRT stations are Abdullah Hukum and Kerinchi, both on the Kelana Jaya Line. | khaya.yaml: "Nearest LRT stations Abdullah Hukum and Kerinchi, Kelana Jaya Line" |
| vo07 | title + short stays | It's a commercial title, and Airbnb is allowed. Type C and Type D suit short stays. | khaya.yaml: "Commercial title (HTA)"; "Airbnb allowed"; "Type C and Type D units are the Airbnb-suited layouts" |
| vo08 | neighbourhood | It's near Pantai Hospital, landscaped by Land Art, the same landscape architect as TRX. | khaya.yaml: "near Pantai Hospital"; "Same landscape architect as TRX (Land Art)" |
| vo09 | buyer tip | Views depend on the floor and the facing, so ask for both when you view. | khaya.yaml slide takeaway: "Floor and facing decide the view — ask for both" |
| vo10 | close | Comment "KHAYA", and we'll send you the full details and available units. | khaya.yaml trigger_word: KHAYA |

Not used: unit count (~795/800 in listings, not in the brief), completion year (2029 in listings, not in the brief),
developer names, any price or psf figure.

TTS respellings (captions keep the real spelling): Hukum -> "Hoo-koom", Jaya -> "Jah-yah", Pantai -> "Pun-tie",
Airbnb -> "Air B N B", KL / TNB / LRT / TRX spelled as letters, 3.88 -> "three point eight eight", shoplots -> "shop lots".

Voice check: Parakeet's model host (huggingface.co) was blocked in the build session, so word timings come from
tools/align.py (energy pauses + espeak phoneme weights over the exact script text); 9 of 10 lines split into
exactly as many speech runs as phrases. Phonemes checked for every local name (Khaya /kˈɑːjə/, Bangsar,
Abdullah, Kerinchi, Kelana, respelled words above).

Music: none (HeyGen catalog needs `npx hyperframes auth login`; not signed in). Voice + reference SFX only.
