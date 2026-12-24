"""Cut-outs for the racetrack film: Muybridge's gallop as newsprint, in three colours of silks, and the Twin Towers drawn floor by floor. Usage: prepA.py <out>"""
import sys,cv2,numpy as np,prep;from prep import *
D='/tmp/claude-0/s/381381857070/scratchpad/hd/';FR=[2,4,6,8,10,12,14,16,18,20];W0,H0=940,700
BAY=['#160d08','#6a3a1c','#c58a50','#f4e6cc'];SILK=dict(r=['#1a0f0c','#a02a12','#e4512b','#f9b89c'],b=['#0c1424','#274f8c','#3b6fb5','#c3d6ee'],m=['#2a1c07','#c0821a','#efb136','#fdebb8'])
eyes=[]
def frame(n):
    a=cv2.imread(D+f'fr/{n:02d}.png',-1);a=cv2.resize(a,(W0,H0),interpolation=cv2.INTER_CUBIC);g=a[...,2].astype(np.float32)/255;m=a[...,3].astype(np.float32)/255
    m=(m>.45).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((1,15),np.uint8))  # the backdrop's posts are thinner than a leg
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));k,lb,st,_=cv2.connectedComponentsWithStats(m);m=(lb==1+np.argmax(st[1:,4])).astype(np.float32)
    return g,cv2.GaussianBlur(m,(0,0),1.4)
def rider(m,g):
    """the coat: right of the saddle, above the horse's back"""
    p=np.array([(.470,.115),(.545,.120),(.655,.130),(.672,.215),(.672,.318),(.628,.300),(.600,.335),(.590,.385),(.545,.400),(.470,.395),(.44,.2)])*[W0,H0]
    q=np.zeros_like(m);cv2.fillPoly(q,[p.astype(np.int32)],1.);return cv2.GaussianBlur(q,(0,0),2)
if __name__=='__main__':
    sheet=[]
    for i,n in enumerate(FR):
        g,m=frame(n)
        for s,k,cell in(('r',.86,5.5),('b',.5,4.6),('m',.5,4.6)):
            G,M,Q=[cv2.resize(z,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) for z in(g,m,rider(m,g))]
            t=halftone(np.clip(G/.62,0,1)**.62,cell,.42);o=ramp(t,BAY);u=halftone(np.clip(G/.5,0,1)**.45*.72+.22,cell,.42);o=o*(1-Q[...,None])+ramp(u,SILK[s])*Q[...,None]
            # a number cloth behind the saddle
            KEEP.add(f'h{s}{i}');save(f'h{s}{i}',*paperize(o,M,rim=8 if s=='r' else 6,facet=2.2),q=84)
