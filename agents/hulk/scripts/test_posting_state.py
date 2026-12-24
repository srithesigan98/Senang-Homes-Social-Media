"""python test_posting_state.py: posting history is never wiped, retries never double-post, numbers and dead links are read right."""
import contextlib
import io
import json
import tempfile
from pathlib import Path
from types import SimpleNamespace

import yaml

import campaign_post
import common
import post_video
import reply_bot

# A damaged history file stops the run and is left as it was.
common.STATE_DIR = Path(tempfile.mkdtemp())
cfg = {"_profile": "t"}
common.mark_posted(cfg, "a", "threads", "1")
path = common.STATE_DIR / "t-posted.json"
broken = path.read_text(encoding="utf-8")[:-5]
path.write_text(broken, encoding="utf-8")
try:
    common.mark_posted(cfg, "b", "threads", "2")
    raise SystemExit("a damaged history file was accepted")
except json.JSONDecodeError:
    assert path.read_text(encoding="utf-8") == broken

# Clear refusals are retried up to 3 times; anything that may be live never is.
done = lambda platform, *posts: common.platform_done({"posts": [{"platform": p, "post_id": i} for p, i in posts]}, platform)
refused = ("tiktok_failed", "TikTok publish failed: {'message': 'outage'}")
assert not done("tiktok") and not done("tiktok", ("instagram", "1"))
assert done("tiktok", ("tiktok", "url")) and done("tiktok", ("tiktok_skipped", "price shown"))
assert not done("tiktok", refused, refused) and done("tiktok", refused, refused, refused)
assert done("tiktok", refused, ("tiktok", "url"))
assert done("tiktok", ("tiktok_failed", "Buffer post 1 still sending after 10 min."))
assert done("tiktok", ("tiktok_failed", "POST https://api.buffer.com -> 429: slow down"))   # may be the status check
assert not done("threads", ("threads_failed", "POST https://graph.threads.net/v1.0/1/threads -> 400: too long"))
assert done("threads", ("threads_failed", "POST https://graph.threads.net/v1.0/1/threads_publish -> 500: oops"))
assert not done("instagram", ("instagram_failed", "POST https://graph.facebook.com/v23.0/1/media -> 500: oops"))   # draft step
assert done("threads", ("threads_failed", "Read timed out."))

# A video refused by one platform is retried there only, next to the new video of the day.
common.STATE_DIR = Path(tempfile.mkdtemp())
folder = common.STATE_DIR / "video"
folder.mkdir()
(folder / "post.yaml").write_text("{video_url: v.mp4, cover: c.png, append_whatsapp_cta: false, captions: {instagram: hi}}")
plan_path = common.STATE_DIR / "plan.yaml"
plan_path.write_text("\n".join(f'- {{date: 2026-01-0{n}, slug: v{n}, title: "V{n}", project: {folder}, status: ready}}' for n in (1, 2, 3)))
sent, broken_on = [], {"threads": "POST https://graph.threads.net/v1.0/1/threads -> 400: too long"}


def publisher(platform):
    def publish(cfg, text, *a, **k):
        if platform in broken_on:
            raise RuntimeError(broken_on[platform])
        assert k.get("trial", False) is not k.get("fallback", True)   # a trial never falls back to a normal reel
        sent.append("trial" if k.get("trial") else platform)
        return "id"
    return publish


post_video.platforms = SimpleNamespace(threads_publish_video=publisher("threads"), instagram_publish_reel=publisher("instagram"),
                                       tiktok_publish_video=publisher("tiktok"))
post_video.make_poster.public_url = lambda cfg, p: "url"
post_video.tiktok_guard.problems = lambda *a: ["price"]
targets = ["threads", "instagram", "tiktok"]


def run(day):
    sent.clear()
    plan = {"calendar": {"m": yaml.safe_load(plan_path.read_text())}}
    entries = post_video.due_entries(plan, common.read_state(cfg, "posted").get("listings", {}), day, targets)
    for e in entries:
        post_video.post_entry(cfg, SimpleNamespace(dry_run=False, yes=True), plan_path, e, post_video.entry_targets(e, targets))
    return [e["slug"] for e in entries], list(sent)


