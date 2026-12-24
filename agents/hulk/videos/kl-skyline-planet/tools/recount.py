#!/usr/bin/env python3
"""Recount KL's 150 m+ towers on the Skyscraper Center page and compare with counts.json, which both KL skyline reels use.
Usage: recount.py [saved page.html]   Exit 0 = every year still matches, 1 = something moved, 2 = the page could not be read."""
import json, sys, urllib.request
from pathlib import Path
URL = "https://www.skyscrapercenter.com/city/kuala-lumpur"
HOMES = {"residential", "serviced apartments", "SOHO"}
try:
    page = Path(sys.argv[1]).read_text("utf-8", "replace") if len(sys.argv) > 1 else urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read().decode("utf-8", "replace")
    rows = json.JSONDecoder().raw_decode(page.split("let buildings = ", 1)[1])[0]
    done = [b for b in rows if b["status"] == "COM" and float(b["height_architecture"] or 0) >= 150 and int(b["completed"] or 0)]
    assert len(done) > 150, f"only {len(done)} towers on the page"
except Exception as e:
    print("PAGE NOT READ:", type(e).__name__, e); sys.exit(2)


def side(b):
    use = {b[f"main_use_0{i}"] for i in range(1, 6)} - {None, "", "retail"}   # homes with shops are homes
    return 0 if use and use <= HOMES else 2 if use & HOMES else 1             # homes, offices + hotels, mixed


old = json.loads((Path(__file__).parent / "counts.json").read_text())
new = {y: [sum(side(b) == s and int(b["completed"]) <= int(y) for b in done) for s in range(3)] for y in old}
last = max(old); moved = {y: (old[y], new[y]) for y in old if old[y] != new[y]}; late = sorted(b["name_intl"] for b in done if int(b["completed"]) > int(last))
print("video says: homes %d, offices + hotels %d, mixed %d, since 2000: %d" % (*old[last], sum(old[last]) - sum(old["1999"])))
print("page says:  homes %d, offices + hotels %d, mixed %d, since 2000: %d" % (*new[last], sum(new[last]) - sum(new["1999"])))
print("finished after", last + ":", late or "none", "| page data last changed", max(str(b["date_update"]) for b in rows)[:10])
print("MOVED (year: video, page):" if moved else "SAME: every year matches", moved or "")
sys.exit(1 if moved or late else 0)
