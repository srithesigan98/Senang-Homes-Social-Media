#!/usr/bin/env python3
"""Thin wrappers over the Threads and Instagram Graph APIs (publish, read comments, reply), plus
TikTok video publishing through Buffer.

Every call takes the profile config and reads that profile's credentials through
common.credential(), so a script can never post one brand's content with another
brand's token. Which .env variables a profile uses is declared in its profile.yaml:

  Threads   scopes: threads_basic, threads_content_publish, threads_manage_replies
  Instagram scopes: instagram_business_basic, instagram_business_content_publish,
                    instagram_business_manage_comments, instagram_business_manage_messages
"""
from __future__ import annotations

import json
import re
import sys
import time

import requests

import common

THREADS_BASE = "https://graph.threads.net/v1.0"
IG_BASE = "https://graph.facebook.com/v23.0"   # Instagram via the Facebook Page token (never expires); was graph.instagram.com + 60-day IG token
FB_BASE = IG_BASE

_LINK = re.compile(r"https?://\S+|\b(?:wa\.me|api\.whatsapp\.com)/\S*")


def ig_caption(caption: str) -> str:
    """Links in Instagram captions aren't clickable (owner's rule, 2026-12-09): each becomes "link in bio"."""
    return _LINK.sub("link in bio", caption)

PUBLISH_DELAY_SECONDS = 5  # both APIs want a beat between container creation and publish


def _threads(cfg: dict) -> tuple[str, str]:
    return common.credential(cfg, "threads_user_id"), common.credential(cfg, "threads_access_token")


def _ig(cfg: dict) -> tuple[str, str]:
    return common.credential(cfg, "ig_user_id"), common.credential(cfg, "ig_access_token")


def _check(resp: requests.Response) -> dict:
    if not resp.ok:
        raise RuntimeError(f"{resp.request.method} {resp.url.split('?')[0]} -> {resp.status_code}: {resp.text}")
    return resp.json()


# --------------------------------------------------------------------------- Threads

THREADS_LIMIT = 500  # characters per post


def _tlen(s: str) -> int:
    # ponytail: counts emoji (non-BMP) as 4, Meta's stated byte-length rule; others as 1. Splits a little
    # early on emoji-heavy text; recalibrate here if Threads ever rejects a chunk.
    return len(s) + sum(3 for c in s if ord(c) > 0xFFFF)


def threads_split(text: str, limit: int = THREADS_LIMIT) -> list[str]:
    """Cut text over the Threads limit into a chain: whole paragraphs first, then lines/words."""
    chunks, cur = [], ""
    for para in text.strip().split("\n\n"):
        cand = f"{cur}\n\n{para}" if cur else para
        if _tlen(cand) <= limit:
            cur = cand
            continue
        if cur:
            chunks.append(cur)
        while _tlen(para) > limit:   # one paragraph alone is too long: cut at the last space/newline that fits
            n = limit
            while _tlen(para[:n]) > limit:
                n -= 1
            cut = max(para.rfind(" ", 0, n), para.rfind("\n", 0, n))
            cut = cut if cut > 0 else n
            chunks.append(para[:cut].rstrip())
            para = para[cut:].lstrip()
        cur = para
    if cur:
        chunks.append(cur)
    return chunks


def _threads_chain(cfg: dict, first_id: str, rest: list[str]) -> str:
    """Post the overflow as replies under our own post, each under the last ("add to thread").
    A failed continuation only warns: the main post is live, so the caller must not repost it."""
    prev = first_id
    for chunk in rest:
        try:
            prev = threads_reply(cfg, prev, chunk)
        except Exception as exc:
            print(f"  ! Threads continuation failed under {first_id}: {exc}", file=sys.stderr)
            break
    return first_id


def threads_publish(cfg: dict, text: str, image_url: str | None = None) -> str:
    full = text   # Facebook gets the whole text; Threads gets it split
    text, *rest = threads_split(text)
    user_id, token = _threads(cfg)
    params = {"text": text, "access_token": token,
              "media_type": "IMAGE" if image_url else "TEXT"}
    if image_url:
        params["image_url"] = image_url

    creation_id = _check(requests.post(f"{THREADS_BASE}/{user_id}/threads", params=params, timeout=30))["id"]
    time.sleep(PUBLISH_DELAY_SECONDS)
    tid = _threads_chain(cfg, _check(requests.post(
        f"{THREADS_BASE}/{user_id}/threads_publish",
        params={"creation_id": creation_id, "access_token": token}, timeout=30,
    ))["id"], rest)
    _mirror_to_facebook(cfg, "text", full, image_url)
    return tid


