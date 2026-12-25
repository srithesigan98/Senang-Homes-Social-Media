#!/usr/bin/env python3
"""Prints the drawn cut-outs like newsprint: dots in the shading, paper fibre, and a hand-cut white edge with room for it.
Usage: print.py <png folder> <out folder> [tower picture, cropped]"""
import sys, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
S, O = Path(sys.argv[1]), Path(sys.argv[2]); PAPER = np.array([0xec, 0xf6, 0xfb], np.float32) / 255  # BGR
def fibre(h, w, seed):
    g = np.random.default_rng(seed); f = lambda sx, sy: (lambda z: z / z.std())(cv2.GaussianBlur(g.standard_normal((h, w)).astype(np.float32), (0, 0), sigmaX=sx, sigmaY=sy))
    return f(1.1, 1.1) * .020 + f(5, .7) * .016 + f(6, 6) * .010
def dots(v, cell, k=2.4, ang=45):
    h, w = v.shape; y, x = np.mgrid[0:h, 0:w].astype(np.float32); a = np.radians(ang); u = (x * np.cos(a) + y * np.sin(a)) * np.pi * 2 / cell; q = (-x * np.sin(a) + y * np.cos(a)) * np.pi * 2 / cell
    s = (np.cos(u) + np.cos(q)) / 4 + .5; return np.clip((v - (1 - s)) * k + .5, 0, 1)
def newsprint(c, cell, mix):
    v = c.max(2); d = dots(np.clip(v, .03, .97) ** 1.15, cell); nv = v * (1 - mix) + mix * (.16 + .84 * d) * np.maximum(v, .55); return np.clip(c / np.maximum(v, 1e-3)[..., None] * nv[..., None], 0, 1)
def edge(c, a, rim, facet, pad):
    h, w = a.shape; A = np.zeros((h + 2 * pad, w + 2 * pad), np.float32); A[pad:-pad, pad:-pad] = a; C = np.ones((*A.shape, 3), np.float32) * PAPER; C[pad:-pad, pad:-pad] = c * a[..., None] + PAPER * (1 - a[..., None])
    m = cv2.dilate((A > .4).astype(np.uint8), cv2.getStructuringElement(2, (2 * rim + 1,) * 2)); cs, hi = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); M = np.zeros_like(m)
    for q, H in sorted(zip(cs, hi[0]), key=lambda z: z[1][3] >= 0):  # outlines first, then the holes
        if cv2.contourArea(q) > 200: cv2.fillPoly(M, [cv2.approxPolyDP(q, facet, True)], 0 if H[3] >= 0 else 1)
    return C, np.maximum(cv2.GaussianBlur(M.astype(np.float32), (0, 0), .8), A)
# name: dot size, dot strength, white edge
BAN = "ban_ready ban_bored ban_scream ban_cling ban_fly ban_bare ban_wool ban_wink ban_look helmet".split(); PEOPLE = "nurse agent agent_oops p_milk p_tea p_egg p_fish car0 car1 car2 car3 bus truck pine flag sofa lamp".split()
JOBS = {n: (7, .26, 10) for n in BAN} | {n: (7, .32, 9) for n in PEOPLE} | {n: (7, .16, 8) for n in ("st_honk", "st_fwoop", "st_plop")} | {"glint": (9, .06, 3), "fan": (8, .2, 9), "blade": (8, .2, 9)} | {n: (8, .16, 10) for n in ("sjuk", "lobby")}
def run(n):
    cell, mix, rim = JOBS[n]; p = cv2.imread(str(S / f"{n}.png"), -1).astype(np.float32) / 255; c, a = p[..., :3], p[..., 3] if p.shape[2] == 4 else np.ones(p.shape[:2], np.float32); c = newsprint(c, cell, mix)
    if rim: c, a = edge(c, a, rim, 3, 14)
    c = np.clip(c * (1 + fibre(*a.shape, sum(map(ord, n)))[..., None]), 0, 1); out = (c * 255 + .5).astype(np.uint8)
    if rim: out = np.dstack([out, (np.clip(a, 0, 1) * 255).astype(np.uint8)])
    cv2.imwrite(str(O / f"{n}.webp"), out, [cv2.IMWRITE_WEBP_QUALITY, 88]); return n, out.shape
with ThreadPoolExecutor(4) as ex: print(*ex.map(run, JOBS), sep="\n")
def photo(src, box, width, name, mix, border):  # printed with fine dots and a white border
    p = cv2.imread(src).astype(np.float32) / 255; x0, y0, x1, y1 = box or (0, 0, p.shape[1], p.shape[0]); p = p[y0:y1, x0:x1]; p = cv2.resize(p, (width, round(width * p.shape[0] / p.shape[1])), interpolation=cv2.INTER_AREA)
    p = newsprint(np.clip((p - .02) * 1.05, 0, 1), 5, mix); b = border; q = np.ones((p.shape[0] + 2 * b, p.shape[1] + 2 * b, 3), np.float32) * PAPER; q[b:-b, b:-b] = p
    cv2.imwrite(str(O / f"{name}.webp"), (np.clip(q * (1 + fibre(*q.shape[:2], 5)[..., None]), 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); print(name, q.shape)
if len(sys.argv) > 3: photo(sys.argv[3], (150, 0, 1150, 1400), 820, "photo", .1, 26)
