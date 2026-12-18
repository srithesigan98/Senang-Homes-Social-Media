# 🔴 Red Hulk: YouTube Shorts

Posts the Senang Homes animated videos to YouTube as Shorts, straight through the YouTube Data API
(no Buffer). It is not a separate poster: `agents/hulk/scripts/post_video.py` already posts each Tue/Fri
video to Threads, Instagram, Facebook and TikTok, and now also calls `platforms.youtube_publish_short()`.
This folder holds the YouTube-specific setup.

## How a Short is made

- Title: `<video title> | Kuala Lumpur condo` (max 100 characters).
- Description: the Instagram caption, a short `wa.me` WhatsApp link, `senanghomes.com`, `#Shorts #KualaLumpur #PropertyMalaysia`.
- Tags: Shorts, Kuala Lumpur, property Malaysia, condo for sale, Klang Valley. Category People & Blogs. Not made for kids.
- Privacy: public (`YOUTUBE_PRIVACY` env var overrides, e.g. `private` for tests).

## One-time setup

1. Google Cloud project, YouTube Data API v3 enabled, OAuth consent screen **In production**
   (in "Testing" the refresh token dies after 7 days), a **Desktop app** OAuth client.
2. Put `SENANG_YT_CLIENT_ID` and `SENANG_YT_CLIENT_SECRET` in `agents/hulk/scripts/.env`.
3. `python agents/red-hulk/scripts/youtube_auth.py`: sign in as the channel owner in your normal browser;
   it saves `SENANG_YT_REFRESH_TOKEN` to `.env`.
4. `gh secret set` the three `SENANG_YT_*` values on the repo. The videos workflow passes them in.
5. Submit Google's **YouTube API Services audit** form. Until it passes, Google keeps every API upload
   **private**, whatever the privacy setting says. Videos can be made public by hand in YouTube Studio meanwhile.

## Notes

- A profile without the three `youtube_*` credentials skips YouTube instead of failing.
- Shorts must be vertical and up to 3 minutes. The Senang Homes videos are 9:16.
- The daily upload quota is 10,000 units and an upload costs 1,600, so at most 6 uploads a day. We post 2 a week.

- Audit form answers for Google (privacy-policy paragraph to add first): [`AUDIT-FORM.md`](AUDIT-FORM.md).
