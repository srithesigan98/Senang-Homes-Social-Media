"""Props for "Cheras may be named after a pair of trousers": the renders in out11/, printed as newsprint cut-outs. Usage: prep11.py <out> <t|k|s|n|p|S>"""
import sys; Q=sys.argv[2]; sys.argv[2]='none'; import prep3; from prep3 import *
prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out11/'
P=lambda n,k=.8,lo=.05,hi=1.,g=1.1,**w: pobj(n,n,k,lo,hi,g,**{**dict(cell=5.5,mix=.42,rim=8),**w})
prep.KEEP|={f'tr{n}' for n in range(8)}  # the eight running poses keep one frame, so they can be swapped
if 't' in Q: [P(f'tr{n}',.8,.10,1.0,1.35,raw=True) for n in range(8)]; P('trs',.8,.10,1.0,1.35)
if 'k' in Q: P('sack',.8,.05,1.,1.1,warm='kraft'); P('logv',.75,.05,.8,1.0,warm='kraft'); P('logh',.85,.05,.8,1.0,warm='kraft'); P('slice',.8,.05,1.,1.1,warm='kraft'); [P(f'pad{n}',.8,rim=6) for n in range(3)]
if 's' in Q: [P(f'shop{n}',.62,.02,1.12,1.25,cell=5,rim=6) for n in range(4)]
if 'p' in Q: paper('p_navy','#203a63',77)  # the night sky
if 'S' in Q: P('trs',.8,.10,1.0,1.35)
if 'n' in Q:  # the same shophouses after dark: everything but the lit windows goes dim and blue
    for n in range(4):
        a=cv2.imread(O+f'shop{n}.webp',-1).astype(np.float32); b,g,r=a[...,0],a[...,1],a[...,2]; lit=cv2.GaussianBlur((((r-b)>70)&(g>140)).astype(np.float32),(0,0),1.)[...,None]
        a[...,:3]=a[...,:3]*lit+a[...,:3]*np.array([.72,.56,.50],np.float32)*(1-lit); cv2.imwrite(O+f'shop{n}.webp',a.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
