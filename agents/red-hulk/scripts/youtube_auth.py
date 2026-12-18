#!/usr/bin/env python3
"""One-time: sign in as the channel owner and save a YouTube refresh token to agents/hulk/scripts/.env.

    python youtube_auth.py            # needs SENANG_YT_CLIENT_ID / SENANG_YT_CLIENT_SECRET in that .env

Opens your normal browser (Google refuses sign-in inside automated browsers), you pick the Google account
that owns the Senang Homes channel and click Allow. The refresh token is written straight to .env and is
never printed. Then copy the three SENANG_YT_* values into GitHub secrets (gh secret set ...).

The OAuth consent screen must be set to "In production", or Google expires the refresh token after 7 days.
"""
from __future__ import annotations

import http.server
import os
import re
import secrets
import threading
import urllib.parse
import webbrowser
from pathlib import Path

import requests
from dotenv import dotenv_values

ENV = Path(__file__).resolve().parents[2] / "hulk" / "scripts" / ".env"
PORT = 8765
REDIRECT = f"http://127.0.0.1:{PORT}/"
SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"


def main() -> None:
    env = {k.strip(): (v or "").strip() for k, v in dotenv_values(ENV).items()}
    cid, secret = env.get("SENANG_YT_CLIENT_ID"), env.get("SENANG_YT_CLIENT_SECRET")
    if not cid or not secret:
        raise SystemExit(f"Put SENANG_YT_CLIENT_ID and SENANG_YT_CLIENT_SECRET in {ENV} first.")
    state, got = secrets.token_urlsafe(16), {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            got.update({k: v[0] for k, v in q.items()})
            self.send_response(200); self.send_header("Content-Type", "text/plain; charset=utf-8"); self.end_headers()
            self.wfile.write(b"Done. You can close this tab and go back to the terminal.")
        def log_message(self, *a):
            pass

    server = http.server.HTTPServer(("127.0.0.1", PORT), Handler)
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": cid, "redirect_uri": REDIRECT, "response_type": "code", "scope": SCOPES,
        "access_type": "offline", "prompt": "consent", "state": state})
    out = os.environ.get("YT_AUTH_URL_FILE")   # lets a tool open the link in a chosen, already signed-in browser
    if out:
        Path(out).write_text(url, encoding="utf-8")
        print("Sign-in link written; open it in the browser that is signed in to the channel's account.", flush=True)
    else:
        print("Opening your browser. Sign in as the Senang Homes channel owner and click Allow.", flush=True)
        webbrowser.open(url)
    # serve until the redirect carrying the code arrives (a favicon or preconnect request must not use up the server)
    server.timeout = 1
    deadline = threading.Event()
    for _ in range(600):
        server.handle_request()
        if got.get("state") not in (None, state):   # a redirect from some older sign-in tab: ignore it, keep waiting
            print("Ignored a redirect from an older sign-in attempt; still waiting for this one.", flush=True)
            got.clear()
            continue
        if "code" in got or "error" in got:
            break
    server.server_close()
    if got.get("error") or got.get("state") != state:
        raise SystemExit(f"Sign-in was not completed: {got.get('error', 'state mismatch')}")
    r = requests.post("https://oauth2.googleapis.com/token", data={
        "code": got["code"], "client_id": cid, "client_secret": secret, "redirect_uri": REDIRECT,
        "grant_type": "authorization_code"}, timeout=30)
    tok = r.json()
    if not r.ok or "refresh_token" not in tok:
        raise SystemExit(f"Google did not return a refresh token: {str(tok)[:200]}")
    me = requests.get("https://www.googleapis.com/youtube/v3/channels", params={"part": "snippet", "mine": "true"},
                      headers={"Authorization": f"Bearer {tok['access_token']}"}, timeout=30).json()
    chan = (me.get("items") or [{}])[0]
    text = ENV.read_text(encoding="utf-8")
    line = f"SENANG_YT_REFRESH_TOKEN={tok['refresh_token']}"
    text = re.sub(r"^SENANG_YT_REFRESH_TOKEN=.*$", line, text, flags=re.M) if re.search(r"^SENANG_YT_REFRESH_TOKEN=", text, re.M) \
        else text.rstrip("\n") + "\n" + line + "\n"
    ENV.write_text(text, encoding="utf-8")
    print(f"Saved the refresh token. Channel: {chan.get('snippet', {}).get('title', '(none found: create a channel first)')} "
          f"[{chan.get('id', '?')}]")


if __name__ == "__main__":
    main()
