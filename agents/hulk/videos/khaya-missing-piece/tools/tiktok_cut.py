"""TikTok cut of The Missing Piece: the price-per-sq-ft scene (15.5-22.4 s) taken out, picture and sound.

TikTok rule: no price claims about a real project. Both ends of the scene are hard cuts, so the picture joins
cleanly; the sound is remixed from the sources in index.html so the music runs on without a jump.
  python tools/tiktok_cut.py     (needs renders/khaya.mp4, the full render; numpy, ffmpeg)
Writes scripts/posters/senang-homes-video-khaya-missing-piece-tiktok.mp4, logo top right included.
"""
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS = ROOT.parent.parent / "scripts"
OUT = SCRIPTS / "posters/senang-homes-video-khaya-missing-piece-tiktok.mp4"
FPS, SR, CUT_IN, CUT_OUT, END = 30, 48000, 465, 672, 1140   # frames CUT_IN..CUT_OUT-1 go
GONE = (CUT_OUT - CUT_IN) / FPS
DROP = {"vo05", "fx15", "fx16", "fx17", "fx18"}             # the price line and its own effects
LENGTH = END / FPS - GONE


def mix() -> np.ndarray:
    out = np.zeros((round(LENGTH * SR), 2))
    for tag in re.findall(r"<audio [^>]+>", (ROOT / "index.html").read_text()):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
        if a["id"] in DROP:
            continue
        start, dur = float(a["data-start"]), float(a["data-duration"])
        if a["id"] == "bgm":
            dur = LENGTH
        elif start > CUT_IN / FPS:
            start -= GONE
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT / a["src"], "-t", str(dur), "-ac", "2", "-ar", str(SR),
                              "-f", "f32le", "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, "<f4").reshape(-1, 2) * float(a["data-volume"])
        for key, sl in (("data-fade-in", slice(None)), ("data-fade-out", slice(None, None, -1))):
            n = round(float(a.get(key, 0)) * SR)
            if n:
                x = x.copy(); x[sl][:n] *= np.linspace(0, 1, n)[:, None]
        i = round(start * SR); x = x[:len(out) - i]
        out[i:i + len(x)] += x
    return out


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        wav, cut = Path(tmp) / "mix.f32", Path(tmp) / "cut.mp4"
        mix().astype("<f4").tofile(wav)
        raw = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(wav)]
        log = subprocess.run(["ffmpeg", "-hide_banner", *raw, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
        gain = -14.3 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ROOT / "renders/khaya.mp4"), *raw, "-filter_complex",
                        f"[0:v]select='lt(n,{CUT_IN})+gte(n,{CUT_OUT})',setpts=N/{FPS}/TB[v];"
                        f"[1:a]volume={gain:.2f}dB,alimiter=limit=0.76:attack=4:release=60:level=false,aresample={SR}[a]",
                        "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "12",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", str(cut)], check=True)
        subprocess.run(["python3", str(SCRIPTS / "video_logo.py"), str(cut), str(OUT), "--theme", "plate", "--y", "199"], check=True)


if __name__ == "__main__":
    main()
