#!/usr/bin/env python3
"""Daily learning loop: score every Senang Homes post against the account's own median and write
the verdicts into profiles/senang-homes/learnings.md, which every drafter reads before writing.

    python learn.py            # run daily (Windows task "SenangHomes Learn"), ~1 min, no Claude cost

Only the block between the AUTO markers is rewritten; the competitor lessons below it (The Watcher)
are kept. A post is "settled" after 48 h; younger posts are shown as early reads.
"""
import statistics
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests
import yaml
from dotenv import load_dotenv

HERE = Path(__file__).resolve().parent
if sys.stdout is None:  # pythonw (scheduled task): log instead of a console
    sys.stdout = sys.stderr = open(HERE / "metrics" / "learn.log", "a", encoding="utf-8", buffering=1)
load_dotenv(HERE / ".env")
import common  # noqa: E402

IG, TH = "https://graph.facebook.com/v23.0", "https://graph.threads.net/v1.0"
MYT = timezone(timedelta(hours=8))
START, END = "<!-- AUTO:START -->", "<!-- AUTO:END -->"


def get(url: str, **params) -> dict:
    try:
        return requests.get(url, params=params, timeout=30).json()
    except (requests.RequestException, ValueError):
        return {}


def insights(url: str, metric: str, token: str) -> dict:
    return {d["name"]: d["values"][0]["value"] for d in get(url, metric=metric, access_token=token).get("data", [])}


def topics(cfg: dict) -> dict:
    """post id -> what the post was about, from the posted-state refs and video_plan angles."""
    plan = yaml.safe_load(common.profile_path(cfg, "video_plan.yaml").read_text(encoding="utf-8"))
    angle = {e["slug"]: e.get("angle", e.get("type", "")) for m in plan["calendar"].values() for e in m}
    out = {}
    for ref, entry in common.read_state(cfg, "posted").get("listings", {}).items():
        if ref.startswith("video-"):
            t = angle.get(ref[6:], "video")
        elif "-reel-" in ref:
            t = "unit walkthrough"
        else:
            t = {"campaign": "project feature", "carousel": "topical", "recap": "weekly recap", "tip": "tip",
                 "area": "area guide"}.get(ref.split("-")[0], "listing instalment")
        for p in entry.get("posts", []):
            out[p["post_id"]] = t
    return out


def ig_posts(cfg: dict, fmt: dict):
    uid, tok = common.credential(cfg, "ig_user_id"), common.credential(cfg, "ig_access_token")
    rows = []
    for m in get(f"{IG}/{uid}/media", fields="id,caption,media_type,media_product_type,timestamp", limit=50, access_token=tok).get("data", []):
        reel = m.get("media_product_type") == "REELS"
        kind = "reel" if reel else {"CAROUSEL_ALBUM": "carousel"}.get(m.get("media_type"), "image")
        i = insights(f"{IG}/{m['id']}/insights", "views,reach,saved,shares" + (",ig_reels_avg_watch_time" if reel else ""), tok)
        rows.append({"at": m["timestamp"][:10], "format": f"{kind}: {fmt.get(m['id'], 'posted by hand')}",
                     "hook": (m.get("caption") or "").split("\n")[0][:60].replace('"', "'"),
                     "views": i.get("views", 0), "reach": i.get("reach", 0), "saves": i.get("saved", 0), "shares": i.get("shares", 0),
                     "watch": round(i.get("ig_reels_avg_watch_time", 0) / 1000, 1) if reel else None,
                     "age_h": (time.time() - datetime.fromisoformat(m["timestamp"].replace("+0000", "+00:00")).timestamp()) / 3600})
    followers = get(f"{IG}/{uid}", fields="followers_count", access_token=tok).get("followers_count")
    now = int(time.time())
    daily = get(f"{IG}/{uid}/insights", metric="follower_count", period="day", since=now - 29 * 86400, until=now, access_token=tok)
    vals = [v["value"] for v in (daily.get("data") or [{"values": []}])[0]["values"]]
    return rows, followers, sum(vals[-7:]), sum(vals)


def threads_posts(cfg: dict):
    uid, tok = common.credential(cfg, "threads_user_id"), common.credential(cfg, "threads_access_token")
    rows = []
    for p in get(f"{TH}/me/threads", fields="id,text,timestamp", limit=50, access_token=tok).get("data", []):
        i = insights(f"{TH}/{p['id']}/insights", "views", tok)
        rows.append({"hook": (p.get("text") or "").split("\n")[0][:60].replace('"', "'"), "views": i.get("views", 0)})
    fc = get(f"{TH}/{uid}/threads_insights", metric="followers_count", access_token=tok).get("data") or [{}]
    return rows, fc[0].get("total_value", {}).get("value")


