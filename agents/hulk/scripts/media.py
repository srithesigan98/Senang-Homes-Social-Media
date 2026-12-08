"""Upload posters/videos to the public Cloudflare R2 bucket that Meta, Threads and Buffer fetch from.

The code repo (srithesigan98/Senang-Homes-Social-Media) is private, so raw.githubusercontent links
can't be fetched by those APIs. make_poster.public_url() calls upload() before handing out a URL;
files are keyed by file name, so the public URL is poster.public_base_url + "/" + name.

    python media.py FILE...     # upload by hand and print each public URL
"""
from __future__ import annotations

import mimetypes
import os
import sys
from pathlib import Path

BUCKET = "senang-homes-media"
ENDPOINT = "https://c41e3e79d5f1ada4d9f6727addbc4c79.r2.cloudflarestorage.com"
_client = None


def upload(path: Path) -> None:
    global _client
    if _client is None:
        import boto3  # only the posting paths need it
        _client = boto3.client("s3", endpoint_url=ENDPOINT, region_name="auto",
                               aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
                               aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"])
    content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    _client.upload_file(str(path), BUCKET, path.name, ExtraArgs={"ContentType": content_type})


if __name__ == "__main__":
    from dotenv import load_dotenv

    import common
    load_dotenv(common.HERE / ".env")
    base = common.load_config("senang-homes")["poster"]["public_base_url"].rstrip("/")
    for arg in sys.argv[1:]:
        upload(Path(arg))
        print(f"{base}/{Path(arg).name}")
