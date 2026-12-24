"""Cuts the museum photos (see CREDITS.md) and prints them, with a drawn tyre and rubber trees, as newsprint cut-outs.
Run: python3 prep7.py <folder with coat.png bowler.png topper.png (900 px wide) and car.png (1400 px wide)> <assets/img>. Reuses prep.py from ../your-floor-your-interest."""
import sys, json, os
import cv2, numpy as np
IN, OUT = sys.argv[1] + "/", sys.argv[2]
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../your-floor-your-interest/tools/props"))
sys.argv = ["prep", OUT]
from prep import tone, halftone, ramp, paperize, save, rs, KEEP
rd = lambda n: cv2.imread(IN + n + ".png").astype(np.float32)[..., ::-1] / 255
lum = lambda c: c @ np.array([.3, .59, .11], np.float32)
soft = lambda m, s=1.1: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
BW = ["#141517", "#6f6c66", "#f3ecdc"]; TEAL = ["#0c1a1c", "#1d5c60", "#4f9f99", "#cfe6dc"]; RED = ["#1f0c08", "#8f2412", "#e4512b", "#f7b295"]
GOLD = ["#3a2607", "#b87a10", "#f0b22f", "#fdeebd"]; LEAF = ["#0d2015", "#275c30", "#5c9a4a", "#c3dc9c"]; BARK = ["#2a2018", "#7d6a55", "#c9b79a", "#f1e7d2"]
meta = {}

def biggest(m, holes=4000):
    n, l, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); m = (l == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(1 - m)
    for i in range(1, n):
        if st[i, 4] < holes: m[l == i] = 1
    return m

def out(name, g, a, cols, k=1., cell=6, mix=.5, piv=None, L=0, **kw):
    g, a = rs(g, k), rs(a, k); ys, xs = np.where(a > .02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    col = ramp(halftone(g[y0:y1, x0:x1], cell, mix), cols) if isinstance(cols, list) else cols(g[y0:y1, x0:x1], (y0, y1, x0, x1))
    r, A = paperize(col, a[y0:y1, x0:x1], **kw); Y, X = np.where(A > .004); save(name, r, A)
    if piv: ox, oy = x0 - 46 + X.min(), y0 - 46 + Y.min(); meta[name] = dict(w=int(X.max() + 1 - X.min()), h=int(Y.max() + 1 - Y.min()), px=round(piv[0] * k - ox), py=round(piv[1] * k - oy), len=round(L * k))

# the coat: body and two sleeves, printed twice (teal for Bunge, red for Grisar)
c = rd("coat"); g = lum(c); al = soft(biggest(cv2.morphologyEx((g < .42).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5)))))
def poly(p): q = np.zeros(al.shape, np.uint8); cv2.fillPoly(q, [np.array(p, np.int32)], 1); return al * soft(q, 1)
def sleeve(name, p, pivot, cuff, cols):
    a = poly(p); dx, dy = cuff[0] - pivot[0], cuff[1] - pivot[1]; D = 1500; M = cv2.getRotationMatrix2D(pivot, -np.degrees(np.arctan2(dx, dy)), 1); M[:, 2] += [D / 2 - pivot[0], 300 - pivot[1]]
    f = lambda z: cv2.warpAffine(z, M, (D, D + 300), flags=cv2.INTER_LINEAR); out(name, f(gt), f(a), cols, .8, piv=(D / 2, 300), L=np.hypot(dx, dy))
gt = tone(g, .03, .42, .72)
for tag, cols in (("t", TEAL), ("r", RED)):
    sleeve(f"tail{tag}_l", [(285, 60), (300, 150), (292, 215), (258, 275), (226, 335), (200, 400), (130, 510), (0, 510), (0, 60)], (258, 125), (82, 482), cols)
    sleeve(f"tail{tag}_r", [(655, 60), (638, 130), (638, 205), (652, 262), (668, 325), (700, 400), (765, 520), (899, 520), (899, 60)], (676, 125), (814, 492), cols)
    out(f"tail{tag}_b", gt, poly([(283, 40), (400, 0), (545, 0), (660, 50), (640, 130), (640, 205), (654, 262), (670, 330), (700, 600), (700, 749), (160, 749), (160, 600), (204, 420), (222, 338), (256, 275), (290, 215), (298, 150)]), cols, .8, piv=(0, 0))

# hats
c = rd("bowler"); g = lum(c); m = np.zeros(g.shape, np.uint8); m[:480] = (g < .19)[:480]; m = biggest(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7)))); out("bowler", tone(g, .0, .2, .6), soft(m), BW, .5, cell=5.5)
c = rd("topper"); g = lum(c); m = np.zeros(g.shape, np.uint8); m[:600] = ((c[..., 0] - c[..., 2] > .035) & (g > .3))[:600]; m = biggest(cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15))), cv2.MORPH_OPEN, np.ones((7, 7))), 30000); out("topper", tone(g, .35, .98, 1.2), soft(m), GOLD, .52, cell=5.5)

