# Your keys are late. That's RM164 a day.

43.8 s · 9:16 · 30 fps · flat-vector science-explainer look (the owner asked for "Kurzgesagt style"; same drawing kit and birds as `foreigner-stamp-duty`) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions. The first, paper-collage version (sources in git history, e1ca4cf) goes out as an Instagram trial reel: `../late-keys-paper`.

**For:** people who bought, or are about to buy, off the plan.
**Hook (0:00):** a hornbill jumps for a key that a crane keeps just out of reach, while the developer (a goose in a site helmet) sleeps.
**Turn (0:24):** 36 months from *when*?
**Close:** the clock starts on the day of the booking fee, so keep that receipt. Comment "KEYS".

One continuous zoom: building site -> a little planet ringed by the 36 months -> a cell of that ring -> the court inside another cell -> back to the site.

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Your keys are late. That's RM164 a day. | Key on a crane, hornbill jumping, developer asleep in front of the unfinished tower |
| 0:04 | And you don't pay it. The developer pays you. | The goose wakes up and RM164 notes fly over to the hornbill |
| 0:07 | Take a RM600,000 condo, bought off the plan. The standard contract gives the developer 36 months to hand over the keys. | The site shrinks into a planet; a moon carries 36 months round its ring while the tower rises |
| 0:16 | After that, they owe you 10% of the price, per year, counted day by day. | Ten bars of price, one lifts off; it becomes a 365-day calendar |
| 0:21 | Six months late? That's almost RM30,000. | January to June fill with coins (181 days) |
| 0:24 | But 36 months from when? The day you signed? | The ring again: SIGNED, KEYS DUE, KEYS |
| 0:28 | No, said the Federal Court. The clock starts the day you paid the booking fee. | A kingfisher in a wig bangs the gavel; the booking receipt rises |
| 0:33 | Booked three months before you signed? That's 90 more days. Around RM14,800 more. | The 36 months slide back to BOOKED and uncover three more late months |
| 0:39 | So that little booking receipt? Keep it. | Finished tower; the key rides in and lands on the hornbill; Comment "KEYS" |

The ring is to scale: one cell = one month, 3 months between booking and signing, keys 6 months late. The calendar has 365 dots.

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
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
for p in 2003:coins 2380:paper; do curl -L https://assets.mixkit.co/active_storage/sfx/${p%%:*}/${p%%:*}-preview.mp3 | ffmpeg -i - -af "silenceremove=start_periods=1:start_threshold=-45dB" -t 3 -c:a libvorbis -q:a 5 assets/sfx/${p##*:}.ogg; done
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`assets/lib/world.js` is the whole film, written by hand; it reads its timing from `cues.js`. The other sound effects are CC0 (Kenney, Freesound).
