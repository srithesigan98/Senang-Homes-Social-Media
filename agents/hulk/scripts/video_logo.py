"""Put the Senang Homes logo top right on a finished video or cover (owner rule, 2026-12-23: every video).

  python video_logo.py IN.mp4 OUT.mp4 --theme dark            # light logo, for dark backgrounds
  python video_logo.py IN.png OUT.png --theme light           # brand logo, for cream backgrounds
  python video_logo.py IN.mp4 OUT.mp4 --theme plate --y 199   # busy or coloured picture: logo on a cream plate
  --cover-frames N           the first N frames are the dark cover: they get the light logo
  --swap-header Y,H,LX,LW,RX,RW   the clip has its own header row (text logo left, label right):
                             clear both and move the label to the left, so the logo has the right side
Look at the result: the logo must not touch any text. Audio is copied untouched.
"""
import argparse
import subprocess
from pathlib import Path

BRAND = Path(__file__).resolve().parent.parent / "profiles/senang-homes/brand/png"
W, H, X = 320, 64, 714   # logo size (5:1, never stretched) and left edge on a 1080x1920 frame


def build(theme: str, y: int, cover: int, header: str | None, video: bool) -> tuple[list[str], str]:
    main = "horizontal-reverse@2x.png" if theme == "dark" else "horizontal-primary@2x.png"
    x = X
    fit = f"scale={W}:{H}:flags=lanczos" + (":out_color_matrix=bt709,format=yuva420p" if video else "")
    g, v = [], "0:v"
    after = f":enable='gte(n,{cover})'" if cover else ""
    if header:
        hy, hh, lx, lw, rx, rw = (int(n) for n in header.split(","))
        gap, need = lx + lw, max(lw, rw)
        assert gap + need <= rx, "no clean strip between the two header texts to cover them with"
        g.append("[0:v]split=4[base][p1][p2][lab]")
        g.append(f"[p1]crop={lw}:{hh}:{gap}:{hy}[c1];[p2]crop={rw}:{hh}:{gap}:{hy}[c2];[lab]crop={rw}:{hh}:{rx}:{hy}[l]")
        g.append(f"[base][c1]overlay={lx}:{hy}{after}[h1];[h1][c2]overlay={rx}:{hy}{after}[h2];[h2][l]overlay={lx}:{hy}{after}[h3]")
        v = "h3"
    if theme == "plate":
        g.append(f"[{v}]drawbox=x={x}:y={y - 1}:w={W - 4}:h={H + 2}:color=0xFBF7EE:t=fill{after}[pl]")
        v = "pl"
    g.append(f"[1:v]{fit}[logo];[{v}][logo]overlay={x}:{y}:format=auto{after}[o1]")
    v, inputs = "o1", ["-i", str(BRAND / main)]
    if cover:
        inputs += ["-i", str(BRAND / "horizontal-reverse@2x.png")]
        g.append(f"[2:v]{fit}[dark];[o1][dark]overlay={x}:{y}:format=auto:enable='lt(n,{cover})'[o2]")
        v = "o2"
    return inputs, ";".join(g) + f";[{v}]"


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("src"); p.add_argument("out")
    p.add_argument("--theme", choices=["dark", "light", "plate"], required=True)
    p.add_argument("--y", type=int, default=132)
    p.add_argument("--cover-frames", type=int, default=0)
    p.add_argument("--swap-header")
    a = p.parse_args()
    assert Path(a.src).resolve() != Path(a.out).resolve(), "write to a new file, then replace the old one"
    inputs, graph = build(a.theme, a.y, a.cover_frames, a.swap_header, not a.out.endswith(".png"))
    if a.out.endswith(".png"):
        tail = ["-filter_complex", graph + "format=rgb24[out]", "-map", "[out]", "-frames:v", "1"]
    else:
        tail = ["-filter_complex", graph + "format=yuv420p[out]", "-map", "[out]", "-map", "0:a?", "-c:a", "copy",
                "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-maxrate", "10M", "-bufsize", "20M",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.src, *inputs, *tail, a.out], check=True)


if __name__ == "__main__":
    main()