assert run("2026-01-01") == (["v1"], ["instagram"])                  # Threads refused, TikTok held back
assert "slug: v1, title: \"V1\"" in plan_path.read_text() and "posted" not in plan_path.read_text()
broken_on.clear()
assert run("2026-01-02") == (["v1", "v2"], ["threads", "threads", "instagram"])
assert plan_path.read_text().count("posted") == 2
broken_on["threads"] = "Read timed out."                             # may be live: never sent again
assert run("2026-01-03") == (["v3"], ["instagram"]) and run("2026-01-04") == ([], [])

# A trial entry goes to Instagram only, next to the new video of the day, and a refusal is retried there.
broken_on.clear()
plan_path.write_text("\n".join(f'- {{date: 2026-01-05, slug: {n}, title: "{n}", project: {folder}, {x}status: ready}}' for n, x in (("d-paper", "trial: true, "), ("d", ""), ("e", ""))))
broken_on["instagram"] = "POST https://graph.facebook.com/v23.0/1/media -> 400: no trials"
assert run("2026-01-05") == (["d", "d-paper"], ["threads"])
broken_on.clear()
assert run("2026-01-06") == (["d", "e", "d-paper"], ["instagram", "threads", "instagram", "trial"])
assert run("2026-01-07") == ([], []) and plan_path.read_text().count("status: posted") == 3

# Sheet numbers.
for text, value in (("RM729,600.00", 729600), ("570", 570), ("570sqft", 570), ("60 m2", 60), ("1,028 sqft", 1028), ("3,550 - 3,856", 3703), ("3,550 – 3,856 sqft", 3703),
                    ("RM 2,600 - RM 3,000", 2800), ("RM1.2M", 1200000), ("RM 650k", 650000), ("650 - 700k", 675000), ("TBC", None), ("", None)):
    assert common.parse_number(text) == value, (text, common.parse_number(text))

# Replies: saved one by one, and never sent to ourselves when our own name can't be read.
now = common.now_utc().isoformat()
common.write_state(cfg, "posted", {"listings": {"x": {"last_posted": now, "posts": [{"platform": "threads", "post_id": "P", "at": now}]}}})
full = common.load_config("senang-homes") | {"_profile": "t"}
common.load_listings = lambda c: [{"ref": "x", "title": "Khaya"}]
comments, answered = [{"id": i, "text": "hi", "username": u} for i, u in (("own", "Senanghomes"), ("1", "a"), ("2", "b"))], []


def reply(cfg, comment_id, text):
    if comment_id == "2":
        raise KeyboardInterrupt   # the runner is stopped mid-run
    answered.append(comment_id)


reply_bot.facebook_backfill = SimpleNamespace(ig_posts=lambda c: [])
reply_bot.platforms = SimpleNamespace(threads_me=lambda c: {"username": "senanghomes"}, instagram_me=lambda c: {"username": "s"},
                                      threads_replies=lambda c, i: comments, threads_reply=reply, instagram_private_reply=None, instagram_reply=None)
try:
    reply_bot.run_once(full, False)
except KeyboardInterrupt:
    pass
assert answered == ["1"] and common.read_state(cfg, "replied")["comment_ids"] == ["threads:1", "threads:own"]
reply_bot.platforms.threads_me = lambda c: {}["username"]
assert reply_bot.run_once(full, False) == 0 and answered == ["1"]

# Instagram: keyword comments on any post get a DM and a public reply without a link, once; the rest get nothing.
stamp = lambda days: common.days_ago(days).strftime("%Y-%m-%dT%H:%M:%S+0000")
ig = lambda i, text, user="a", days=1, replies=(): {"id": i, "text": text, "username": user, "timestamp": stamp(days),
                                                    "replies": {"data": [{"username": r} for r in replies]}}
