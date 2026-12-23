import sys,time,json,concurrent.futures as cf
import requests, pyarrow.parquet as pq, pyarrow.compute as pc, pyarrow as pa, io, re
REL='2026-12-16.0'; H='https://overturemaps-us-west-2.s3.amazonaws.com/'
W,S,E,N=101.704,3.136,101.746,3.172
theme,typ=sys.argv[1].split('/')
s=requests.Session()
class F(io.RawIOBase):
    def __init__(f,k,size): f.k=k; f.n=size; f.p=0
    def readable(f): return True
    def seekable(f): return True
    def tell(f): return f.p
    def seek(f,o,w=0): f.p=o if w==0 else (f.p+o if w==1 else f.n+o); return f.p
    def size(f): return f.n
    def read(f,n=-1):
        if n is None or n<0: n=f.n-f.p
        if n==0: return b''
        for t in range(4):
            try:
                r=requests.get(H+f.k,headers={'Range':f'bytes={f.p}-{f.p+n-1}'},timeout=60); r.raise_for_status(); break
            except Exception as e:
                if t==3: raise
                time.sleep(1+t)
        f.p+=len(r.content); return r.content
    def readinto(f,b): d=f.read(len(b)); b[:len(d)]=d; return len(d)
keys=[]; tok=None
while True:
    p={'list-type':'2','prefix':f'release/{REL}/theme={theme}/type={typ}/'}
    if tok: p['continuation-token']=tok
    x=s.get(H,params=p,timeout=60).text
    keys+=re.findall(r'<Key>([^<]*parquet)</Key>.*?<Size>(\d+)</Size>',x)
    m=re.search(r'<NextContinuationToken>([^<]*)',x)
    if not m: break
    tok=m.group(1)
print(len(keys),'files',flush=True)
def one(ks):
    k,n=ks; f=pq.ParquetFile(F(k,int(n))); md=f.metadata; hit=[]
    names=[md.row_group(0).column(i).path_in_schema for i in range(md.num_columns)]
    ix={c:names.index('bbox.'+c) for c in('xmin','xmax','ymin','ymax')}
    for g in range(md.num_row_groups):
        r=md.row_group(g); st={c:r.column(i).statistics for c,i in ix.items()}
        if st['xmin'].min<=E and st['xmax'].max>=W and st['ymin'].min<=N and st['ymax'].max>=S: hit.append(g)
    out=[]
    if hit:
        t=f.read_row_groups(hit); b=t['bbox'].combine_chunks()
        m=pc.and_(pc.and_(pc.less_equal(b.field('xmin'),E),pc.greater_equal(b.field('xmax'),W)),pc.and_(pc.less_equal(b.field('ymin'),N),pc.greater_equal(b.field('ymax'),S)))
        t=t.filter(m)
        if t.num_rows: out.append(t)
    return out
ts=[]
with cf.ThreadPoolExecutor(24) as ex:
    for r in ex.map(one,keys): ts+=r
if ts:
    t=pa.concat_tables(ts,promote_options='default'); pq.write_table(t,f'{typ}.parquet'); print(typ,t.num_rows,t.schema.names)
else: print('none')
