# YouTube API Services audit: draft answers

Written for: Google's YouTube API Services reviewers, to be pasted by the owner into the
"YouTube API Services - Audit and Quota Extension Form". Form wording changes, so map each block below to the
closest question. Items in [brackets] are details only the owner knows. Everything else describes what the
code in this repo really does (`agents/hulk/scripts/platforms.py`, `post_video.py`, `agents/red-hulk/scripts/youtube_auth.py`).

## Before you submit (do these first)

1. **Add the YouTube paragraph to https://senanghomes.com/privacy** (text at the bottom). The current notice does not
   mention YouTube API Services, Google's Privacy Policy or how to revoke access, and reviewers check for exactly that.
2. Open the privacy page and the home page in a private window and confirm both load without a login.
3. Record the short screencast (script below). The form asks for a demo of the app and its OAuth flow.
4. Submit while signed in as the project owner (senanghomes@gmail.com).

## Project

- Google Cloud project: **Senang Homes Publisher**, ID `senang-homes-publisher`, number `65862578041`
- OAuth client: Desktop app "Red Hulk"; consent screen: External, In production
- API enabled: YouTube Data API v3
- Scopes requested: `youtube.upload` (upload videos), `youtube.readonly` (confirm which channel was connected)
- Website: https://senanghomes.com
- Privacy policy: https://senanghomes.com/privacy
- Contact: senanghomes@gmail.com, [full name], [company name and country: Malaysia]

## What the application is

Senang Homes is a Malaysian new-condominium agency. Our internal publishing tool ("Red Hulk", part of a private
repository) uploads **our own short marketing videos** (9:16, under 60 seconds: buyer-education explainers and
property highlights that we produced ourselves) to **our own single YouTube channel, "Senang Homes"
(UCTolIgF8uZ0e6MeDKraeeIQ)**, as YouTube Shorts. It is not a public app, not offered to other users, and the only
account that ever authorises it is the channel owner's.

## API methods used and why

| Method | Purpose | Frequency |
|---|---|---|
| `videos.insert` (resumable upload) | Publish one of our own videos with title, description, tags, `#Shorts`; `selfDeclaredMadeForKids=false` | 2 a week (Tuesday and Friday) |
| `channels.list` (`mine=true`, part `snippet`) | Once, during sign-in, to print which channel the token belongs to so we do not post to the wrong channel | Only when we re-authorise |

No other YouTube API method is called. We do not call search, comments, captions, analytics or any endpoint that
returns other people's data.

## Quota

Default quota (10,000 units a day) is enough: one upload costs 1,600 units, we upload about twice a week.
**We are not requesting a quota extension.** We are requesting the compliance audit so that videos uploaded through
this project are no longer forced to private.

## Data handling (answers for the data questions)

- **What YouTube data do we access?** Only our own channel's ID and title (once), and the ID of each video we upload.
  We do not access viewer, subscriber, comment or analytics data, and nothing belonging to anyone but the owner.
- **What user data do we store?** One OAuth refresh token for the owner's account and the OAuth client secret, kept as
  GitHub Actions encrypted secrets and in one local `.env` file that is excluded from version control. We keep a
  posting log of our own video IDs. We store no personal data of other people from YouTube.
- **Do we share YouTube data or tokens with third parties?** No. The tokens are used only by our own scripts.
- **Do we use data for advertising, profiling, sale or machine learning?** No.
- **Users and consent:** a single user, the channel owner, who authorises the app in Google's consent screen.
  Authorisation can be removed at any time at https://myaccount.google.com/permissions , after which the stored token
  stops working; we would also delete the GitHub secrets.
- **Retention and deletion:** tokens are deleted from GitHub and the `.env` file when the integration is retired.
- **Security:** secrets are never printed to logs or committed; GitHub secrets are write-only; the repository is private.
- **Monetisation:** the app has no direct revenue and does not sell access to YouTube data. The videos promote our
  own real-estate services.
- **Content policy:** every video is our own original content, accurate to our listings (no invented prices or claims),
  made for a general audience, not made for kids.

## Quota and compliance statements (short answers)

- We comply with the YouTube API Services Terms of Service and the Developer Policies.
- We display the required privacy-policy link on the OAuth consent screen and the page above.
- We do not scrape, cache or store API data beyond what is listed.
- We will notify Google at the contact above if our use of the API changes.

## Screencast (about 2 minutes, English, no editing needed)

1. Show https://senanghomes.com and https://senanghomes.com/privacy (the YouTube paragraph visible).
2. Show the OAuth consent screen in Google Cloud (project name, app name, scopes, privacy link).
3. Run the sign-in helper: the consent screen appears; choose the owner account; show the requested permissions
   ("Manage your YouTube videos", "View your YouTube account"); approve. Show it printing the connected channel name.
4. Run the posting step on one of our videos; show the Studio page where the Short appears and its title/description.
5. Show https://myaccount.google.com/permissions with the app listed and the "Remove access" option.

## Paragraph to add to the privacy notice

> **YouTube.** We publish our own videos to our YouTube channel using YouTube API Services. Our publishing tool is
> used only by the channel owner and does not collect, store or share any personal information about people who watch
> or interact with our videos. By using YouTube you are also bound by the [YouTube Terms of Service](https://www.youtube.com/t/terms)
> and the [Google Privacy Policy](https://policies.google.com/privacy). The channel owner can revoke our tool's access
> to the YouTube account at any time through the [Google security settings](https://myaccount.google.com/permissions).

Malay: *"YouTube. Kami menerbitkan video kami sendiri ke saluran YouTube kami menggunakan YouTube API Services. Alat
penerbitan kami hanya digunakan oleh pemilik saluran dan tidak mengumpul, menyimpan atau berkongsi maklumat peribadi
penonton atau mereka yang berinteraksi dengan video kami. Penggunaan YouTube tertakluk kepada Syarat Perkhidmatan
YouTube dan Dasar Privasi Google. Pemilik saluran boleh membatalkan akses alat kami pada bila-bila masa melalui
tetapan keselamatan Google."*
