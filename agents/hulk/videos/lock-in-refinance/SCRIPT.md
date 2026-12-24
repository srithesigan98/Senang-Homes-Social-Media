# This phone call costs RM15,000.

51.7 s · 9:16 · 30 fps · flat-vector science-explainer look (the owner asked for "Kurzgesagt style"; drawing kit from `late-keys`, new banker owl) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** owners about to refinance or sell.
**Hook (0:00):** a hornbill phones the bank; its savings drain down the phone line into the bank.
**Turn (0:30):** when does the lock-in end? Three banks, three starting days.
**Close:** ask your bank for the date. That call costs nothing. Comment "LOCK".

One continuous zoom: house and bank -> space, where the lock-in is a force field round your bank -> a pit as deep as the fee -> three clocks -> space -> back to the phone.

| Time | Voice | Picture |
|---|---|---|
| 0:00 | This phone call costs RM15,000. | Coins run from the savings tank through the phone line to the owl's pile |
| 0:03 | You found a cheaper home loan. But your bank charges a fee for leaving early. 3% of RM500,000. | A house with a rocket heads for the cheaper bank and hits the field; 15 coins fly back |
| 0:11 | It's called the lock-in. Most home loans here have one, for the first 3 to 5 years. | Padlock; other planets get fields too; the ring fills year by year |
| 0:16 | Refinance, or sell, before it ends? The bank can charge you. Usually 2 to 3%. | REFINANCE and SELL houses both bounce off |
| 0:22 | Say the new loan is half a percent cheaper. That's about RM150 a month. You'd need 100 months just to win back the fee. | The hornbill climbs out of the pit on RM150 coins and comes out with a beard |
| 0:30 | So when does the lock-in end? Not every bank counts from the same day. Some start at the offer letter. Some, at the first payout. Some, at the last. | Three owls, three padlocks; three equal bars that end on three dates |
| 0:40 | And some loans have no lock-in at all. | The field bursts and the houses fly over |
| 0:43 | So call your bank, and ask one thing. What date does my lock-in end? | The question goes down the line, the date comes back |
| 0:48 | That phone call costs nothing. | RM0; Comment "LOCK" |

To scale: the pit is 100 coins deep and one coin is one month (RM150); the three bars are the same three years on one time axis.

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Working / source |
|---|---|
| RM15,000 | 3% x 500,000. An example: fees differ by bank |
| Most home loans have a lock-in, 3 to 5 years | [iMoney](https://www.imoney.my/articles/lock-in-period-for-home-loan), [IQI](https://iqiglobal.com/blog/posts/lock-in-period-in-property-explained) |
| Usually 2% to 3% | same, and [PropertyGuru](https://www.propertyguru.com.my/property-guides/paying-off-your-home-loan-early-yay-or-nay-32676). Some charge it on the original loan, some on the balance left |
| Selling can trigger it too | [iProperty](https://www.iproperty.com.my/guides/refinancing-house-loan-in-malaysia) |
| Half a percent cheaper saves about RM150 a month | RM500,000 over 35 years: 4.3% = RM2,304.74, 3.8% = RM2,154.29, difference RM150.45 |
| 100 months to win back the fee | 15,000 / 150 = 100 months (8 years 4 months), before legal fees and stamp duty |
| Starts at the offer letter | [RHB product sheet](https://www.rhbgroup.com/-/media/Assets/Corporate-Website/Document/Disclosure-Sheet/HPFH1-Step_Up_PDS.pdf): five years from the date of the letter of offer, 2% |
| Starts at the first payout | [UOB product sheet](https://www.uob.com.my/assets/web-resources/personal/pdf/useful/product-disclosure-sheet-home-loan-hl-eng.pdf), [CIMB HomeFlexi Smart](https://www.cimb.com.my/content/dam/cimb/personal/documents/product-disclosure-sheets/conventional/HomeFlexi%20Smart%20-PDS_C_Eng-%20v2.pdf) |
| Starts at the last payout | [CIMB affordable home loan](https://www.cimb.com.my/content/dam/cimb/personal/documents/product-disclosure-sheets/conventional/HomeLoan%20-%20BNMs%20Fund%20for%20Affordable%20Homes%20-PDS_C_Eng-%20v2.pdf): five years from the last disbursement, 2% |
| Some loans have no lock-in | [Hong Leong Bank product sheet](https://www.hlb.com.my/content/dam/hlb/my/docs/pdf/Personal/Loan/pds/individual-mortgage-product-disclosure-sheet-en.pdf) |

Left out on purpose: bank names (terms change), part payments, Islamic financing wording, and the cost of refinancing itself.

## Rebuild
```bash
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
for p in 2003:coins 2380:paper; do curl -L https://assets.mixkit.co/active_storage/sfx/${p%%:*}/${p%%:*}-preview.mp3 | ffmpeg -i - -af "silenceremove=start_periods=1:start_threshold=-45dB" -t 3 -c:a libvorbis -q:a 5 assets/sfx/${p##*:}.ogg; done
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py && python tools/ringback.py   # voice, word timings, phone tone
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`assets/lib/world.js` is the whole film, written by hand; it reads its timing from `cues.js`. The other sound effects are CC0 (Kenney, Freesound).
