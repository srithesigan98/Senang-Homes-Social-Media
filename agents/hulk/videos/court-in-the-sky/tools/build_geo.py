"""Overture Maps extracts (tools/get_map_data.py) -> assets/lib/geo.json. Metres, x east, y north, origin in the middle of the Beverly plot.
Usage, in the folder with the .parquet files: build_geo.py <out.json>"""
import collections, json, math, random, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.affinity import scale
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import transform
from shapely.strtree import STRtree
LA, LO = 3.14077, 101.71640; KX = 111320 * math.cos(math.radians(LA)); KY = 110574; rnd = random.Random(7)
f = lambda g: transform(lambda x, y, z=None: ((x - LO) * KX, (y - LA) * KY), g)
nm = lambda r: ((r['names'] or {}).get('primary') or '')
clip = box(-2500, -1700, 2500, 3000)
polys = lambda g: [g] if g.geom_type == 'Polygon' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon']
lines = lambda g: [g] if g.geom_type == 'LineString' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'LineString']
R = lambda c: [[round(x, 1), round(y, 1)] for x, y in c]
# The plot: west of the green-roofed plant, south of CORE Residence (read off the developer's own aerial view), cut to the published 1.08 acres
site = Polygon([(-33, 37), (29, 26), (18, -33), (-14, -27), (-34, -10)]); k = math.sqrt(1.08 * 4046.86 / site.area); site = scale(site, k, k); print('plot', round(site.area), 'm2, scaled', round(k, 3))
out = {'b': [], 'r': [], 'w': [], 'g': [], 't': [], 'site': R(site.exterior.coords[:-1])}; est = 0
KNOWN = {'Menara Prudential': 122, 'Menara IQ @ TRX': 140, 'core residence TRX': 26, 'The Exchange TRX': 24, 'Wastewater Treatment Plant': 9, 'Berjaya Times Square': 45, 'Golden Crown Residence': 12}
CUSTOM = ('Menara Merdeka Maybank', 'Menara Berkembar Petronas', 'The Exchange 106', 'Menara Kuala Lumpur', 'Menara KL')
for b in pq.read_table('building.parquet').to_pylist():
    g = f(wkb.loads(b['geometry'])); n = nm(b)
    if not clip.contains(g.centroid) or b['is_underground'] or n in CUSTOM: continue
    g = g.simplify(.6); a = g.area; far = math.hypot(g.centroid.x, g.centroid.y)
    if a < (40 if far < 900 else 90): continue
    h = KNOWN.get(n) or b['height'] or (b['num_floors'] and b['num_floors'] * 3.5)
    if not h: est += 1; h = 8 if a < 500 else 12 if a < 1500 else 16
    for p in polys(g):
        if p.area > 25 and p.intersection(site).area < 5: out['b'].append([R(p.exterior.coords[:-1]), round(h, 1), n, 0])
for b in pq.read_table('building_part.parquet').to_pylist():
    g = f(wkb.loads(b['geometry'])); h = b['height'] or (b['num_floors'] and b['num_floors'] * 3.55)
    if not h or h < 20 or b['is_underground'] or not clip.contains(g.centroid): continue
    c = g.centroid
    if math.hypot(c.x + 517, c.y - 1901) < 160 or math.hypot(c.x + 1747, c.y - 93) < 90 or math.hypot(c.x - 255, c.y - 115) < 40 or math.hypot(c.x + 1402, c.y - 1342) < 60: continue
    y0 = b['min_height'] or 0
    for p in polys(g.simplify(.5)):
        if p.area > 25 and p.intersection(site).area < 5 and h - y0 > 3: out['b'].append([R(p.exterior.coords[:-1]), round(h - y0, 1), nm(b), round(y0, 1)])
cls = collections.Counter()
for s in pq.read_table('segment.parquet').to_pylist():
    if s['subtype'] == 'rail' or s['class'] not in ('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'service'): continue
    g = f(wkb.loads(s['geometry'])).intersection(clip)
    if g.is_empty or 'SMART' in nm(s) or 'Tunnel' in nm(s) or (s['class'] == 'service' and math.hypot(g.centroid.x, g.centroid.y) > 700): continue
    cls[s['class']] += 1; [out['r'].append([R(l.simplify(.8).coords), s['class'], nm(s)]) for l in lines(g)]
for w in pq.read_table('water.parquet').to_pylist():
    for p in polys(f(wkb.loads(w['geometry'])).intersection(clip)):
        if p.area > 200: out['w'].append(R(p.simplify(1).exterior.coords))
for l in pq.read_table('land_use.parquet').to_pylist():
    if l['class'] in ('park', 'golf_course', 'garden', 'nature_reserve', 'recreation_ground', 'pitch', 'cemetery', 'grass', 'forest'):
        for p in polys(f(wkb.loads(l['geometry'])).intersection(clip)):
            if p.area > 500 and p.intersection(site).area < 5: out['g'].append(R(p.simplify(1).exterior.coords))
bp = [Polygon(b[0]).buffer(0) for b in out['b']]; tr = STRtree(bp)
rl = [LineString(r[0]) for r in out['r'] if r[1] != 'residential']; rt = STRtree(rl)
def ok(x, y, r=3):
    p = Point(x, y); return math.hypot(x, y) < 1500 and not any(bp[i].distance(p) < r for i in tr.query(p.buffer(r + 2))) and not site.buffer(5).contains(p) and not any(rl[i].distance(p) < 6 for i in rt.query(p.buffer(8)))
for g in out['g']:
    pg = Polygon(g).buffer(0); a, b, c, d = pg.bounds
    for _ in range(min(700, int(pg.area / 300))):
        x, y = rnd.uniform(a, c), rnd.uniform(b, d)
        if pg.contains(Point(x, y)) and ok(x, y): out['t'].append([round(x, 1), round(y, 1), round(rnd.uniform(3.2, 6), 1)])
for l, c, n in out['r']:
    L = LineString(l); s = rnd.uniform(0, 14)
    if L.centroid.distance(Point(0, 0)) > 1100 or c in ('motorway', 'trunk'): continue
    while s < L.length:
        q, q2 = L.interpolate(s), L.interpolate(min(L.length, s + 1)); dx, dy = q2.x - q.x, q2.y - q.y; m = math.hypot(dx, dy) or 1; sd = rnd.choice((-1, 1)) * (7 if c == 'service' else 11 if c in ('secondary', 'primary') else 8.5); x, y = q.x - dy / m * sd, q.y + dx / m * sd
        if rnd.random() < .7 and ok(x, y): out['t'].append([round(x, 1), round(y, 1), round(rnd.uniform(2.4, 4.4), 1)])
        s += rnd.uniform(12, 24)
# Walks, read by hand off the street lines above: plot -> The Exchange TRX, and on to MRT Tun Razak Exchange, Entrance B. A sketch of the way, not a measured route.
out['ways'] = [[[30, 6], [56, 68], [61, 97], [67, 116]], [[61, 97], [72, 94], [149, 72], [176, 64], [195, 59], [242, 45], [260, 40], [285, 34], [296, 34], [309, 41], [320, 69], [337, 117], [350, 129], [364, 136], [391, 138], [414, 131], [429, 125], [436, 124], [427, 151], [423, 174]]]
json.dump(out, open(sys.argv[1], 'w'), separators=(',', ':')); print({k: len(v) for k, v in out.items()}, 'estimated heights', est, dict(cls))