# the car, and its two near wheels on their own so that they turn
g = lum(rd("car")); H, W = g.shape; m = np.zeros((H, W), np.uint8)
cv2.fillPoly(m, [np.array([(430, 135), (570, 100), (745, 102), (870, 138), (940, 182), (905, 238), (768, 425), (765, 450), (800, 478), (900, 565), (935, 602), (950, 545), (962, 490), (985, 462), (1030, 447), (1010, 520), (1006, 640), (1040, 760), (860, 845), (660, 842), (620, 870), (560, 877), (500, 862), (300, 800), (240, 725), (240, 640), (242, 575), (290, 548), (400, 540), (512, 543), (480, 510), (460, 460), (462, 400), (448, 180)], np.int32)], 1)
RW, FW = ((353, 798), (170, 181)), ((1033, 832), (179, 179))
for (cc, r) in (RW, FW, ((1105, 741), (139, 141))): cv2.ellipse(m, cc, r, 0, 0, 360, 1, -1)
gt = tone(g, .06, .95, 1.15); out("car", gt, soft(m), BW, .8, cell=5.5, mix=.42, piv=(0, 0))
for n, (cc, r) in (("wheel_r", RW), ("wheel_f", FW)):
    q = np.zeros((H, W), np.uint8); cv2.ellipse(q, cc, r, 0, 0, 360, 1, -1); out(n, gt, soft(q), BW, .8, cell=5.5, mix=.42, rim=0, sh=(0, 0, 1, 0), piv=cc)

# drawn: a tyre with a hole, a rubber tree, a trunk to tap
rg = np.random.default_rng(7); N = 700; y, x = np.mgrid[0:N, 0:N].astype(np.float32); x -= N / 2; y -= N / 2; r = np.hypot(x, y) / (N / 2 - 20); th = np.arctan2(y, x)
g = np.where(r > .83, .14 + .22 * (np.sin(th * 36 + np.where(r > .92, 1.6, 0)) > .15), .24 + .3 * np.exp(-((r - .73) / .05) ** 2) * (.5 + .5 * np.cos(th + 2.3)) + .12 * (np.abs(r - .8) < .008)).astype(np.float32); g = np.where(r < .635, .75, g)
out("tyre", cv2.GaussianBlur(g, (0, 0), 1.2), soft((r < 1) & (r > .6)), BW, .5, cell=5, mix=.45, rim=7)
def trunk(w, h, seed):
    q = np.random.default_rng(seed); u = np.linspace(-1, 1, w, dtype=np.float32)[None]; n = cv2.GaussianBlur(q.standard_normal((h, w)).astype(np.float32), (0, 0), sigmaX=2.2, sigmaY=16); n /= n.std(); b = cv2.GaussianBlur(q.standard_normal((h, w)).astype(np.float32), (0, 0), 26); b /= b.std()
    return np.clip(.72 - .42 * u ** 2 - .16 * u + n * .07 + b * .09, 0, 1)
w, h = 520, 1500; g = trunk(w, h, 3); ed = lambda s: 26 + 12 * np.sin(np.arange(h) / 90 + s) + 7 * np.sin(np.arange(h) / 31 + s * 2); m = np.zeros((h, w), np.uint8)
for i, (a, b) in enumerate(zip(ed(0), ed(2.1))): m[i, int(a):w - int(b)] = 1
out("trunk", g, soft(m), BARK, 1., cell=6.5, mix=.45)
for n in range(3):
    q = np.random.default_rng(20 + n); w, h = 520, 860; m1 = np.zeros((h, w), np.uint8); cv2.fillPoly(m1, [np.array([(238, 300), (282, 300), (292, h - 20), (226, h - 20)], np.int32)], 1); cv2.line(m1, (262, 470), (170, 320), 1, 20); cv2.line(m1, (262, 430), (352, 300), 1, 18)
    m2 = np.zeros((h, w), np.uint8); L = np.full((h, w), .3, np.float32)
    for _ in range(34):
        a, d = q.uniform(0, 6.283), q.uniform(0, 1) ** .6; cx, cy, rr = int(260 + 172 * d * np.cos(a)), int(235 + 150 * d * np.sin(a)), int(q.uniform(38, 62)); cv2.circle(m2, (cx, cy), rr, 1, -1); cv2.circle(L, (cx, cy), rr, float(np.clip(.62 - (cy - 100) / 520 + q.uniform(-.12, .12), .12, .9)), -1)
    L = np.clip(cv2.GaussianBlur(L, (0, 0), 3) + cv2.GaussianBlur(q.standard_normal((h, w)).astype(np.float32), (0, 0), 3) * .5, 0, 1); gg = np.where(m2 > 0, L, cv2.resize(trunk(80, h, 5), (w, h)))
    cols = lambda z, b, m2=m2: (lambda t, k: ramp(t, LEAF) * k[..., None] + ramp(t, BARK) * (1 - k[..., None]))(halftone(z, 5.5, .45), soft(m2, .8)[b[0]:b[1], b[2]:b[3]])
    out(f"tree{n}", gg, soft(np.maximum(m1, m2)), cols, 1.)
json.dump(meta, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "dolls.json"), "w"), indent=1); [print(k, v) for k, v in meta.items()]