def threads_publish_carousel(cfg: dict, text: str, image_urls: list[str]) -> str:
    """Multi-image carousel post — 2-10 images, per Meta's carousel container flow: each image
    is created as its own item first (is_carousel_item=true), then combined into one CAROUSEL
    container carrying the caption, then published like any other post."""
    if not 2 <= len(image_urls) <= 10:
        raise ValueError(f"Threads carousels need 2-10 images, got {len(image_urls)}")
    full = text   # Facebook gets the whole text; Threads gets it split
    text, *rest = threads_split(text)
    user_id, token = _threads(cfg)

    item_ids = []
    for url in image_urls:
        item_ids.append(_check(requests.post(
            f"{THREADS_BASE}/{user_id}/threads",
            params={"media_type": "IMAGE", "image_url": url, "is_carousel_item": "true",
                    "access_token": token},
            timeout=30,
        ))["id"])
    # Each item processes asynchronously; combining one that isn't FINISHED fails with
    # "Invalid Carousel Children" (seen on a 10-slide carousel).
    for item in item_ids:
        _wait_until_ready(f"{THREADS_BASE}/{item}", token, "status", timeout=300)

    carousel_id = _check(requests.post(
        f"{THREADS_BASE}/{user_id}/threads",
        params={"media_type": "CAROUSEL", "children": ",".join(item_ids), "text": text,
                "access_token": token},
        timeout=30,
    ))["id"]
    time.sleep(PUBLISH_DELAY_SECONDS)
    tid = _threads_chain(cfg, _check(requests.post(
        f"{THREADS_BASE}/{user_id}/threads_publish",
        params={"creation_id": carousel_id, "access_token": token}, timeout=30,
    ))["id"], rest)
    _mirror_to_facebook(cfg, "carousel", full, image_urls)
    return tid


def _wait_until_ready(url: str, token: str, field: str, timeout: int = 600) -> None:
    """Video containers transcode asynchronously — publishing before they're FINISHED fails.
    `field` is "status" on Threads and "status_code" on Instagram."""
    deadline = time.time() + timeout
    while time.time() < deadline:
        data = _check(requests.get(url, params={"fields": field, "access_token": token}, timeout=30))
        status = data.get(field)
        if status == "FINISHED":
            return
        if status in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Video processing failed: {data}")
        time.sleep(10)
    raise RuntimeError(f"Video still processing after {timeout}s — not published.")


def threads_publish_video(cfg: dict, text: str, video_url: str, *, mirror: bool = True) -> str:
    full = text   # Facebook gets the whole text; Threads gets it split
    text, *rest = threads_split(text)
    user_id, token = _threads(cfg)
    container = _check(requests.post(
        f"{THREADS_BASE}/{user_id}/threads",
        params={"media_type": "VIDEO", "video_url": video_url, "text": text, "access_token": token},
        timeout=60,
    ))["id"]
    _wait_until_ready(f"{THREADS_BASE}/{container}", token, "status")
    tid = _threads_chain(cfg, _check(requests.post(
        f"{THREADS_BASE}/{user_id}/threads_publish",
        params={"creation_id": container, "access_token": token}, timeout=60,
    ))["id"], rest)
    if mirror:  # calendar videos track these destinations independently
        _mirror_to_facebook(cfg, "video", full, video_url)
        _mirror_to_youtube(cfg, full, video_url)
    return tid


def threads_replies(cfg: dict, media_id: str) -> list[dict]:
    """Top-level replies on one of our posts. Needs threads_manage_replies."""
    _, token = _threads(cfg)
    data = _check(requests.get(
        f"{THREADS_BASE}/{media_id}/replies",
        params={"fields": "id,text,username,timestamp,hide_status", "access_token": token},
        timeout=30,
    ))
    return data.get("data", [])


def threads_reply(cfg: dict, reply_to_id: str, text: str) -> str:
    """Public reply under a comment. Threads has no public DM API — this is the closest thing."""
    user_id, token = _threads(cfg)
    creation_id = _check(requests.post(
        f"{THREADS_BASE}/{user_id}/threads",
        params={"text": text, "media_type": "TEXT", "reply_to_id": reply_to_id, "access_token": token},
        timeout=30,
    ))["id"]
    time.sleep(PUBLISH_DELAY_SECONDS)
    return _check(requests.post(
        f"{THREADS_BASE}/{user_id}/threads_publish",
        params={"creation_id": creation_id, "access_token": token}, timeout=30,
    ))["id"]


