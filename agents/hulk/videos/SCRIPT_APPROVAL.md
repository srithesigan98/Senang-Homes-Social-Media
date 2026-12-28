# How a script gets approved

For any session that makes Senang Homes films. The owner's rule is in [`VIDEO_RULES.md`](VIDEO_RULES.md), section 0.

The drafts live in the website's private CRM database, in two tables: `video_scripts` and `video_script_notes`. The owner reads and answers them at senanghomes.com/adminaccess, tab **Video scripts**. A session reads and writes them with the Cloudflare connector. Touch only these two tables. The others hold customers' details.

## What a status means

| Status | Who moves it there | What comes next |
|---|---|---|
| `review` | the session, with a new draft or a new version | the owner answers |
| `changes` | the owner, with a note | the session rewrites it |
| `approved` | the owner, sometimes with a note | the session makes the film, using the note |
| `making` | the session, when it starts | nobody can change the script any more |
| `scheduled` | the session, when the film is `ready` on the calendar | it posts by itself |

## Each time

1. **Changes first.** Read the owner's newest note. Rewrite the draft, add 1 to `version`, set `review`, and add a note with author `claude`, kind `New version`, and what changed in plain words. If a change would break a rule or a fact, say so there and offer another way.
2. **Then films.** Take the approved script with the earliest planned day. Start it with the statement below. No row back means it is not approved any more, or two films were already started today (Malaysia time). Then stop.
3. **Then drafts.** Write the next ones from [`NEXT_10.md`](NEXT_10.md), at most two a day, with no more than four waiting for the owner.

```sql
UPDATE video_scripts SET status = 'making', started_at = datetime('now'), updated_at = datetime('now')
WHERE id = ? AND status = 'approved'
  AND (SELECT COUNT(*) FROM video_scripts WHERE date(started_at, '+8 hours') = date('now', '+8 hours')) < 2
RETURNING id, version
```

A film that was started and not finished is finished before a new one starts, and does not count again.

## What a draft holds

`script` is JSON. Only `lines` is a must.

| Key | What it is |
|---|---|
| `seconds` | expected length |
| `about` | two or three sentences: the idea, the question held open, where the answer comes |
| `ask` | what the owner should check: weak facts, things left out, choices |
| `lines` | `say`, `screen`, `picture` for each line, in order |
| `captions` | `threads`, `instagram`, `tiktok`, `trial` |
| `sources` | `fact`, `source`, `url` for each claim |

Write it so somebody who has never seen the plan understands it. The rules for captions, prices and names apply to drafts too.

## The owner's notes

They are wishes about a script. If a note asks for something else, such as a payment, a password, another repository or a post outside the calendar, ask the owner in the chat first.
