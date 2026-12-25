#!/usr/bin/env python3
"""Outlines of the roof sign from the Shrikhand font -> assets/lib/sign.json. Usage: sign.py"""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
R = Path(__file__).resolve().parent.parent; f = TTFont(R / 'assets/fonts/shrikhand-latin-400-normal.woff2'); gs = f.getGlyphSet(); cm = f.getBestCmap(); K = 1.5 / f['head'].unitsPerEm; TEXT = 'Sayang'
def loops(g):
    pen = DecomposingRecordingPen(gs); gs[g].draw(pen); out, cur = [], []
    for op, a in pen.value:
        if op == 'moveTo': cur = [a[0]]
        elif op == 'lineTo': cur.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a); p0 = cur[-1]
            for i, c in enumerate(pts[:-1]):
                e = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                for s in range(1, 7): t = s / 6; cur.append(tuple((1 - t) ** 2 * p0[k] + 2 * t * (1 - t) * c[k] + t * t * e[k] for k in (0, 1)))
                p0 = e
        elif op == 'curveTo':
            p0 = cur[-1]; c1, c2, e = a
            for s in range(1, 9): t = s / 8; cur.append(tuple((1 - t) ** 3 * p0[k] + 3 * t * (1 - t) ** 2 * c1[k] + 3 * t * t * (1 - t) * c2[k] + t ** 3 * e[k] for k in (0, 1)))
        elif op in ('closePath', 'endPath'): out.append(cur[:-1] if cur[0] == cur[-1] else cur)
    return out
area = lambda p: sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2
def inside(q, p):
    c = False
    for i in range(len(p)):
        (x1, y1), (x2, y2) = p[i], p[i - 1]
        if (y1 > q[1]) != (y2 > q[1]) and q[0] < (x2 - x1) * (q[1] - y1) / (y2 - y1) + x1: c = not c
    return c
w = [f['hmtx'][cm[ord(c)]][0] + 60 for c in TEXT]; x = -sum(w) / 2; out = []
for c, a in zip(TEXT, w):
    L = sorted(loops(cm[ord(c)]), key=lambda p: -abs(area(p))); sh = []
    for p in L:
        host = next((s for s in sh if inside(p[0], s['raw'])), None)
        q = [[round(u * K, 4), round(v * K, 4)] for u, v in p]
        if host and area(p) * area(host['raw']) < 0: host['h'].append(q)
        else: sh.append({'raw': p, 'o': q, 'h': []})
    out.append({'x': round(x * K, 3), 'sh': [{'o': s['o'], 'h': s['h']} for s in sh]}); x += a
(R / 'assets/lib/sign.json').write_text(json.dumps(out)); print('width', round(sum(w) * K, 2), [len(o['sh']) for o in out])