def threads_me(cfg: dict) -> dict:
    _, token = _threads(cfg)
    return _check(requests.get(f"{THREADS_BASE}/me",
                               params={"fields": "id,username", "access_token": token}, timeout=30))


# --------------------------------------------------------------------------- Instagram

def instagram_publish(cfg: dict, caption: str, image_url: str) -> str:
    """Instagram requires media — a caption alone cannot be published."""
    caption = ig_caption(caption)
    user_id, token = _ig(cfg)
    creation_id = _check(requests.post(
        f"{IG_BASE}/{user_id}/media",
        params={"caption": caption, "image_url": image_url, "access_token": token}, timeout=60,
    ))["id"]
    time.sleep(PUBLISH_DELAY_SECONDS)
    return _check(requests.post(
        f"{IG_BASE}/{user_id}/media_publish",
        params={"creation_id": creation_id, "access_token": token}, timeout=60,
    ))["id"]


def instagram_publish_carousel(cfg: dict, caption: str, image_urls: list[str]) -> str:
    """Multi-image carousel post — 2-10 images. Same container-then-publish flow as
    instagram_publish, except each image is created as a captionless carousel item first."""
    caption = ig_caption(caption)
    if not 2 <= len(image_urls) <= 10:
        raise ValueError(f"Instagram carousels need 2-10 images, got {len(image_urls)}")
    user_id, token = _ig(cfg)

    item_ids = []
    for url in image_urls:
        item_ids.append(_check(requests.post(
            f"{IG_BASE}/{user_id}/media",
            params={"image_url": url, "is_carousel_item": "true", "access_token": token},
            timeout=60,
        ))["id"])

    carousel_id = _check(requests.post(
        f"{IG_BASE}/{user_id}/media",
        params={"media_type": "CAROUSEL", "children": ",".join(item_ids), "caption": caption,
                "access_token": token},
        timeout=60,
    ))["id"]
    time.sleep(PUBLISH_DELAY_SECONDS)
    return _check(requests.post(
        f"{IG_BASE}/{user_id}/media_publish",
        params={"creation_id": carousel_id, "access_token": token}, timeout=60,
    ))["id"]


def instagram_publish_reel(cfg: dict, caption: str, video_url: str, cover_url: str | None = None,
                           fallback: bool = True, trial: bool = False) -> str:
    """Normal reel shared to the feed (owner's rule, 2026-12-21: trial reels from 2026-12-11 cut
    typical reach from 150-300 to under 15, since followers never saw them). Needs a publicly fetchable
    MP4 URL. `cover_url` is the themed cover shown before play — always pass one.
    `trial=True` posts a trial reel (SS_PERFORMANCE: non-followers first). If Meta refuses the trial,
    it goes out as a normal reel unless `fallback` is False (re-posts of old reels must fail instead)."""
    caption = ig_caption(caption)
    user_id, token = _ig(cfg)
    params = {"media_type": "REELS", "video_url": video_url, "caption": caption, "access_token": token}
    if trial:
        params["trial_params"] = json.dumps({"graduation_strategy": "SS_PERFORMANCE"})
    else:
        params["share_to_feed"] = "true"
    if cover_url:
        params["cover_url"] = cover_url
    resp = requests.post(f"{IG_BASE}/{user_id}/media", params=params, timeout=60)
    if trial and not resp.ok and fallback:
        print(f"Instagram refused the trial reel, posting a normal reel instead: {resp.text}", file=sys.stderr)
        params.pop("trial_params")
        resp = requests.post(f"{IG_BASE}/{user_id}/media", params={**params, "share_to_feed": "true"}, timeout=60)
    container = _check(resp)["id"]
    _wait_until_ready(f"{IG_BASE}/{container}", token, "status_code")
    return _check(requests.post(
        f"{IG_BASE}/{user_id}/media_publish",
        params={"creation_id": container, "access_token": token}, timeout=60,
    ))["id"]


def instagram_comments(cfg: dict, media_id: str) -> list[dict]:
    _, token = _ig(cfg)
    data = _check(requests.get(
        f"{IG_BASE}/{media_id}/comments",
        params={"fields": "id,text,username,timestamp,from", "access_token": token}, timeout=30,
    ))
    return data.get("data", [])


