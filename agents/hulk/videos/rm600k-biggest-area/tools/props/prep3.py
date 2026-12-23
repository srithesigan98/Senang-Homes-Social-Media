import sys,colorsys;import prep;from prep import *
prep.S=S='/tmp/claude-0/s/506192911112/scratchpad/r3/out3/';KEEP|={'r1','r2','r3','r4'}
DY=dict(red=['#1a0f0c','#8f2412','#e4512b','#f27a50'],must=['#2a1c07','#b87a10','#f0b22f','#fbd873'],teal=['#0c1a1c','#1d5c60','#3f9c98','#8fc9c0'],green=['#0d1a10','#275c30','#4f9a4c','#9bcb86'],kraft=['#2a1a0a','#8a5f30','#c99a5e','#ecd1a0'])
def dye(rgb,warm='must'):
    hsv=cv2.cvtColor(rgb.astype(np.float32),cv2.COLOR_RGB2HSV);h,s,v=hsv[...,0],hsv[...,1],hsv[...,2];w=np.clip((s-.24)/.16,0,1)*np.clip((v-.12)/.1,0,1)
    m={'red':(h<17)|(h>335),warm:(h>=17)&(h<70),'green':(h>=70)&(h<160),'teal':(h>=160)&(h<260)}
    return {k:cv2.GaussianBlur((q*w).astype(np.float32),(0,0),.8) for k,q in m.items()},v
def pobj(n,out,k=1.,lo=.05,hi=.97,gam=1.1,cell=5.5,mix=.5,warm='must',cols=BW,raw=False,vk=.86,**kw):
    c,a=rd(n);c,a=(rs(c,k),rs(a,k)) if k!=1 else (c,a);c=c*a[...,None]+(1-a[...,None]) if False else c;M,v=dye(c,warm);g=halftone(tone(g_(c),lo,hi,gam),cell,mix);o=ramp(g,cols);hv=halftone(np.clip(v*vk,0,1),cell,mix)
    for q,m in M.items(): o=o*(1-m[...,None])+ramp(hv,DY[q])*m[...,None]
    if not raw:
        ys,xs=np.where(a>.02);o,a=o[ys.min():ys.max()+1,xs.min():xs.max()+1],a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    save(out,*paperize(o,a,**kw))
W=sys.argv[2]
if W=='rooms':
    for n in('r1','r2','r3','r4'):pobj(n,n,1.,.12,1.12,1.1,cell=6,mix=.42,raw=True,rim=8)
if W=='props':
    pobj('tape','tape',.8);pobj('lamp','lamp',.7);pobj('ball','ball',.75);pobj('pin','pin',.5,rim=6);pobj('house','house',1.1,warm='kraft',cell=6);pobj('cup','cup',.95,.1,1.0,1.2,warm='kraft')
    pobj('stadium','stadium',.8,.1,1.02,1.3,rim=7);pobj('train','train',1.1,.1,1.0,1.2);pobj('sky','sky',1.1,.08,1.0,1.3,rim=7,facet=2.6)
if W=='cloth':
    prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out/';obj('g_denim2','denim',.74,['#1a0f0c','#a83018','#ee8a62','#fdeedd'],.03,.72,.9,cell=6);obj('h_point','h_point',.7,BW,.12,.86,1.1,cell=6,rot=180)
    prep.S=S;obj('g_coat','coat',.72,TEAL,.02,.78,.9,cell=6);obj('g_kid','kid',.6,['#1a1405','#b87a10','#f6cf6a','#fdf3da'],.1,.98,1.6,cell=5.5)
if W=='paper':
    for n,c in dict(blue='#3b6fb5',coral='#e4512b',teal='#5fa8a0',mustard='#efb136',cream='#efe5cf',ink='#23262a',kraft='#b98a57',forest='#1f463c',leaf='#6f9d57',sky='#b9d8d3',red='#e4512b').items():
        if n!='coral':paper('p_'+n,c,sum(map(ord,n))+5,amt=1.0 if n not in('ink','forest') else 1.6)
