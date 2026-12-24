import sys; Q=sys.argv[2]; sys.argv[2]='none'; import prep3; from prep3 import *
prep.S=S='/tmp/claude-0/s/506192911112/scratchpad/r3/out6/'
RD=['#2a0f08','#8f2412','#e4512b','#f59a78']; GD=['#2a1c07','#c98a16','#f3c14d','#fdf0c4']; INKY=['#12323a','#1d5c60','#5fa8a0','#cfe6dc']
def cloth(n,out,k,a_,b_,split,lo,hi,cell=6,mix=.5,**kw):
    c,a=rd(n);c,a=rs(c,k),rs(a,k);hsv=cv2.cvtColor(c.astype(np.float32),cv2.COLOR_RGB2HSV);h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
    m=split(h,s,v).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),1.1);g1=halftone(tone(v,*lo),cell,mix);g2=halftone(tone(v,*hi),cell,mix);o=ramp(g1,a_)*(1-m[...,None])+ramp(g2,b_)*m[...,None]
    ys,xs=np.where(a>.02);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;save(out,*paperize(o[y0:y1,x0:x1],a[y0:y1,x0:x1],**kw))
if Q=='p':
    for n in('purc','puro'): pobj(n,n,.75,.05,1.0,1.1,cell=5.5,mix=.45)
    for n in('chipr','chipt'): pobj(n,n,.6,.05,1.0,1.1,cell=4.6,mix=.4,rim=4,facet=2,sh=(0,0,1,0))
    pobj('calc','calc',.8,.05,1.0,1.05,cell=6,mix=.4)
if Q=='c':
    cloth('g_frock','frock',.72,RD,GD,lambda h,s,v:((h<88)&(v>.3))|((s<.3)&(v>.45)),(.03,.42,.8),(.2,.95,1.1))
    cloth('g_stripe','stripe',.72,INKY,GD,lambda h,s,v:v>.52,(.05,.6,1.),(.35,1.0,1.3),cell=5.5)
if Q=='h':
    prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out/'
    obj('bank','bank',.86,BW,.1,1.0,1.7,cell=6)