def instagram_reply(cfg: dict, comment_id: str, text: str) -> str:
    """Public reply under the comment."""
    _, token = _ig(cfg)
    return _check(requests.post(
        f"{IG_BASE}/{comment_id}/replies",
        params={"message": text, "access_token": token}, timeout=30,
    ))["id"]


def instagram_private_reply(cfg: dict, comment_id: str, text: str) -> str:
    """Send a DM to the commenter — the ManyChat-style move.

    Meta allows exactly one private reply per comment, within 7 days of the comment.
    """
    user_id, token = _ig(cfg)
    return _check(requests.post(
        f"{IG_BASE}/{user_id}/messages",
        json={"recipient": {"comment_id": comment_id}, "message": {"text": text}},
        params={"access_token": token}, timeout=30,
    )).get("message_id", "sent")


def instagram_me(cfg: dict) -> dict:
    user_id, token = _ig(cfg)   # with a Page token "/me" is the Page, so ask for the IG account by id
    return _check(requests.get(f"{IG_BASE}/{user_id}",
                               params={"fields": "id,username", "access_token": token}, timeout=30))


# --------------------------------------------------------------------------- Facebook Page
# Posts the same content as Threads (full text, so the clickable WhatsApp link stays) to the brand's
# Facebook Page. Needs facebook_page_id / facebook_access_token in profile.yaml `credentials`; a
# profile without them simply skips Facebook.

def _fb(cfg: dict) -> tuple[str, str] | None:
    try:
        return common.credential(cfg, "facebook_page_id"), common.credential(cfg, "facebook_access_token")
    except SystemExit:
        return None


def _sched(at: int | None) -> dict:
    """`at` = unix time: Facebook holds the post unpublished and publishes it then (10 min to 75 days ahead)."""
    return {"published": "false", "scheduled_publish_time": str(at)} if at else {}


def facebook_publish(cfg: dict, text: str, image_url: str | None = None, at: int | None = None) -> str:
    page_id, token = _fb(cfg)
    if image_url and at:   # a scheduled photo post is a one-photo feed post
        return facebook_publish_carousel(cfg, text, [image_url], at=at)
    if image_url:
        data = _check(requests.post(f"{FB_BASE}/{page_id}/photos",
                                    params={"url": image_url, "message": text, "access_token": token}, timeout=60))
        return data.get("post_id") or data["id"]
    return _check(requests.post(f"{FB_BASE}/{page_id}/feed",
                                params={"message": text, "access_token": token, **_sched(at)}, timeout=60))["id"]


def facebook_publish_carousel(cfg: dict, text: str, image_urls: list[str], at: int | None = None) -> str:
    """Several photos in one post: upload each unpublished, then attach them to a feed post."""
    page_id, token = _fb(cfg)
    ids = [_check(requests.post(f"{FB_BASE}/{page_id}/photos",
                                params={"url": u, "published": "false", "access_token": token}, timeout=60))["id"]
           for u in image_urls]
    attached = {f"attached_media[{i}]": json.dumps({"media_fbid": m}) for i, m in enumerate(ids)}
    return _check(requests.post(f"{FB_BASE}/{page_id}/feed",
                                params={"message": text, "access_token": token, **attached, **_sched(at)}, timeout=60))["id"]


def facebook_publish_video(cfg: dict, text: str, video_url: str, at: int | None = None) -> str:
    page_id, token = _fb(cfg)
    return _check(requests.post(f"{FB_BASE}/{page_id}/videos",
                                params={"file_url": video_url, "description": text, "access_token": token, **_sched(at)},
                                timeout=300))["id"]


_LONG_WA = re.compile(r"https://api\.whatsapp\.com/send\?phone=\d+&text=[^\s]+")
_TITLE = re.compile(r"(?:buy|in|about)\s+(.+?)[.?]\s", re.I)


def _short_wa(cfg: dict, m: re.Match) -> str:
    """api.whatsapp.com/send?phone=..&text=<long prefill>  ->  wa.me/<number>?text=Hi,+<project>"""
    import urllib.parse as up
    prefill = up.unquote(m.group(0).split("&text=", 1)[1]) + " "
    t = _TITLE.search(prefill)
    return common.short_whatsapp_link(cfg, t.group(1).strip() if t else "")


