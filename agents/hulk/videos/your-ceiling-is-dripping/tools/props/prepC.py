"""Cut-outs for the dripping-ceiling film: the museum's fire bucket, a kraft suit, a pipe, a drop, a broom, a phone, an envelope. Usage: prepC.py <out> <tug img folder>"""
import sys,cv2,numpy as np;T=sys.argv[2];import prep;from prep import *
prep.S='/tmp/claude-0/s/381381857070/scratchpad/hd/'
REDS=['#1a0f0c','#a02a12','#e4512b','#f9b89c'];TL=['#0c1a1c','#1d5c60','#3f9c98','#b5dcd4'];BL=['#0c1424','#274f8c','#4f86cf','#dcebfa'];MU=['#2a1c07','#b87a10','#f0b22f','#fbe39a'];KR=['#24170a','#8a5f30','#c99a5e','#f0dcb4']
# the bucket keeps its painted red circle
c,a=rd('bk');k=.72;c,a=rs(c,k),rs(a,k);hsv=cv2.cvtColor(c.astype(np.float32),cv2.COLOR_RGB2HSV);v=hsv[...,2];h_,w_=v.shape;y,x=np.mgrid[0:h_,0:w_].astype(np.float32)
red=np.clip((hsv[...,1]-.45)/.15,0,1)*np.clip((v-.22)/.1,0,1)*((hsv[...,0]<26)|(hsv[...,0]>345));red=cv2.GaussianBlur(red.astype(np.float32),(0,0),1.2)
BU=['#12213f','#2f61ad','#6fa3e0','#e3effb'];RD=['#5a1408','#b8300f','#e4512b','#fbc4a8']
L=np.clip((c@np.array([.3,.59,.11],np.float32)-.02)/.5,0,1)**.42*.72+.24  # the leather is black: reprinted as a blue pail, so it reads as a bucket at once
o=ramp(halftone(np.clip(L,0,1),5.5,.36),BU)*(1-red[...,None])+ramp(halftone(np.clip(v*1.25+.05,0,1),5.5,.36),RD)*red[...,None]
save('bk',*paperize(o,a,rim=9))
# the blue pinstripe suit, reprinted on kraft
for n in('suit_b','suit_l','suit_r'):
    z=cv2.imread(T+f'/{n}.webp',-1);q=cv2.cvtColor(z[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);b=((q[...,0]>95)&(q[...,0]<130)&(q[...,1]>60)).astype(np.float32);b=cv2.GaussianBlur(b,(0,0),.7)[...,None]
    L=q[...,2]/255;kr=ramp(np.clip(L*.95,0,1),KR)[...,::-1]*255;z[...,:3]=(z[...,:3]*(1-b)+kr*b).astype(np.uint8);cv2.imwrite(O+n.replace('suit','tan')+'.webp',z,[cv2.IMWRITE_WEBP_QUALITY,88])
def cyl(L,vert):
    u=np.linspace(-1,1,L,dtype=np.float32);return .25+.7*np.sqrt(np.clip(1-((u+.35)/1.3)**2,0,1))*(1-.35*np.clip(u,0,1))
def pr(n,g,a,cols,cell=5.5,**kw):save(n,*paperize(ramp(halftone(np.clip(g,0,1),cell,.42),cols),a,**kw))
# a pipe: a run across with two flanges and a bend down
W,H=900,560;g=np.zeros((H,W),np.float32);a=np.zeros((H,W),np.float32);r=70;yc=150
g[yc-r:yc+r,0:640]=cyl(2*r,0)[:,None];a[yc-r:yc+r,0:640]=1
y,x=np.mgrid[0:H,0:W].astype(np.float32);d=np.hypot(x-640,y-(yc+r+30));m=(d>30)&(d<30+2*r)&(x>=640)&(y<=yc+r+30);q=cyl(2*r,0)[np.clip((2*r-(d-30)).astype(int),0,2*r-1)];g[m]=q[m];a[m]=1
g[yc+r+30:470,670:670+2*r]=cyl(2*r,0)[::-1][None,:];a[yc+r+30:470,670:670+2*r]=1
for x0 in(150,560):g[yc-r-24:yc+r+24,x0:x0+46]=cyl(2*r+48,0)[:,None]*1.12;a[yc-r-24:yc+r+24,x0:x0+46]=1;g[yc-r-24:yc+r+24,x0+44:x0+48]*=.4
g[440:486,646:646+2*r+48]=cyl(2*r+48,0)[::-1][None,:]*1.12;a[440:486,646:646+2*r+48]=1
pr('pipe',g,a,TL,rim=9)
# a drop
W,H=300,420;y,x=np.mgrid[0:H,0:W].astype(np.float32);cy=275;R_=120;d=np.hypot(x-150,y-cy);t=np.clip((cy-y)/(cy-14),0,1);tip=np.abs(x-150)<R_*np.clip(np.cos(t*1.571)**1.0*(1-t*.35),0,1);a=((d<R_)|(tip&(y<cy)&(y>14))).astype(np.float32);a=cv2.GaussianBlur(a,(0,0),1.2)
g=.52+.30*np.clip(1-np.hypot(x-105,y-230)/130,0,1)-.24*np.clip(np.hypot(x-120,y-225)/150-.6,0,1);g=np.where(np.hypot((x-98)/20,(y-215)/40)<1,.97,g).astype(np.float32);pr('drop',g,a,BL,cell=5,rim=8,facet=2)
# a broom, head up
W,H=360,1000;g=np.zeros((H,W),np.float32);a=np.zeros((H,W),np.float32);g[250:,160:200]=cyl(40,0)[None,:];a[250:,160:200]=1;rg2=np.random.default_rng(4)
pr('broomstick',g,a,KR,rim=7);g[:]=0;a[:]=0
for i in range(150):
    x0=80+i*200/149;x1=20+i*320/149+rg2.uniform(-5,5);y1=rg2.uniform(10,34);v=rg2.uniform(.35,.95)
    cv2.line(g,(int(x0),240),(int(x1),int(y1)),v,4,cv2.LINE_AA);cv2.line(a,(int(x0),240),(int(x1),int(y1)),1.,5,cv2.LINE_AA)
g[230:290,70:290]=cyl(60,0)[:,None]*.6;a[230:290,70:290]=1;pr('broomhead',g,a,MU,rim=8)
# a phone, back to front: a black slab with a screen left empty for the picture
W,H=420,820;a=np.zeros((H,W),np.float32);cv2.rectangle(a,(46,6),(374,814),1,-1);cv2.rectangle(a,(6,46),(414,774),1,-1)
for p in((46,46),(374,46),(46,774),(374,774)):cv2.circle(a,p,40,1,-1)
g=np.full((H,W),.12,np.float32);pr('phone',g,a,BW,rim=8)
