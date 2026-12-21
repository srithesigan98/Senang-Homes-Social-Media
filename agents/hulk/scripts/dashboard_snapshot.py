#!/usr/bin/env python3
"""Write the Senang Homes dashboard's platform snapshot files to dashboard/ at the repo root.

    python dashboard_snapshot.py --profile senang-homes

Run daily by .github/workflows/dashboard-snapshot.yml; a cloud scheduled task then uploads the files
to the dashboard. Read-only: it only reads the platform APIs and this repo's state files.
  plat_summary.json  Instagram, Threads, Facebook and TikTok (via Buffer) over the last 14 days, YouTube all time
  plat_daily.json    Instagram and Threads per day, last 14 days, newest first
  plat_youtube.json  every YouTube video with status and counts, newest first
  plat_queue.json    what is queued on each platform
  video_plan.json    video plan entries from 7 days ago to 21 days ahead
  agent_posts.json   posts the agent logged per platform in the last 30 days
A platform whose API fails still gets its row, with the error in `note`, so the rest is still written.
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import re

import requests
import yaml
from dotenv import load_dotenv

import common
import facebook_backfill as fb
import platforms

OUT = common.HERE.parents[2] / "dashboard"
MYT = dt.timezone(dt.timedelta(hours=8))
YT = "https://www.googleapis.com/youtube/v3"
_TOKEN = re.compile(r"(access_token|refresh_token|client_secret)=[^&\s'\"]+")


def get(url: str, params: dict, headers: dict | None = None) -> dict:
    return platforms._check(requests.get(url, params=params, headers=headers, timeout=30))


def paged(url: str, params: dict) -> list[dict]:
    items = []
    while url:
        r = get(url, params)
        items += r.get("data", [])
        url, params = r.get("paging", {}).get("next"), {}
    return items


def safe(exc: Exception) -> str:
    return _TOKEN.sub(r"\1=…", str(exc))[:300]


def rate(eng, views):
    return round(100 * eng / views, 2) if views else None


def unix(d: dt.date) -> int:
    return int(dt.datetime(d.year, d.month, d.day, tzinfo=dt.timezone.utc).timestamp())


def instagram(cfg: dict, days: list[dt.date]) -> tuple[dict, list[dict], list[dict]]:
    uid, tok = platforms._ig(cfg)
    posts = fb.ig_posts(cfg)
    acct = get(f"{platforms.IG_BASE}/{uid}", {"fields": "followers_count", "access_token": tok})
    daily = []
    for d in days:
        r = get(f"{platforms.IG_BASE}/{uid}/insights", {"metric": "views,likes,comments,shares,saves", "period": "day",
                "metric_type": "total_value", "since": unix(d), "until": unix(d) + 86400, "access_token": tok})
        row = {"date": d.isoformat()}
        row.update({x["name"]: (x.get("total_value") or {}).get("value", 0) for x in r.get("data", [])})
        daily.append(row)
    s = {k: sum(x.get(k) or 0 for x in daily) for k in ("views", "likes", "comments", "shares", "saves")}
    eng = s["likes"] + s["comments"] + s["shares"] + s["saves"]
    kinds = collections.Counter(m.get("media_product_type") for m in posts)
    return (dict(platform="Instagram", window="Last 14 days", posts=len(posts), followers=acct.get("followers_count"),
                 **s, engagement=eng, eng_rate=rate(eng, s["views"]),
                 note=f"{kinds.get('REELS', 0)} reels + {kinds.get('FEED', 0)} feed posts overall."), daily, posts)


def threads(cfg: dict, days: list[dt.date]) -> tuple[dict, list[dict]]:
    uid, tok = platforms._threads(cfg)
    posts = paged(f"{platforms.THREADS_BASE}/me/threads", {"fields": "id", "limit": 100, "access_token": tok})
    daily = []
    for d in days:
        r = get(f"{platforms.THREADS_BASE}/{uid}/threads_insights", {"metric": "views,likes,replies,reposts,quotes",
                "since": unix(d), "until": unix(d) + 86400, "access_token": tok})
        row = {"date": d.isoformat()}
        row.update({x["name"]: (x.get("total_value") or {}).get("value", (x.get("values") or [{}])[0].get("value", 0))
                    for x in r.get("data", [])})
        daily.append(row)
    f = get(f"{platforms.THREADS_BASE}/{uid}/threads_insights", {"metric": "followers_count", "access_token": tok})
    followers = ((f.get("data") or [{}])[0].get("total_value") or {}).get("value")
    s = {k: sum(x.get(k) or 0 for x in daily) for k in ("views", "likes", "replies", "reposts", "quotes")}
    eng = s["likes"] + s["replies"] + s["reposts"] + s["quotes"]
    return (dict(platform="Threads", window="Last 14 days", posts=len(posts), followers=followers, views=s["views"],
                 likes=s["likes"], comments=s["replies"], shares=s["reposts"] + s["quotes"], saves=None,
                 engagement=eng, eng_rate=rate(eng, s["views"]), note="Shares = reposts + quotes."), daily)


def youtube(cfg: dict) -> tuple[dict, list[dict]]:
    h = {"Authorization": "Bearer " + platforms._youtube_access_token(cfg)}
    ch = get(f"{YT}/channels", {"part": "statistics,contentDetails", "mine": "true"}, h)["items"][0]
    uploads, ids, page = ch["contentDetails"]["relatedPlaylists"]["uploads"], [], None
    while True:
        r = get(f"{YT}/playlistItems", {"part": "contentDetails", "playlistId": uploads, "maxResults": 50, "pageToken": page}, h)
        ids += [i["contentDetails"]["videoId"] for i in r.get("items", [])]
        page = r.get("nextPageToken")
        if not page:
            break
    vids = []
    for i in range(0, len(ids), 50):
        vids += get(f"{YT}/videos", {"part": "snippet,statistics,status", "id": ",".join(ids[i:i + 50])}, h).get("items", [])
    rows = []
    for v in vids:
        st, n = v["status"], v["statistics"]
        rows.append(dict(title=v["snippet"]["title"][:70], date=v["snippet"]["publishedAt"][:10],
                         status=("Scheduled " + st["publishAt"][:10]) if st.get("publishAt") else st["privacyStatus"].capitalize(),
                         views=int(n.get("viewCount", 0)), likes=int(n.get("likeCount", 0)), comments=int(n.get("commentCount", 0))))
    rows.sort(key=lambda r: r["date"], reverse=True)
    pub = [r for r in rows if r["status"] == "Public"]
    likes, comments, views = sum(r["likes"] for r in pub), sum(r["comments"] for r in pub), int(ch["statistics"].get("viewCount", 0))
    sched = sum(1 for r in rows if r["status"].startswith("Scheduled"))
    return (dict(platform="YouTube", window="All time", posts=len(rows), followers=int(ch["statistics"].get("subscriberCount", 0)),
                 views=views, likes=likes, comments=comments, shares=None, saves=None, engagement=likes + comments,
                 eng_rate=rate(likes + comments, views), note=f"Posts include {sched} scheduled. Likes and comments are of public videos."),
            rows)


def facebook(cfg: dict, days: list[dt.date]) -> tuple[dict, int]:
    pid, tok = platforms._fb(cfg) or (None, None)
    if not pid:
        raise RuntimeError("no Facebook Page credentials")
    base = f"{platforms.FB_BASE}/{pid}"
    tot = {}
    for m in ("page_media_view", "page_post_engagements"):
        r = get(f"{base}/insights", {"metric": m, "period": "day", "since": days[0].isoformat(),
                                     "until": (days[-1] + dt.timedelta(days=1)).isoformat(), "access_token": tok})
        tot[m] = sum(v.get("value") or 0 for v in (r.get("data") or [{}])[0].get("values", []))
    posts = paged(f"{base}/published_posts", {"since": unix(days[0]), "fields": "id", "limit": 100, "access_token": tok})
    queued = paged(f"{base}/scheduled_posts", {"fields": "scheduled_publish_time", "limit": 100, "access_token": tok})
    followers = get(base, {"fields": "followers_count", "access_token": tok}).get("followers_count")
    return (dict(platform="Facebook", window="Last 14 days", posts=len(posts), followers=followers, views=tot["page_media_view"],
                 likes=None, comments=None, shares=None, saves=None, engagement=tot["page_post_engagements"],
                 eng_rate=rate(tot["page_post_engagements"], tot["page_media_view"]),
                 note="Views and engagement are the Page's own totals."), len(queued))


def tiktok(cfg: dict, days: list[dt.date]) -> dict:
    """TikTok over the same 14 days, from Buffer's aggregated post metrics for the TikTok channel.
    Buffer counts only posts sent through Buffer and gives no follower count."""
    channel = common.credential(cfg, "tiktok_channel_id")
    org = platforms._buffer(cfg, "query($i: ChannelInput!) { channel(input: $i) { organizationId } }",
                            {"i": {"id": channel}})["channel"]["organizationId"]
    at = lambda d: dt.datetime(d.year, d.month, d.day, tzinfo=dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    r = platforms._buffer(cfg, "query($i: AggregatedPostMetricsInput!) { aggregatedPostMetrics(input: $i) { metrics { type value } } }",
                          {"i": {"organizationId": org, "channelIds": [channel], "startDateTime": at(days[0]),
                                 "endDateTime": at(days[-1] + dt.timedelta(days=1))}})
    m = {x["type"]: x["value"] for x in r["aggregatedPostMetrics"]["metrics"]}
    n = lambda k: None if m.get(k) is None else int(m[k])
    eng = sum(n(k) or 0 for k in ("likes", "comments", "shares", "saves"))
    return dict(platform="TikTok", window="Last 14 days", posts=n("postCount"), followers=None, views=n("views"),
                likes=n("likes"), comments=n("comments"), shares=n("shares"), saves=n("saves"), engagement=eng,
                eng_rate=rate(eng, n("views")), note="From Buffer: posts sent through Buffer only, no follower count.")


def failed(platform: str, exc: Exception) -> dict:
    return dict(platform=platform, window=None, posts=None, followers=None, views=None, likes=None, comments=None,
                shares=None, saves=None, engagement=None, eng_rate=None, note=f"Not collected: {safe(exc)}")


def plan_rows(cfg: dict, posted: dict, today: dt.date) -> list[dict]:
    plan = yaml.safe_load(common.profile_path(cfg, "video_plan.yaml").read_text(encoding="utf-8"))
    rows = []
    for e in (e for month in plan.get("calendar", {}).values() for e in month):
        d = e["date"] if isinstance(e["date"], dt.date) else dt.date.fromisoformat(str(e["date"]))
        if today - dt.timedelta(days=7) <= d <= today + dt.timedelta(days=21):
            done = e.get("status") == "posted" or f"video-{e['slug']}" in posted
            rows.append(dict(date=d.isoformat(), title=e["title"], type=e.get("type"), status="posted" if done else e.get("status")))
    return sorted(rows, key=lambda r: r["date"])


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--profile", default="senang-homes")
    args = ap.parse_args()
    load_dotenv(common.HERE / ".env")
    cfg = common.load_config(args.profile)
    now = dt.datetime.now(dt.timezone.utc)
    today = now.astimezone(MYT).date()
    days = [now.date() - dt.timedelta(days=i) for i in range(14, 0, -1)]
    meta = lambda what: [{"label": "Read from", "value": what}, {"label": "Generated", "value": now.isoformat(timespec="seconds")}]
    posted = common.read_state(cfg, "posted").get("listings", {})

    summary, ig_daily, th_daily, yt_rows, ig_posts, fb_queued = [], [], [], [], [], None
    try:
        row, ig_daily, ig_posts = instagram(cfg, days); summary.append(row)
    except Exception as exc:
        summary.append(failed("Instagram", exc))
    try:
        row, th_daily = threads(cfg, days); summary.append(row)
    except Exception as exc:
        summary.append(failed("Threads", exc))
    try:
        row, yt_rows = youtube(cfg); summary.append(row)
    except Exception as exc:
        summary.append(failed("YouTube", exc))
    try:
        row, fb_queued = facebook(cfg, days); summary.append(row)
    except Exception as exc:
        summary.append(failed("Facebook", exc))
    try:
        summary.append(tiktok(cfg, days))
    except Exception as exc:
        summary.append(failed("TikTok", exc))

    th = {x["date"]: x for x in th_daily}
    daily = [dict(date=x["date"], ig_views=x.get("views"), ig_likes=x.get("likes"), ig_comments=x.get("comments"),
                  ig_shares=x.get("shares"), ig_saves=x.get("saves"), th_views=th.get(x["date"], {}).get("views"),
                  th_likes=th.get(x["date"], {}).get("likes"), th_replies=th.get(x["date"], {}).get("replies"),
                  th_reposts=th.get(x["date"], {}).get("reposts")) for x in ig_daily]
    daily.sort(key=lambda r: r["date"], reverse=True)

    plan = plan_rows(cfg, posted, today)
    ahead = [r for r in plan if r["date"] >= today.isoformat() and r["status"] == "ready"]
    day = lambda s: f"{dt.date.fromisoformat(s).day} {dt.date.fromisoformat(s):%b}"
    nxt = ", ".join(f"{r['title']} ({day(r['date'])})" for r in ahead[:3]) or "nothing ready"
    yt_state = common.read_state(cfg, "youtube_backfill")
    yt_sched = sum(1 for r in yt_rows if r["status"].startswith("Scheduled"))
    seen, yt_wait = {v.get("cap") for v in yt_state.values() if v.get("cap")}, 0
    for m in ig_posts:
        if m["media_type"] != "VIDEO" or m["id"] in yt_state or m["timestamp"] >= fb.MIRROR_LIVE or not m.get("media_url"):
            continue
        c = fb.norm(m.get("caption") or "")
        if c not in seen:
            seen.add(c)
            yt_wait += 1
    queue_file = common.profile_path(cfg, "tiktok_queue.yaml")
    tq = (yaml.safe_load(queue_file.read_text(encoding="utf-8")) if queue_file.exists() else None) or []
    tt_left = sum(1 for i in tq if not any(p["platform"].startswith("tiktok") for p in posted.get(i["ref"], {}).get("posts", [])))
    queue = [
        dict(platform="Instagram and Threads", queued=len(ahead), not_posted="Ready videos in the plan",
             detail=f"One video a day at 20:30 MYT. Next: {nxt}."),
        dict(platform="YouTube", queued=yt_sched + yt_wait if ig_posts else yt_sched,
             not_posted=f"{yt_sched} scheduled, {yt_wait if ig_posts else '?'} waiting",
             detail="Scheduled ones go public at 12:00 MYT. Waiting: older Instagram reels still to add as Shorts, up to 3 a day."),
        dict(platform="Facebook", queued=fb_queued, not_posted=f"{'?' if fb_queued is None else fb_queued} scheduled",
             detail="Posts held in Facebook's own schedule, one a day at 12:00 MYT."),
        dict(platform="TikTok", queued=tt_left, not_posted="Left in the backlog queue",
             detail="Old reels in tiktok_queue.yaml not posted yet. New videos go out through Buffer the day they are made."),
    ]

    since = (now - dt.timedelta(days=30)).isoformat()
    counts = collections.Counter()
    for e in posted.values():
        for p in e.get("posts", []):
            if p.get("at", "") >= since and not re.search(r"_(skipped|failed)$", p["platform"]):
                counts[{"instagram-normal": "instagram"}.get(p["platform"], p["platform"])] += 1
    names = {"instagram": "Instagram", "threads": "Threads (Senang Homes)", "tiktok": "TikTok", "facebook": "Facebook", "youtube": "YouTube"}
    agent = [dict(platform=names.get(k, k), posts=v) for k, v in counts.most_common()]

    OUT.mkdir(exist_ok=True)
    files = {
        "plat_summary": (summary, "Instagram, Threads, YouTube and Facebook APIs, and Buffer for TikTok"),
        "plat_daily": (daily, "Instagram and Threads insights APIs, the 14 days to yesterday (UTC)"),
        "plat_youtube": (yt_rows, "YouTube Data API, every upload on the channel"),
        "plat_queue": (queue, "video_plan.yaml, the YouTube and Facebook schedules, youtube_backfill state and tiktok_queue.yaml"),
        "video_plan": (plan, "agents/hulk/profiles/senang-homes/video_plan.yaml, 7 days back to 21 days ahead"),
        "agent_posts": (agent, "agents/hulk/scripts/state/senang-homes-posted.json, the last 30 days, skipped and failed attempts left out"),
    }
    for name, (rows, src) in files.items():
        (OUT / f"{name}.json").write_text(json.dumps({"rows": rows, "meta": meta(src)}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps({k: len(v[0]) for k, v in files.items()}), [r["note"] for r in summary if r["note"].startswith("Not collected")])


if __name__ == "__main__":
    main()
