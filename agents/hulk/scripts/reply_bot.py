#!/usr/bin/env python3
"""Auto-respond to comments on a Hulk Estate post with the WhatsApp closing link.

    python reply_bot.py --dry-run     # show what it would send
    python reply_bot.py               # send replies once
    python reply_bot.py --watch 300   # keep polling every 300 seconds

This is the ManyChat replacement, built on the platform APIs directly:

  Instagram — a real private DM to the commenter (one per comment, within 7 days of it,
              per Meta's private-reply rule) plus a public reply. Any post, old or new, but only
              comments that use a keyword one of our posts asks for, name a project, or ask a question.
  Threads   — a public reply under the comment. Threads has NO public DM API, so a DM is
              not possible there; the wa.me link goes in the visible reply instead.

Which template fires is decided by keyword intent in config/agent.yaml (price / loan /
viewing / availability / default). Every comment already answered is recorded in
state/replied.json, so re-running never double-replies.
"""
from __future__ import annotations

import argparse
import os
import re
import sys
import time
from datetime import datetime

import yaml
from dotenv import load_dotenv

import common
import facebook_backfill
import make_poster
import platforms
from common import HERE

# Windows consoles default to cp1252; make emoji/curly-quote output (e.g. the WhatsApp CTA) safe.
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def _matches(keyword: str, text: str) -> bool:
    """Whole-word match, so "rm" doesn't fire on "warm" and "view" doesn't fire on "reviewer"."""
    return re.search(rf"(?<!\w){re.escape(keyword.lower())}(?!\w)", text) is not None


def pick_intent(cfg: dict, comment_text: str) -> dict:
    text = (comment_text or "").lower()
    intents = cfg["replies"]["intents"]
    for name, intent in intents.items():
        if name == "default":
            continue
        if any(_matches(kw, text) for kw in intent.get("keywords", [])):
            return {"name": name, **intent}
    return {"name": "default", **intents["default"]}


def render_reply(cfg: dict, intent: dict, listing: dict, username: str) -> str:
    size = listing.get("size")
    beds = listing.get("bedrooms")
    size_line = " / ".join(filter(None, [f"{size} sqft" if size else "", f"{beds} rooms" if beds else ""]))
    return intent["reply"].format(
        name=f"@{username}" if username else "Hi",
        link=common.whatsapp_link(cfg, listing),
        ref=listing.get("ref", ""),
        title=listing.get("title", "this unit"),
        price=listing.get("price", "on request"),
        status=(listing.get("status") or "available").lower(),
        location=listing.get("location", ""),
        size_line=size_line or "full specs on request",
    )


def listing_for_post(cfg: dict, ref: str, listings: list[dict]) -> dict:
    """The listing a post is about, for the reply text and WhatsApp prefill. Campaign posts
    ("campaign-khaya", "campaign-khaya-reel-...") map to their project; area carousels and rows
    since removed from the sheet get a generic stand-in — never common.find_listing(), whose
    SystemExit on an unknown ref killed the whole run on the first campaign post."""
    for item in listings:
        if item["ref"] == ref:
            return item
    if ref.startswith("campaign-"):
        name = ref.split("-")[1]
        path = common.profile_path(cfg, f"campaigns/{name}.yaml")
        if path.exists():
            project = yaml.safe_load(path.read_text(encoding="utf-8"))["project"].lower()
            match = next((i for i in listings if common.project_of(i) == project), None)
            if match:
                return match
    return {"title": "our listings", "ref": ""}


def send(cfg: dict, label: str, fn, comment_id: str, text: str, dry_run: bool) -> list[str]:
    """[label] when sent (or would be), [] when it failed: a failed DM must not block the public reply."""
    try:
        if not dry_run:
            fn(cfg, comment_id, text)
        return [label]
    except Exception as exc:
        print(f"  ! {label} failed: {exc}")
        return []


# Our captions' call to action: Comment "KHAYA", komen GUIDE. Capitals tell it from "comment if you...".
_ASKED = re.compile(r"(?i:comment|komen)\s+[\"\u201c'\u2018]?([A-Z0-9]{2,})\b")