posts = [{"id": "old", "comments_count": 9, "caption": 'Comment "DSR" for help'},
         {"id": "vid", "comments_count": 9, "caption": 'x\nComment "KHAYA" for layouts'},
         {"id": "none", "comments_count": 0, "caption": "comment if you agree"}]
inbox = {"old": [ig("1", "dsr please"), ig("2", "cool 😍"), ig("3", "DSR", "SenangHomes"), ig("4", "DSR", days=8), ig("5", "Lantern")],
         "vid": [ig("6", "Khaya", "b", replies=["senanghomes"]), ig("7", "how much? is it in Bangsar", "c"), ig("8", "khaya", "blocked")]}
common.STATE_DIR = Path(tempfile.mkdtemp())
common.load_listings = lambda c: [{"ref": "k", "title": "Khaya Residences", "price": "RM1"}, {"ref": "l", "title": "The Lantern Bangsar"},
                                  {"ref": "h", "title": "Bangsar Hill Park"}]
dms, public = {}, {}


def dm(cfg, comment_id, text):
    if comment_id == "8":
        raise RuntimeError("user can't be messaged")
    dms[comment_id] = text


reply_bot.facebook_backfill = SimpleNamespace(ig_posts=lambda c: posts)
reply_bot.platforms = SimpleNamespace(threads_me=lambda c: {"username": "senanghomes"}, instagram_me=lambda c: {"username": "senanghomes"}, instagram_comments=lambda c, i: inbox[i],
                                      instagram_private_reply=dm, instagram_reply=lambda c, i, text: public.update({i: text}))
assert reply_bot.run_once(full, True) == 5 and not dms and not public              # dry run sends nothing
assert reply_bot.run_once(full, False) == 5
assert set(dms) == {"1", "5", "6", "7"} and set(public) == {"1", "5", "7", "8"}, (dms, public)
assert "wa.me" in dms["1"] and "DSR" in dms["1"] and "Lantern" in dms["5"]
assert "RM1 for Khaya" in dms["7"]                                                # the post's own project wins
assert all("http" not in t and "link in our bio" in t for t in public.values())
assert "DM" in public["1"] and "DM" not in public["8"]                            # never claims a DM that failed
assert reply_bot.run_once(full, False) == 0                                       # nobody is answered twice
inbox = {"old": [], "vid": []}
out = io.StringIO()
with contextlib.redirect_stdout(out):
    reply_bot.run_once(full, False)
assert "! instagram hides all comments" in out.getvalue()                         # unpublished Meta app: say so

# A web page served with status 200 (disabled GitHub repo) is not a reachable video.
for kind, ok in (("text/html; charset=utf-8", False), ("video/mp4", True), ("application/octet-stream", True)):
    campaign_post.requests.head = lambda *a, **k: SimpleNamespace(ok=True, headers={"content-type": kind})
    assert campaign_post.reachable("u") is ok

# A reel refused on one platform is retried only there; after 3 refusals the next reel gets its turn.
common.STATE_DIR = Path(tempfile.mkdtemp())
camp = {"reels": [{"file": "a.mp4", "angle": ""}, {"file": "b.mp4", "angle": ""}], "reel_base_url": "u"}
campaign_post.reachable, campaign_post.caption = lambda u: True, lambda *a, **k: "text"
campaign_post.platforms = SimpleNamespace(threads_publish_video=publisher("threads"), instagram_publish_reel=publisher("instagram"))
broken_on["threads"], tries = "Video processing failed: {}", []
for _ in range(4):
    sent.clear()
    reel = campaign_post.next_reel(cfg, "k", camp, targets[:2])["file"]
    campaign_post.post_reel(cfg, "k", camp, {}, [], targets[:2], SimpleNamespace(dry_run=False, yes=True))
    tries.append((reel, *sent))
assert tries == [("a.mp4", "instagram"), ("a.mp4",), ("a.mp4",), ("b.mp4", "instagram")], tries
print("posting state ok")