def scoreboard(rows: list[dict]):
    settled = [r for r in rows if r["age_h"] >= 48] or rows
    med = statistics.median([r["views"] for r in settled]) or 1
    by = {}
    for r in settled:
        by.setdefault(r["format"], []).append(r)
    lines = ["| Format | Posts | Median views | × account | Median watch (s) | Saves+shares per 100 reached |",
             "|---|---|---|---|---|---|"]
    rules = []
    for f, rs in sorted(by.items(), key=lambda kv: -statistics.median([r["views"] for r in kv[1]])):
        mv = statistics.median([r["views"] for r in rs])
        w = [r["watch"] for r in rs if r["watch"]]
        ss = sum(r["saves"] + r["shares"] for r in rs) / max(1, sum(r["reach"] for r in rs)) * 100
        lines.append(f"| {f} | {len(rs)} | {mv:,.0f} | {mv / med:.1f}× | {f'{statistics.median(w):.1f}' if w else '—'} | {ss:.1f} |")
        if mv >= 1.5 * med and len(rs) >= 2:
            rules.append(f"MAKE MORE: **{f}** runs {mv / med:.1f}× the account median ({len(rs)} posts).")
        elif mv <= 0.5 * med and len(rs) >= 3:
            rules.append(f"CUT OR FIX: **{f}** runs {mv / med:.1f}× the median over {len(rs)} posts. Stop it or change the hook/format.")
        if w and statistics.median(w) < 4:
            rules.append(f"HOOK PROBLEM: **{f}** holds viewers {statistics.median(w):.1f} s on average, so most leave in the first "
                         "2–3 s. Put a question on screen in frame 0 and start mid-action.")
    return "\n".join(lines), med, rules


def main() -> None:
    cfg = common.load_config("senang-homes")
    ig, followers, f7, f30 = ig_posts(cfg, topics(cfg))
    th, th_followers = threads_posts(cfg)
    table, med, rules = scoreboard(ig)
    th_med = statistics.median([r["views"] for r in th]) if th else 0
    latest = []
    for r in ig[:8]:
        x = r["views"] / med
        verdict = ("DO MORE OF THIS" if x >= 2 else "above median" if x >= 1.2
                   else "below median: check the hook" if x < 0.7 else "about median")
        watch = f", watch {r['watch']} s" if r["watch"] else ""
        early = " (early read, under 48 h)" if r["age_h"] < 48 else ""
        latest.append(f"- {r['at']} · {r['format']} · \"{r['hook']}\" · {r['views']:,} views ({x:.1f}×){watch}, "
                      f"{r['saves']} saves, {r['shares']} shares → **{verdict}**{early}")
    best_th = sorted(th, key=lambda r: -r["views"])[:3]
    block = "\n".join([
        START,
        f"_Written by `scripts/learn.py` on {datetime.now(MYT):%Y-%m-%d %H:%M} MYT. Don't edit inside the AUTO block._",
        "",
        "## Account trend",
        f"- Instagram: **{followers} followers**, +{f7} new in 7 days, +{f30} in 30 days. Median views per post: {med:,.0f}.",
        f"- Threads: **{th_followers} followers**, median {th_med:,.0f} views per post. Best: "
        + "; ".join(f"\"{r['hook']}\" ({r['views']} views)" for r in best_th),
        "",
        "## What our own data says to do next",
        *([f"- {r}" for r in rules] or ["- Not enough settled posts per format yet."]),
        "",
        "## Instagram scoreboard by format (last 50 posts, settled)",
        table,
        "",
        "## Latest Instagram posts vs the account median",
        *latest,
        END,
    ])
    path = common.profile_path(cfg, "learnings.md")
    old = path.read_text(encoding="utf-8") if path.exists() else f"# Senang Homes — what we've learned\n\n{START}\n{END}\n"
    head, rest = old.split(START, 1)
    path.write_text(head + block + rest.split(END, 1)[1], encoding="utf-8")
    print(f"{datetime.now(MYT):%Y-%m-%d %H:%M} learnings updated: {len(ig)} IG, {len(th)} Threads, {len(rules)} rules")


def _selftest() -> None:
    r = lambda f, v, w=None: {"format": f, "views": v, "reach": v, "saves": 0, "shares": 0, "watch": w, "age_h": 99}
    _, med, rules = scoreboard([r("reel: a", 300, 3.0), r("reel: a", 280, 3.2)] + [r("image: b", 40)] * 4)
    assert med == 40, med
    assert any(x.startswith("MAKE MORE: **reel: a**") for x in rules), rules
    assert any(x.startswith("HOOK PROBLEM: **reel: a**") for x in rules), rules
    assert not any("image: b" in x for x in rules), rules
    print("selftest ok")


if __name__ == "__main__":
    _selftest() if "--selftest" in sys.argv else main()
