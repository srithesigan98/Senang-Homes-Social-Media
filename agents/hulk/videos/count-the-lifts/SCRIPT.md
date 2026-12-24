# Count the lifts before you buy

50.6 s · 9:16 · 30 fps · flat-vector science-explainer look (picked by the owner as "Kurzgesagt look"; drawing kit from `lock-in-refinance`, new goose and lift scenes) ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** condo buyers.
**Hook (0:00):** 600 homes, 2 lifts, at 8am. All 600 windows are drawn, with someone at each one.
**Turn (0:17):** one sum before you buy: homes divided by lifts.
**Close:** ask two questions at the viewing, and go at 8am. "What's yours? Tell us in the comments".

| Time | Voice | Picture |
|---|---|---|
| 0:00 | It's 8am. 600 homes. Two lifts. | The tower lights up, two small lifts run up and down |
| 0:03 | You press the button. And you wait. In some KL condos, people say it takes over 10 minutes. | Dive to level 10: the queue grows, a plant grows, a bird falls asleep; the same on level 9 |
| 0:10 | Here's why. In the morning, a lift fills up from the top. By the time it reaches you, it's full. So it goes straight past. | Down the shaft with one lift, 0 of 8 to FULL, past level 10 |
| 0:17 | So before you buy, do one sum. Homes, divided by lifts. | The sum on two cards |
| 0:21 | 20 to 30 homes for each lift? That's luxury. 40 to 60? Normal. 300? Bring breakfast. | Piles of small houses; the 300 pile goes past the moon |
| 0:29 | Now take one lift away, because lifts break. In one PJ building, three out of six stopped working. People waited 30 minutes. | One of two lifts stops, then three of six; the motors below stop too |
| 0:37 | And Malaysia has no fixed rule for this. So nobody does the sum for you. | An empty rule book |
| 0:42 | At the viewing, ask two questions. How many homes? How many lifts? And go at 8am. | Two question cards, an alarm clock |
| 0:49 | (music) | HOMES ÷ LIFTS, WHAT'S YOURS? |

To scale: 30 floors x 20 homes = 600 windows; the piles are 25, 50 and 300 houses, one house for one home. `world.js` stops with an error if these do not add up.

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| Over 10 minutes in some KL developments | [StarProperty](https://www.starproperty.my/news/elevator-users-at-their-limits/133649) |
| 20 to 30 homes a lift high-end, 40 to 60 mid-range | same. A rule of thumb |
| No fixed rule for lifts per home in Malaysia | same |
| 3 of 6 lifts stopped, 30-minute waits, over 1,000 units (Taman Medan, Petaling Jaya, Dec 2024) | [Malay Mail](https://www.malaymail.com/news/malaysia/2024/12/16/three-out-of-six-lifts-down-taman-medan-residents-in-petaling-jaya-endure-30-minute-wait-amid-vandalism-woes/160003) |
| In the morning, lifts fill at the top and pass the lower floors | US patents [7434665](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7434665) and [5480006](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/5480006) describe it |
| 600 homes and 2 lifts, 8 people a lift | an example, not a real building |

Left out on purpose: the building's name (vandalism case, people live there), and lift speed, size and service lifts, which also matter.

## Rebuild
```bash
curl -L -o assets/bgm/track.mp3 https://assets.mixkit.co/music/419/419.mp3   # "Pilates and Yoga", Arulo (Mixkit Free License)
curl -L https://assets.mixkit.co/active_storage/sfx/2380/2380-preview.mp3 | ffmpeg -i - -af "silenceremove=start_periods=1:start_threshold=-45dB" -t 3 -c:a libvorbis -q:a 5 assets/sfx/paper.ogg
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin && python tools/align.py   # voice, word timings
python3 tools/build.py        # cues.js, captions.html, index.html
npx --yes hyperframes@0.10.63 check
npx --yes hyperframes@0.10.63 render -q delivery --keyframe-interval 2 --max-bitrate 10M
```
`assets/lib/world.js` is the whole film, written by hand; it reads its timing from `cues.js`. The other sound effects are CC0 (Kenney, Freesound).
