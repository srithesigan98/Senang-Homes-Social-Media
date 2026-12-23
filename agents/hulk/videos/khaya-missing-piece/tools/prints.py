#!/usr/bin/env python3
"""Turn the developer's Khaya photos into paper prints for the collage (assets/img)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
R = Path(__file__).resolve().parent.parent
SRC = R.parent.parent / "profiles/senang-homes/campaigns/khaya"
OUT = R / "assets/img"; OUT.mkdir(exist_ok=True)

def hexrgb(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)

def halftone(gray, cell, ang=0.5):
    h, w = gray.shape
    y, x = np.mgrid[0:h, 0:w]
    u = (x*np.cos(ang)+y*np.sin(ang))*np.pi/cell; v = (-x*np.sin(ang)+y*np.cos(ang))*np.pi/cell
    thr = (np.cos(u)*np.cos(v)+1)/2
    return np.clip((thr-gray)*5+.5, 0, 1)   # 1 = ink

# 1. The view, as a two-ink halftone on sunset paper. Portrait 1.5 : 3.9 = the missing piece.
im = Image.open(SRC/"view.jpg").convert("L").crop((215, 470, 765, 985)).resize((1100, 1030), Image.LANCZOS)
g = np.asarray(im, float)/255
g = np.clip((g-.16)/(.66-.16), 0, 1)
W, H = 1100, 2860
G = np.ones((H, W)); y0 = H-1030-180
fade = np.clip(np.arange(1030)/260, 0, 1)[:, None]
G[y0:y0+1030] = 1-(1-g)*fade
G[y0+1030:] = np.linspace(.35, .05, H-y0-1030)[:, None]
ink = halftone(G*.96+.03, 11)
t = np.clip(np.linspace(0, 1.35, H), 0, 1)[:, None, None]
sky = hexrgb("#3F97A6")*(1-t)+hexrgb("#F6D9A2")*t
yy, xx = np.mgrid[0:H, 0:W]
sun = ((xx-700)**2+(yy-1330)**2 < 250**2)[..., None]
paper = np.where(sun, hexrgb("#F26B43"), sky)
out = paper*(1-ink[..., None])+hexrgb("#183E35")*ink[..., None]
Image.fromarray(out.astype("uint8")).resize((733, 1906), Image.LANCZOS).save(OUT/"view-print.jpg", quality=90)

# 2. The developer's own render of the tower, as a photo print.
im = Image.open(SRC/"tower.jpg").convert("RGB").crop((205, 20, 645, 640)).resize((880, 1240), Image.LANCZOS)
im.filter(ImageFilter.UnsharpMask(2, 60, 2)).save(OUT/"tower-print.jpg", quality=88)

# 3. Terrace render, colour print with a light press grain.
im = Image.open(SRC/"terrace.jpg").convert("RGB").resize((2078, 1168), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 70, 2))
im = ImageEnhance.Color(im).enhance(1.25); a = np.asarray(im, float)
n = np.random.default_rng(7).normal(0, 6, a.shape[:2])[..., None]
Image.fromarray(np.clip(a+n, 0, 255).astype("uint8")).save(OUT/"terrace-print.jpg", quality=88)
