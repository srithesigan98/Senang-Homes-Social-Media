#!/usr/bin/env python3
"""Rendered frames -> assets/video/model.mp4. The gap behind the interiors repeats the last frame before it. Usage: encode_model.py <frames dir>"""
import subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parent.parent; D = Path(sys.argv[1]).resolve(); L = []; last = None
for i in range(825):
    f = D / f'f{i:04d}.jpg'; last = f if f.exists() else last; L.append(last)
with tempfile.TemporaryDirectory() as t:
    for i, f in enumerate(L): (Path(t) / f'{i:04d}.jpg').symlink_to(f)
    (R / 'assets/video').mkdir(exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{t}/%04d.jpg', '-vf', "format=gbrp10le,deband=1thr=0.02:2thr=0.02:3thr=0.02:range=22:blur=1,curves=r='0/0 .35/.335 .9/.944 1/1':g='0/0 .35/.335 .888/.922 1/1':b='0/0 .35/.328 .85/.872 1/1',noise=alls=5:allf=t,scale=out_range=tv:out_color_matrix=bt709:sws_dither=ed", '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-g', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', str(R / 'assets/video/model.mp4')], check=True)
print('missing', sum(not (D / f'f{i:04d}.jpg').exists() for i in list(range(468)) + list(range(681, 825))))