def facebook_caption(cfg: dict, text: str) -> str:
    text = _LONG_WA.sub(lambda m: _short_wa(cfg, m), text)   # Facebook has no wa.me restriction, so shorten
    site = cfg.get("website")
    if site and site not in text:   # every Facebook post sends people to the website as well as WhatsApp
        text = f"{text}\n\n🌐 More new condos in Kuala Lumpur & Klang Valley: {site}"
    return text


def _mirror_to_facebook(cfg: dict, kind: str, text: str, media) -> None:
    """Called after a Threads post goes out. Never raises: Facebook must not undo a live post."""
    if not _fb(cfg):
        return
    text = facebook_caption(cfg, text)
    try:
        fn = {"text": lambda: facebook_publish(cfg, text, media),
              "carousel": lambda: facebook_publish_carousel(cfg, text, media),
              "video": lambda: facebook_publish_video(cfg, text, media)}[kind]
        print(f"  published to facebook: {fn()}")
    except Exception as exc:
        print(f"  ! facebook {kind} failed (Threads post is live): {str(exc)[:300]}", file=sys.stderr)


# --------------------------------------------------------------------------- YouTube (Data API v3)
# Direct upload with the channel owner's OAuth refresh token (credentials youtube_client_id /
# youtube_client_secret / youtube_refresh_token). Until the Google Cloud project passes YouTube's API
# audit, Google forces every uploaded video to private regardless of `privacy`.

YT_TOKEN_URL = "https://oauth2.googleapis.com/token"
YT_UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos"


def youtube_configured(cfg: dict) -> bool:
    try:
        return all(common.credential(cfg, k) for k in ("youtube_client_id", "youtube_client_secret", "youtube_refresh_token"))
    except SystemExit:
        return False


def _youtube_access_token(cfg: dict) -> str:
    resp = requests.post(YT_TOKEN_URL, data={
        "client_id": common.credential(cfg, "youtube_client_id"),
        "client_secret": common.credential(cfg, "youtube_client_secret"),
        "refresh_token": common.credential(cfg, "youtube_refresh_token"),
        "grant_type": "refresh_token"}, timeout=30)
    return _check(resp)["access_token"]


def youtube_publish_short(cfg: dict, title: str, description: str, video_url: str,
                          tags: list[str] | None = None, privacy: str = "public", publish_at: str | None = None) -> str:
    """Upload a vertical video as a YouTube Short (≤3 min, 9:16, #Shorts in the description). Returns the video id."""
    import os
    import tempfile
    token = _youtube_access_token(cfg)
    title = re.sub(r"[<>]", "", title).strip()[:100]
    meta = {"snippet": {"title": title, "description": description[:4900], "tags": (tags or [])[:15], "categoryId": "22"},
            "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": False}}
    if publish_at:   # RFC 3339 UTC time: YouTube keeps the video private and makes it public then
        meta["status"].update({"privacyStatus": "private", "publishAt": publish_at})
    with tempfile.TemporaryDirectory() as tmp:
        path = os.path.join(tmp, "short.mp4")
        with requests.get(video_url, stream=True, timeout=120) as r:
            r.raise_for_status()
            with open(path, "wb") as f:
                for chunk in r.iter_content(1 << 20):
                    f.write(chunk)
        size = os.path.getsize(path)
        init = requests.post(YT_UPLOAD_URL, params={"uploadType": "resumable", "part": "snippet,status"}, json=meta,
                             headers={"Authorization": f"Bearer {token}", "X-Upload-Content-Type": "video/mp4",
                                      "X-Upload-Content-Length": str(size)}, timeout=60)
        if not init.ok:
            raise RuntimeError(f"YouTube upload init -> {init.status_code}: {init.text[:300]}")
        with open(path, "rb") as f:
            up = requests.put(init.headers["Location"], data=f, headers={"Content-Type": "video/mp4", "Content-Length": str(size)}, timeout=900)
        if not up.ok:
            raise RuntimeError(f"YouTube upload -> {up.status_code}: {up.text[:300]}")
        return up.json()["id"]


def youtube_publish_video(cfg: dict, text: str, video_url: str) -> str:
    first = re.sub(r"https?://\S+", "", text.strip().splitlines()[0]).strip(" -|:·")
    title = f"{first[:78].rstrip()} | Kuala Lumpur condo" if first else "Senang Homes | Kuala Lumpur condo"
    body = _LONG_WA.sub(lambda m: _short_wa(cfg, m), text)
    site = cfg.get("website", "")
    desc = f"{body}\n\n🌐 {site}\n\n#Shorts #KualaLumpur #PropertyMalaysia"
    return youtube_publish_short(cfg, title, desc, video_url,
                                 tags=["Shorts", "Kuala Lumpur", "property Malaysia", "condo for sale", "Klang Valley"])


