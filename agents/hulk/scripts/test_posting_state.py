"""python test_posting_state.py: posting history is never wiped, TikTok retries are safe, dead links are caught."""
import json
import tempfile
from pathlib import Path
from types import SimpleNamespace

import campaign_post
import common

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

# TikTok: clear refusals are retried up to 3 times, anything that may be live never is.
done = lambda *posts: common.tiktok_done({"posts": [{"platform": p, "post_id": i} for p, i in posts]})
refused = ("tiktok_failed", "TikTok publish failed: {'message': 'outage'}")
assert not done() and not done(("instagram", "1"))
assert done(("tiktok", "url")) and done(("tiktok_skipped", "price shown"))
assert not done(refused) and not done(refused, refused) and done(refused, refused, refused)
assert done(refused, ("tiktok", "url"))
assert done(("tiktok_failed", "Buffer post 1 still sending after 10 min."))
assert done(refused, ("tiktok_failed", "Read timed out."))

# A web page served with status 200 (disabled GitHub repo) is not a reachable video.
for kind, ok in (("text/html; charset=utf-8", False), ("video/mp4", True), ("application/octet-stream", True)):
    campaign_post.requests.head = lambda *a, **k: SimpleNamespace(ok=True, headers={"content-type": kind})
    assert campaign_post.reachable("u") is ok
print("posting state ok")
