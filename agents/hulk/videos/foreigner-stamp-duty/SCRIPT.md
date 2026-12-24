# This signature costs RM96,000

43.4 s · 9:16 · 30 fps · flat-vector science-explainer look (the owner asked for "Kurzgesagt style"; world, birds and copy are our own) ·
voice: Kokoro bm_george (local, free) · English voice and captions, Mandarin subtitles

**Hook (0:00):** a goose signs a RM1.2M property transfer; the signature costs RM96,000.
**Open (owner's line):** the Malaysian next door paid RM32,000 for the same RM1.2 million condo.
**Close (owner's line):** foreign buyers have paid a flat 8% stamp duty since January 2026. Permanent residents are excluded.

One continuous zoom: signature -> two identical flats -> title deed -> staircase -> calendar -> back to the pen.

| Time | Voice | Picture |
|---|---|---|
| 0:00 | This signature costs RM96,000. | Goose signs with a giant pen; coins jump out of the ink |
| 0:03 | The Malaysian next door paid RM32,000 for the same RM1.2 million condo. | Pull out of the paper into two identical flats; push to the hornbill's short receipt |
| 0:09 | Same floor. Same view. Three times the bill. | Floor lights up, windows light up, the goose's receipt unrolls to 3x the length |
| 0:12 | It's stamp duty: the tax on putting a home in your name. | The tower becomes the picture on a title deed; the stamp slams; owner: YOU |
| 0:16 | Malaysians climb steps. 1% on the first RM100K. 2%, up to RM500K. 3%, up to RM1M. 4%, on the rest. | Hornbill hops up; the running bill counts 1,000 / 9,000 / 24,000 / 32,000 |
| 0:24 | That adds up to RM32,000. | Whole staircase with its price axis |
| 0:26 | And a foreign buyer? No steps. 8%, on all of it. | Goose bounces off step 1, then an 8% wall throws it into the air |
| 0:30 | Foreign buyers have paid a flat 8% stamp duty since January 2026. | Calendar: the 2025 page (4%) tears off, JAN 2026 (8%) gets circled |
| 0:35 | Permanent residents are excluded. | A kingfisher with a PR card lands on the steps, not the wall |
| 0:38 | So before you sign, know what your signature costs. | Back to the pen over an empty line; Comment "DUTY" |

The staircase is drawn to scale: width = price, height = rate, so the yellow area is RM32,000 and the wall is RM96,000. The receipts are 1 : 3.

## Where each claim comes from (checked by web search 2026-12-23; the Act itself and the LHDN site were not opened)

| Claim | Working / source |
|---|---|
| Malaysian buyer, RM1.2M: RM32,000 | 1% x 100K = 1,000; 2% x 400K = 8,000; 3% x 500K = 15,000; 4% x 200K = 8,000 (Stamp Act 1949, First Schedule item 32(a)) |
| Foreign buyer, RM1.2M: RM96,000 | 8% x 1,200,000 |
| Flat 8% since January 2026, residential, non-citizens and foreign companies | Finance Act 2025 (Act 874), item 32(ab): [PwC tax booklet](https://www.pwc.com/my/en/publications/mtb/stamp-duty.html), [Skrine](http://www.skrine.com/insights/alerts/november-2025/proposed-amendments-to-the-stamp-act), [propcashflow](https://propcashflow.my/blog/foreigner-stamp-duty-8-percent-malaysia/) |
| It was a flat 4% in 2025 | same sources ("up from 4%") |
| Permanent residents excluded; they pay the 1-4% steps | same sources |
| On the price or market value, whichever is higher | same sources |
| Still 8% for 2027 | nothing found in Budget 2027 / Finance Bill 2026 that changes the rate; the bill widens "foreign company" to 50%+ foreign-owned local companies |

Transfer duty only. Loan stamp duty (0.5%) and legal fees are extra. RM1.2M is an example, not a listing.

## Rebuild
```bash
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
for p in 2368:write 2003:coins 2380:paper; do curl -L https://assets.mixkit.co/active_storage/sfx/${p%%:*}/${p%%:*}-preview.mp3 | ffmpeg -i - -af "silenceremove=start_periods=1:start_threshold=-45dB" -t 3 -c:a libvorbis -q:a 5 assets/sfx/${p##*:}.ogg; done
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python tools/build.py [NotoSansSC.ttf]                                          # cues, captions, index.html
npm run render -- -q delivery --keyframe-interval 2 --max-bitrate 10M
```
The other sound effects are CC0 (Kenney, Freesound).
