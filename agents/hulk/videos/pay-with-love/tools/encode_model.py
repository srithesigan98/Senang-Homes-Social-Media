#!/usr/bin/env python3
"""Rendered frames -> assets/video/model.mp4. Usage: encode_model.py <frames dir>"""
import subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent; D = Path(sys.argv[1]).resolve(); N = 1095
miss = [i for i in range(N) if not (D / f'f{i:04d}.jpg').exists()]; assert not miss, f'missing {len(miss)}: {miss[:9]}'
(R / 'assets/video').mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{D}/f%04d.jpg', '-frames:v', str(N), '-vf', 'format=gbrp10le,deband=1thr=0.02:2thr=0.02:3thr=0.02:range=22:blur=1,noise=alls=4:allf=t,scale=out_range=tv:out_color_matrix=bt709:sws_dither=ed', '-c:v', 'libx264', '-preset', 'medium', '-crf', '13', '-g', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', str(R / 'assets/video/model.mp4')], check=True)
print('ok')
