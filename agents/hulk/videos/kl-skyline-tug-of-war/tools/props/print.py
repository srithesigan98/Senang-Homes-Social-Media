"""Prints the props as newsprint dots with a scissor edge and a shadow, and cuts the clothes into paper-doll parts.
Usage: print.py <folder with the PNGs from shoot.cjs and flat.cjs>. The halftone and paper edge come from the floor video's prep.py."""
import json, sys
from pathlib import Path
V = Path(__file__).resolve().parents[3]; N = Path(__file__).resolve().parents[2]; SRC = sys.argv[1]
sys.path.insert(0, str(V / "your-floor-your-interest/tools/props")); sys.argv = ["", str(N / "assets/img")]
import prep; from prep import *
prep.S = SRC + "/"
DY = dict(red=['#1a0f0c', '#8f2412', '#e4512b', '#f9a184'], must=['#2a1c07', '#b87a10', '#f0b22f', '#fbd873'], teal=['#0c1a1c', '#1d5c60', '#3f9c98', '#8fc9c0'], blue=['#0b1630', '#1f4486', '#3b6fb5', '#b4cdee'])
HUE = dict(red=lambda h: (h < 17) | (h > 335), must=lambda h: (h >= 17) & (h < 70), teal=lambda h: (h >= 160) & (h < 200), blue=lambda h: (h >= 200) & (h < 265))
meta = json.loads((V / "not-yours-yet/tools/props/dolls.json").read_text())
def ink(c, cell, mix, lo=.05, hi=1., gam=1.1, vk=1.):
    hsv = cv2.cvtColor(c.astype(np.float32), cv2.COLOR_RGB2HSV); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]; w = np.clip((s - .24) / .16, 0, 1)
    o = ramp(halftone(tone(g_(c), lo, hi, gam), cell, mix), BW); t = halftone(np.clip(v * vk * (1 - .45 * np.clip((.62 - s) / .5, 0, 1)) + .3 * np.clip((.62 - s) / .5, 0, 1), 0, 1), cell, mix)
    for q, f in HUE.items(): m = cv2.GaussianBlur((f(h) * w).astype(np.float32), (0, 0), .8)[..., None]; o = o * (1 - m) + ramp(t, DY[q]) * m
    return o
def prop(n, out, k, cell=5.5, mix=.45, pivot=None, ln=0, vk=1., **kw):
    c, a = rd(n); c, a = rs(c, k), rs(a, k); o = ink(c, cell, mix, vk=vk); ys, xs = np.where(a > .02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    done(out, *paperize(o[y0:y1, x0:x1], a[y0:y1, x0:x1], **kw), x0, y0, k, pivot, ln)
def done(out, r, A, x0, y0, k, pivot, ln):
    Y, X = np.where(A > .004); save(out, r, A); ox, oy = x0 - 46 + X.min(), y0 - 46 + Y.min()
    m = meta[out] = dict(w=int(X.max() + 1 - X.min()), h=int(Y.max() + 1 - Y.min()))
    if pivot: m.update(px=round(pivot[0] * k - ox), py=round(pivot[1] * k - oy), len=round(ln * k))
# heads
for n, k, vk in (("brief", .62, .7), ("briefo", .62, .7), ("bell", .62, 1), ("cook", .62, .9), ("cooko", .62, .9), ("sofa", .74, .8)): prop(n, n, k, vk=vk)
# the suit: display size x 2.4
for s in "lr": prop("suit_" + s, "suit_" + s, .42, pivot=(67 * 2.4, 40 * 2.4), ln=350 * 2.4)
prop("suit_b", "suit_b", .42)
# towers: small ones for counting, big ones for the skyline; the window view gets a real-looking one
for n in ("oa", "ob", "ho", "ha", "hb", "b1", "b2", "b3", "mx"):
    prop("u_" + n, "u_" + n, .3, 3.2, .22, rim=3, facet=1, sh=(3, 4, 3, .32)); prop("t_" + n, "t_" + n, .6, 5.5, .42, rim=7)
c, a = rd("rope"); done("rope", *paperize(ramp(halftone(tone(g_(c), .12, .92), 5, .3), ['#3a2411', '#8f6636', '#dcb981', '#fbf0d6']), a, rim=0, sh=(0, 9, 6, .34)), 0, 0, 1, None, 0)
prop("tower", "tower", .78, 5.5, .4, rim=8)
# printed clothes from earlier videos: a red jacket cut into parts, and the stage coat re-inked in blue
def parts(src, out, polys):
    a = cv2.imread(str(src), -1).astype(np.float32) / 255; c, al = a[..., 2::-1].copy(), a[..., 3]
    fg = cv2.erode((al > .95).astype(np.uint8), cv2.getStructuringElement(2, (23, 23)))  # without the old paper edge and shadow
    for s, poly, pv, cuff in polys:
        q = np.zeros(al.shape, np.uint8); cv2.fillPoly(q, [np.array(poly, np.int32)], 1); m = cv2.GaussianBlur((q & fg).astype(np.float32), (0, 0), .8); cc, L, p = c, 0, None
        if pv:
            d = (cuff[0] - pv[0], cuff[1] - pv[1]); L = float(np.hypot(*d)); M = cv2.getRotationMatrix2D(pv, -np.degrees(np.arctan2(*d)), 1); M[:, 2] += [500 - pv[0], 200 - pv[1]]; p = (500, 200)
            cc, m = cv2.warpAffine(c, M, (1000, 900), borderMode=cv2.BORDER_REPLICATE), cv2.warpAffine(m, M, (1000, 900))
        ys, xs = np.where(m > .02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; done(f"{out}_{s}", *paperize(cc[y0:y1, x0:x1], m[y0:y1, x0:x1]), x0, y0, 1, p, L)
parts(V / "rm600k-biggest-area/assets/img/denim.webp", "jean", [
    ("l", [(268, 66), (287, 110), (285, 195), (257, 240), (236, 352), (205, 380), (130, 540), (0, 480), (140, 190), (225, 80)], (252, 135), (75, 490)),
    ("r", [(552, 66), (552, 110), (562, 190), (584, 235), (602, 372), (622, 400), (680, 545), (819, 480), (680, 190), (600, 80)], (580, 135), (732, 495)),
    ("b", [(262, 66), (330, 0), (490, 0), (570, 66), (566, 190), (590, 240), (606, 380), (606, 480), (225, 480), (228, 380), (256, 240), (282, 195), (268, 110)], None, None)])
for s in "blr":
    a = cv2.imread(str(V / f"not-yours-yet/assets/img/frock_{s}.webp"), -1); c = a[..., 2::-1].astype(np.float32) / 255; hsv = cv2.cvtColor(c, cv2.COLOR_RGB2HSV); h, S_, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    m = cv2.GaussianBlur((((h < 27) | (h > 335)) & (S_ > .3)).astype(np.float32), (0, 0), .7)[..., None]; o = c * (1 - m) + ramp(np.clip(v * 1.02, 0, 1), DY["blue"]) * m
    cv2.imwrite(f"{prep.O}porter_{s}.webp", np.dstack([(o[..., ::-1] * 255).astype(np.uint8), a[..., 3]]), [cv2.IMWRITE_WEBP_QUALITY, 88]); meta["porter_" + s] = meta["frock_" + s]
(N / "tools/props/dolls.json").write_text(json.dumps(meta, indent=1))