def run_instagram(cfg: dict, me: str, listings: list[dict], done: set, save, dry_run: bool) -> int:
    rc = cfg["replies"]
    posts = facebook_backfill.ig_posts(cfg)
    refs = {p["post_id"]: ref for ref, e in common.read_state(cfg, "posted").get("listings", {}).items() for p in e.get("posts", [])}
    projects = {make_poster.trigger_word(i["title"]): i for i in reversed(listings) if i.get("title")}   # first row wins
    asked = {w for p in posts for w in _ASKED.findall(p.get("caption") or "")}
    keywords = sorted(asked | set(projects))
    cutoff = common.days_ago(int(rc["lookback_days"]))
    commented = [p for p in posts if p.get("comments_count") and refs.get(p["id"]) not in rc.get("skip_refs", [])]
    seen = unread = handled = 0

    for post in commented:
        try:
            comments = platforms.instagram_comments(cfg, post["id"])
        except Exception as exc:
            print(f"! could not read comments on instagram {post['id']}: {str(exc)[:300]}")
            unread += 1
            continue
        seen += len(comments)
        for comment in comments:
            key, text = f"instagram:{comment['id']}", (comment.get("text") or "").lower()
            username = comment.get("username") or (comment.get("from") or {}).get("username", "")
            if key in done or username.lower() == me or \
                    datetime.strptime(comment["timestamp"], "%Y-%m-%dT%H:%M:%S%z") < cutoff:
                continue
            named = [w for w in keywords if _matches(w, text)]
            intent = pick_intent(cfg, text)
            if not named and intent["name"] == "default":
                continue   # "nice", an emoji: no sales DM

            listing = listing_for_post(cfg, refs.get(post["id"], ""), listings)
            if not listing["ref"]:   # a video or tip: the project its caption asks for, else the one the comment names
                about = [w for w in _ASKED.findall(post.get("caption") or "") + named if w in projects]
                listing = projects[about[0]] if about else listing
            name = f"@{username}" if username else "there"
            if listing["ref"]:
                dm = render_reply(cfg, intent, listing, username)
            else:
                word = f'"{named[0]}" ' if named else ""
                dm = rc["instagram_dm"].format(name=name, link=common.short_whatsapp_link(
                    cfg, f"I commented {word}on your Instagram post. Can you send me the details?"))

            print(f"\n[instagram] comment {comment['id']}: keyword={named} intent={intent['name']}")   # public log: no names or text
            actions = []
            if rc.get("instagram_private_reply"):
                actions += send(cfg, "instagram DM", platforms.instagram_private_reply, comment["id"], dm, dry_run)
            answered = any(r.get("username", "").lower() == me for r in (comment.get("replies") or {}).get("data", []))
            if rc.get("instagram_public_reply") and not answered:
                public = rc["instagram_public_after_dm" if actions else "instagram_public_no_dm"].format(name=name)
                actions += send(cfg, "instagram public reply", platforms.instagram_reply, comment["id"], public, dry_run)
            if not actions:
                continue   # everything failed: the next run retries
            print(f"  {'would send' if dry_run else 'sent'}: {', '.join(actions)}")
            handled += 1
            if not dry_run:
                save(key)

    if commented and not seen and not unread:
        print("! instagram hides all comments from our Meta app: it is not published, or lacks access to public comments")
    return handled


def run_once(cfg: dict, dry_run: bool) -> int:
    if not cfg["replies"].get("enabled", True):
        print("replies.enabled is false in config/agent.yaml — nothing to do.")
        return 0

    me = {}
    rc = cfg["replies"]
    lookups = {"threads": platforms.threads_me}
    if rc.get("instagram_private_reply") or rc.get("instagram_public_reply"):
        lookups["instagram"] = platforms.instagram_me
    for platform, fetch_me in lookups.items():
        try:
            me[platform] = fetch_me(cfg)["username"].lower()
        except Exception as exc:
            # Without our own name the bot would answer our own posts' continuations.
            print(f"! could not look up our {platform} name, skipping its comments: {str(exc)[:300]}")

    state = common.read_state(cfg, "replied")
    done = set(state.get("comment_ids", []))
    handled = 0
    listings = common.load_listings(cfg)

    def save(key: str) -> None:   # after every reply: a run that dies later must not answer twice
        done.add(key)
        state["comment_ids"] = sorted(done)
        common.write_state(cfg, "replied", state)

    if "instagram" in me:
        try:
            handled += run_instagram(cfg, me["instagram"], listings, done, save, dry_run)
        except Exception as exc:   # Threads still gets its answers
            print(f"! instagram comments not answered: {str(exc)[:300]}")

    for post in common.recent_posts(cfg):
        platform, post_id = post["platform"], post["post_id"]
        if platform != "threads" or platform not in me:   # TikTok has no comment-reply API for us
            continue
        if post["ref"] in cfg["replies"].get("skip_refs", []):
            continue
        try:
            comments = [{"id": c["id"], "text": c.get("text", ""), "username": c.get("username", "")}
                        for c in platforms.threads_replies(cfg, post_id)]
        except Exception as exc:  # e.g. the post was deleted — skip it, keep going
            print(f"! could not read comments on {platform} {post_id}: {str(exc)[:160]}")
            continue

        listing = listing_for_post(cfg, post["ref"], listings)
        for comment in comments:
            key = f"{platform}:{comment['id']}"
            if key in done:
                continue
            if cfg["replies"].get("skip_own_comments", True) and \
                    comment["username"].lower() == me[platform]:
                done.add(key)
                continue

            intent = pick_intent(cfg, comment["text"])
            text = render_reply(cfg, intent, listing, comment["username"])
            print(f"\n[{platform}] @{comment['username']}: {comment['text'][:80]}")
            print(f"  intent={intent['name']}\n  -> {text}")

            if not rc.get("threads_public_reply", True):
                continue
            actions = send(cfg, "threads public reply", platforms.threads_reply, comment["id"], text, dry_run)
            if not actions:
                continue  # everything failed — leave it unanswered so the next run retries
            print(f"  {'would send' if dry_run else 'sent'}: {', '.join(actions)}")
            handled += 1
            if not dry_run:
                save(key)

    return handled


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", default=None, help="Hulk profile (default: HULK_PROFILE or senang-homes)")
    parser.add_argument("--dry-run", action="store_true", help="Print replies without sending")
    parser.add_argument("--watch", type=int, metavar="SECONDS",
                        help="Keep polling this often instead of running once")
    args = parser.parse_args()
    if args.watch and os.environ.get("GITHUB_ACTIONS"):
        # A polling loop on Actions got the old repo blocked (2026-11-23): one pass per cron only.
        parser.error("--watch is not allowed on GitHub Actions; run one pass per cron")

    load_dotenv(HERE / ".env")
    cfg = common.load_config(args.profile)
    print(f"Profile: {cfg['_profile']} ({cfg.get('name', '')})")

    while True:
        count = run_once(cfg, args.dry_run)
        print(f"\n{count} comment(s) handled.")
        if not args.watch:
            return
        time.sleep(args.watch)


if __name__ == "__main__":
    main()
