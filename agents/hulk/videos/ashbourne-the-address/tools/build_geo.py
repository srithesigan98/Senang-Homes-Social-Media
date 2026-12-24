import pyarrow.parquet as pq, json, math, re
from shapely import wkb
from shapely.geometry import box, Point
from shapely.ops import transform, unary_union
LA,LO=3.1606,101.7248; KX=111320*math.cos(math.radians(LA)); KY=110574
f=lambda g: transform(lambda x,y,z=None:((x-LO)*KX,(y-LA)*KY),g)
nm=lambda r: ((r['names'] or {}).get('primary') or '')
clip=box(-2300,-2300,2300,1200)
polys=lambda g:[g] if g.geom_type=='Polygon' else [p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon']
lines=lambda g:[g] if g.geom_type=='LineString' else [p for p in getattr(g,'geoms',[]) if p.geom_type=='LineString']
R=lambda c:[[round(x,1),round(y,1)] for x,y in c]
out={'b':[],'r':[],'w':[],'g':[],'rail':[]}
import collections; est=0
for b in pq.read_table('building.parquet').to_pylist():
    g=f(wkb.loads(b['geometry']))
    if not clip.contains(g.centroid) or b['is_underground']: continue
    g=g.simplify(.6)
    a=g.area
    h=b['height'] or (b['num_floors'] and b['num_floors']*3.4)
    if not h: est+=1; h=8 if a<500 else 12 if a<1500 else 16
    for p in polys(g):
        if p.area>25: out['b'].append([R(p.exterior.coords[:-1]),round(h,1),nm(b)])
cls=collections.Counter()
for s in pq.read_table('segment.parquet').to_pylist():
    g=f(wkb.loads(s['geometry'])).intersection(clip)
    if g.is_empty: continue
    if s['subtype']=='rail':
        for l in lines(g): out['rail'].append([R(l.simplify(1).coords),s['class'],nm(s)])
    elif s['class'] in('motorway','trunk','primary','secondary','tertiary','residential','unclassified'):
        cls[s['class']]+=1
        for l in lines(g): out['r'].append([R(l.simplify(1).coords),s['class'],nm(s)])
for w in pq.read_table('water.parquet').to_pylist():
    g=f(wkb.loads(w['geometry'])).intersection(clip)
    for p in polys(g): 
        if p.area>200: out['w'].append(R(p.simplify(1).exterior.coords))
for l in pq.read_table('land_use.parquet').to_pylist():
    if l['class'] in('park','golf_course','garden','nature_reserve','recreation_ground','pitch','cemetery','grass','forest'):
        for p in polys(f(wkb.loads(l['geometry'])).intersection(clip)):
            if p.area>800: out['g'].append(R(p.simplify(1).exterior.coords))
json.dump(out,open('geo.json','w'),separators=(',',':'))
print({k:len(v) for k,v in out.items()},'est heights',est,cls)
pt=lambda la,lo:((lo-LO)*KX,(la-LA)*KY)
print('station',pt(3.15985,101.71914),'thai',pt(3.16059,101.72602),'towers',pt(3.15797,101.71175),'china',pt(3.15986,101.72791))
for b in out['b']:
    if 'Petronas' in b[2]: print(b)
# empty land near site: list footprints & landuse within 260m
import matplotlib
