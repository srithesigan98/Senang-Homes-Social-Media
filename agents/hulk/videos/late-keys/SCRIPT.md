# Your keys are late. That's RM164 a day.

41.2 s · 9:16 · 30 fps · paper collage, Vox style (same kit as `khaya-missing-piece`) · logo top right throughout ·
voice: Kokoro af_heart (local, free) · English voice and captions

**For:** people who bought, or are about to buy, off the plan.
**Hook (0:00):** a buyer jumps for a key that a crane keeps just out of reach.
**Turn (0:23):** 36 months from *when*?
**Close:** the clock starts on the day of the booking fee, so keep that receipt. Comment "KEYS".

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Your keys are late. That's RM164 a day. | Key on a crane, buyer jumping, tower unfinished |
| 0:03 | And you don't pay it. The developer pays you. | YOU PAY IT is crossed out; RM164 slips fly out of the developer's office |
| 0:06 | Take a RM600,000 condo, bought off the plan. The standard contract gives the developer 36 months to hand over the keys. | Plan, contract, then the tower rises while a 36-month tape fills |
| 0:15 | After that, they owe you 10% of the price, per year, counted day by day. | Ten slabs of price, one lifts off; it becomes a 365-day calendar |
| 0:20 | Six months late? That's almost RM30,000. | January to June fill red (181 days) |
| 0:23 | But 36 months from when? The day you signed? | The contract on the tape |
| 0:26 | No, said the Federal Court. The clock starts the day you paid the booking fee. | A gavel knocks the contract away; the court, then the booking receipt |
| 0:31 | Booked three months before you signed? That's 90 more days. Around RM14,800 more. | The 36-month tape slides back three months and uncovers three more late months |
| 0:37 | So that little booking receipt? Keep it. | The key comes down into the buyer's hand; Comment "KEYS" |

The tape is to scale: one cell = one month, 3 months between booking and signing, keys 6 months late. The calendar has 365 cells.

## Where each claim comes from (web search, 2026-12-23; read in search summaries, the regulation and the judgment were not opened)

| Claim | Working / source |
|---|---|
| Standard condo contract: 36 months to hand over the keys | Schedule H, clause 25(1), Housing Development (Control and Licensing) Regulations 1989: [HBA copy](https://www.hba.org.my/laws/housing_reg/2002/schedule_h.htm), [REHDA Melaka copy](https://rehdamelaka.org/wp-content/uploads/2017/09/Schedule-H.pdf) |
| 10% a year of the purchase price, counted day by day | Schedule H, clause 25(2): same copies, [Y Kong Wong & Partners](https://www.ykwong.com.my/legal-insight-protecting-homebuyers-understanding-late-delivery-and-liquidated-agreed-damages-lad/), [PropertyGuru](https://www.propertyguru.com.my/property-guides/what-is-lad-in-a-construction-contract-30956) |
| RM164 a day | 600,000 x 10% / 365 = 164.38 |
| Six months late: almost RM30,000 | January to June, 181 days x 164.38 = 29,753 |
| The clock starts on the day of the booking fee, not the agreement | Federal Court, *PJD Regency*, 19 January 2021: [Mah Weng Kwai](https://mahwengkwai.com/lad-to-be-calculated-based-on-the-date-of-payment-of-booking-fees/), [Azmi & Associates](https://www.azmilaw.com/insights/vacant-possession-of-houses-the-darker-the-night-the-closer-the-dawn-for-homebuyers/), [AskLegal](https://asklegal.my/p/late-delivery-payment-lad-liquidated-ascertained-damage-booking-fee) |
| Booked 90 days earlier: around RM14,800 more | 90 x 164.38 = 14,795 |

Left out on purpose: landed homes (Schedule G, 24 months), Sabah and Sarawak (their own rules), commercial-title units outside the housing law, and how or when to claim.
RM600,000 is an example, not a listing.

## Rebuild
```bash
mkdir -p assets/bgm && cp ../khaya-missing-piece/assets/bgm/track.mp3 assets/bgm/
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin af_heart 1.1 && python tools/align.py   # voice, word timings
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`compositions/heads.html` (headline strips) and `assets/lib/stage.js` (the paper world) are written by hand and read their timing from `cues.js`.
