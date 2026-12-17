# Daily content rotation — Senang Homes (approved 2026-12-17)

## Videos: one a day, 20:30 MYT
- Type set by date from 2026-12-18: `(date - 2026-12-18).days % 3` → 0 education, 1 property, 2 town story
  (`rotation:` in `agents/hulk/profiles/senang-homes/video_plan.yaml`). A town story is any entry with `angle: town-story`.
- Only `status: ready` videos get a date, so the order never breaks; a slot with nothing ready posts nothing.
  `post_video.py` is unchanged (earliest ready + due), started daily by the Worker.
- Supply: Codex makes education and property clips into `Desktop/SENANG HOMES/Daily Social Content/<date>/`
  (brief: `Production Brief.md` there, update of 2026-12-17); we make 3 town stories a week (Blender,
  `.claude/skills/senang-town-story`), storylines sent in one weekly batch for a yes/no.
- Rules: property videos only for projects on senanghomes.com; no prices on screen (TikTok); facts checked against
  the listing or the developer page; every video gets a Senang cover (`video_cover.py`) prepended for 0.5 s
  (`reel_covers.prepend_cover`); captions rewritten in our voice.

## Carousels: 2 a week, 12:30 MYT
- Thursday: next education tip from `campaigns/tip-carousels.yaml` (existing).
- Friday: next project deal from `campaigns/promo-carousels.yaml` → `campaigns/deal-<project>.yaml`, rendered by
  `scripts/deal_carousel.py` (5 slides: deal hook, price after rebate, layouts, what's included, viewing CTA).
  Facts from the listings sheet with an "as of" date; no TikTok files (prices). No project gets a promo on the day of,
  or the day after, its video. Nothing ready → nothing posted.
- Same workflow (`hulk-senang-homes-carousel.yml`, weekday check); Worker cron `30 4 * * 4,5`.

## Sunday intake (one local session a week)
1. Take in new Codex clips (log `prepared_locally` + `qa_status: passed`): watch frames, check facts, cover, captions,
   `videos/<slug>/post.yaml`, date into the next free slot of the type.
2. Send 3 town-story storylines for approval, render the approved ones, date them.
3. Build 1 tip carousel and 1 deal carousel.
4. Confirm the next 7 days are filled; commit and push.

## Not in scope
- `learn.py` doesn't see trial reels yet, so per-type results since 2026-12-11 aren't measured.