def _mirror_to_youtube(cfg: dict, text: str, video_url: str) -> None:
    """Every video that goes to Threads also goes to YouTube as a Short, right away. Never raises."""
    if not youtube_configured(cfg):
        return
    try:
        vid = youtube_publish_video(cfg, text, video_url)
        print(f"  published to youtube: {vid}")
    except Exception as exc:
        print(f"  ! youtube failed (Threads post is live): {str(exc)[:300]}", file=sys.stderr)


# --------------------------------------------------------------------------- TikTok (via Buffer)
# TikTok's own Content Posting API forces every post from an unaudited app to private (SELF_ONLY)
# until a multi-week audit passes; Buffer's TikTok integration is already audited, so posts go
# out public. Schema checked by introspecting https://api.buffer.com (2026-11-11).

BUFFER_API = "https://api.buffer.com"

_BUFFER_CREATE = """mutation($input: CreatePostInput!) { createPost(input: $input) {
  __typename ... on PostActionSuccess { post { id } } ... on MutationError { message } } }"""
_BUFFER_STATUS = """query($input: PostInput!) { post(input: $input) {
  status externalLink error { message } } }"""


def _buffer(cfg: dict, query: str, variables: dict) -> dict:
    token = common.credential(cfg, "buffer_api_key")
    data = _check(requests.post(BUFFER_API, json={"query": query, "variables": variables},
                                headers={"Authorization": f"Bearer {token}"}, timeout=60))
    if data.get("errors"):
        raise RuntimeError(f"Buffer: {data['errors']}")
    return data["data"]


def tiktok_publish_video(cfg: dict, caption: str, video_url: str, ai_generated: bool = True) -> str:
    """Publish now and wait until TikTok has it. `video_url` must serve the file directly — Buffer
    rejects redirects, so a GitHub release download link (302) won't do; raw.githubusercontent will.
    Frame 0-0.5 s is the topic cover (reel_covers.prepend_cover), so the thumbnail is taken there."""
    return _tiktok_publish(cfg, caption, [{"video": {"url": video_url, "metadata": {"thumbnailOffset": 250}}}],
                           # Explainers are narrated by a synthetic (TTS) voice — TikTok asks for AI disclosure.
                           {"isAiGenerated": ai_generated})


def tiktok_publish_carousel(cfg: dict, caption: str, image_urls: list[str], title: str = "") -> str:
    """Photo carousel (TikTok photo mode), up to 35 slides; send JPEGs (TikTok takes JPEG/WebP).
    Buffer exposes no music option for photo posts, so these go out without a sound."""
    if not 1 <= len(image_urls) <= 35:
        raise ValueError(f"TikTok carousels take 1-35 images, got {len(image_urls)}")
    while len(title.encode("utf-16-le")) > 180:  # Buffer counts 90 UTF-16 units: an emoji is 2
        title = title[:-1]
    return _tiktok_publish(cfg, caption, [{"image": {"url": u}} for u in image_urls], {"title": title})


def _tiktok_publish(cfg: dict, caption: str, assets: list[dict], tiktok_meta: dict) -> str:
    created = _buffer(cfg, _BUFFER_CREATE, {"input": {
        "channelId": common.credential(cfg, "tiktok_channel_id"),
        "text": caption, "schedulingType": "automatic", "mode": "shareNow",
        "assets": assets, "metadata": {"tiktok": tiktok_meta},
    }})["createPost"]
    if "post" not in created:
        raise RuntimeError(f"Buffer refused the post ({created['__typename']}): {created.get('message')}")
    post_id = created["post"]["id"]

    deadline = time.time() + 600
    while time.time() < deadline:
        post = _buffer(cfg, _BUFFER_STATUS, {"input": {"id": post_id}})["post"]
        if post["status"] == "sent":
            return post.get("externalLink") or post_id
        if post["status"] == "error":
            raise RuntimeError(f"TikTok publish failed: {post['error']}")
        time.sleep(10)
    raise RuntimeError(f"Buffer post {post_id} still sending after 10 min. Check Buffer before reposting.")
