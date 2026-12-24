import cv2,numpy as np,os,sys
S='/tmp/claude-0/s/506192911112/scratchpad/r3/out/';O=sys.argv[1]+'/';rg=np.random.default_rng(3)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)/255
def rd(n):
    a=cv2.imread(S+n+'.png',-1).astype(np.float32)/255;return a[...,2::-1],a[...,3]
def tone(g,lo=.02,hi=.98,gam=1.):return np.clip((g-lo)/(hi-lo),0,1)**gam
def halftone(g,cell=6.,mix=.62,ang=45,k=2.6):
    h,w=g.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32);a=np.radians(ang);u=(x*np.cos(a)+y*np.sin(a))*np.pi*2/cell/1.0;v=(-x*np.sin(a)+y*np.cos(a))*np.pi*2/cell
    s=(np.cos(u)+np.cos(v))/4+.5;d=np.clip((g-(1-s))*k+.5,0,1);o=mix*d+(1-mix)*g
    n=cv2.GaussianBlur(rg.standard_normal((h,w)).astype(np.float32),(0,0),.8);return np.clip(o+n*.075,0,1)
def ramp(g,cols):
    n=len(cols)-1;p=g*n;i=np.clip(p.astype(int),0,n-1);f=(p-i)[...,None];c=np.array([hexc(q) for q in cols]);return c[i]*(1-f)+c[i+1]*f
BW=['#141517','#6f6c66','#f3ecdc']
def paperize(rgb,al,rim=9,facet=3.2,pad=46,sh=(9,15,11,.36),paper='#fbf6ea'):
    h,w=al.shape;A=np.zeros((h+2*pad,w+2*pad),np.float32);A[pad:-pad,pad:-pad]=al;C=np.ones((*A.shape,3),np.float32)*hexc(paper);C[pad:-pad,pad:-pad]=rgb
    C=C*A[...,None]+hexc(paper)*(1-A[...,None])
    if rim:
        m=cv2.dilate((A>.4).astype(np.uint8),cv2.getStructuringElement(2,(2*rim+1,)*2));cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);M=np.zeros_like(m)
        for c,q in sorted(zip(cs,hi[0]),key=lambda z:z[1][3]>=0):
            if cv2.contourArea(c)<260:continue
            cv2.fillPoly(M,[cv2.approxPolyDP(c,facet,True)],0 if q[3]>=0 else 1,cv2.LINE_8)
        M=np.maximum(cv2.GaussianBlur(M.astype(np.float32),(0,0),.9),A)
    else:M=A
    sx,sy,sb,so=sh;D=cv2.GaussianBlur(np.roll(np.roll(M,sy,0),sx,1),(0,0),sb)*so if so else M*0
    al2=M+D*(1-M);out=np.where(al2[...,None]>0,(C*M[...,None]+hexc('#16100a')*(D*(1-M))[...,None])/np.maximum(al2,1e-4)[...,None],0);return out,al2
def save(n,rgb,al=None,q=88):
    a=(np.clip(rgb,0,1)*255+.5).astype(np.uint8)[...,::-1]
    if al is not None:
        ys,xs=np.where(al>.004);y0,y1,x0,x1=(0,al.shape[0],0,al.shape[1]) if n in KEEP else (ys.min(),ys.max()+1,xs.min(),xs.max()+1);a=np.dstack([a,(np.clip(al,0,1)*255).astype(np.uint8)])[y0:y1,x0:x1]
    cv2.imwrite(O+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,a.shape[1],a.shape[0],os.path.getsize(O+n+'.webp')//1024,'KB')
KEEP={'tb0','tb1'}
rs=lambda a,k:cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
g_=lambda c:(c@np.array([.3,.59,.11],np.float32))
def obj(n,out,k=1.,cols=BW,lo=.02,hi=.98,gam=1.,cell=6.,mix=.62,crop=None,rot=0,**kw):
    c,a=rd(n);g=g_(c)
    if crop:y0,y1,x0,x1=[int(v) for v in crop];g,a=g[y0:y1,x0:x1],a[y0:y1,x0:x1]
    if rot is not None and rot:
        h,w=a.shape;d=int(np.hypot(h,w));M=cv2.getRotationMatrix2D((w/2,h/2),rot,1);M[:,2]+=[(d-w)/2,(d-h)/2];g=cv2.warpAffine(g,M,(d,d),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);a=cv2.warpAffine(a,M,(d,d))
    g,a=rs(g,k),rs(a,k);ys,xs=np.where(a>.02);g,a=g[ys.min():ys.max()+1,xs.min():xs.max()+1],a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    save(out,*paperize(ramp(halftone(tone(g,lo,hi,gam),cell,mix),cols),a,**kw))
RED=['#1a0f0c','#c8401f','#f2b79a','#fdf0de'];TEAL=['#0c1a1c','#23686b','#8fc2ba','#f1f2e2'];BLUE=TEAL
def chroma(n,ch,sign,t,L=None):  # tidy the cut-out: drop leftover backdrop between sleeve and body
    a=cv2.imread(S+n+'.png',-1);l=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2LAB).astype(np.float32);v=cv2.GaussianBlur((l[...,ch]-128)*sign,(0,0),2.2);k=(v>t)
    if L:k|=cv2.GaussianBlur(l[...,0],(0,0),2)<L
    m=((a[...,3]>120)&k).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13)));m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)));nn,lb,st,_=cv2.connectedComponentsWithStats(m);m=(lb==1+np.argmax(st[1:,4])).astype(np.uint8)
    nn,lb,st,_=cv2.connectedComponentsWithStats(1-m);[m.__setitem__(lb==i,1) for i in range(1,nn) if st[i,4]<2500];a[...,3]=(cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)*255).astype(np.uint8);cv2.imwrite(S+n+'2.png',a)
def paper(n,col,seed,w=1300,h=2140,amt=1.,crease=5,q=84):
    r=np.random.default_rng(seed);f=lambda s:(lambda z:z/z.std())(cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),s))
    lo=cv2.resize((lambda z:z/z.std())(cv2.GaussianBlur(r.standard_normal((h//8,w//8)).astype(np.float32),(0,0),14)),(w,h));fib=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),sigmaX=5,sigmaY=.7);fib/=fib.std()
    t=lo*.016+f(1.1)*.016+fib*.012+f(5)*.007;y,x=np.mgrid[0:h,0:w].astype(np.float32)
    for _ in range(crease):
        a=r.uniform(0,3.14);p=(x-r.uniform(0,w))*np.cos(a)+(y-r.uniform(0,h))*np.sin(a)+lo*7;t+=np.exp(-(p/1.6)**2)*.05*r.uniform(.4,1)-np.exp(-((p-4)/3.2)**2)*.035
    c=hexc(col)*(1+t[...,None]*amt);sp=(r.random((h,w))>.99985).astype(np.float32);c*=1-cv2.GaussianBlur(sp,(0,0),1.1)[...,None]*2.2;save(n,c,q=q)
if __name__=='__main__':
    chroma('g_dress',2,1,8);chroma('g_denim',2,-1,5,L=110)
    obj('g_dress2','dress',.66,RED,.3,1.02,2.6,cell=6,mix=.5);obj('g_denim2','denim',.74,TEAL,.03,.72,.9,cell=6)
    for n in('b3','b38'):obj(n,n,.62,BW,.05,.97,1.05,cell=5.5,mix=.5)
    obj('panel','panel',1.,['#1b1c1e','#7d7b76','#efe8d8'],.1,.8,.8,cell=6.5,mix=.5)
    obj('bank','bank',.62,BW,.1,1.0,1.7,cell=5.5);obj('crane','crane',1.05,BW,.05,.95,1.3,cell=5,rim=5,facet=2);obj('key','key',.5,BW,.1,.95,1.1,cell=5.5)
    obj('coin','coin',.5,['#2a1c07','#c98a16','#fbe39a'],.15,.98,1.1,cell=5,rim=5,facet=2);obj('stack','stack',.86,['#2a1c07','#c98a16','#fbe39a'],.15,.98,1.1,cell=5.5,rim=7)
    obj('h_point','h_point',.86,BW,.12,.86,1.1,cell=6.5,rot=180);obj('h_relaxL','h_L',.46,BW,.1,.8,.8,cell=4.6,rim=6);obj('h_relaxR','h_R',.46,BW,.1,.8,.8,cell=4.6,rim=6);obj('h_pinchC','h_pinch',.8,BW,.12,.9,1.15,cell=6)
    for n,c in dict(red='#e4512b',teal='#5fa8a0',mustard='#efb136',sky='#b9d8d3',cream='#efe5cf',ink='#23262a',kraft='#b98a57',forest='#1f463c').items():paper('p_'+n,c,hash(n)%97 if 0 else sum(map(ord,n)),amt=1.0 if n not in('ink','forest') else 1.6)
    for i in range(3):
        r=np.random.default_rng(50+i);z=cv2.GaussianBlur(r.standard_normal((960,540)).astype(np.float32),(0,0),.8);z/=z.std();save('grain%d'%i,np.zeros((960,540,3)),np.clip(z*.045+.03,0,.2),q=70)
    r=np.random.default_rng(9);w,h=560,1960;z=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),sigmaX=.6,sigmaY=60);z/=z.std();x=np.linspace(0,1,w,dtype=np.float32)[None];g=np.clip(.60+z*.045+.16*np.exp(-((x-.32)/.16)**2)-.12*np.exp(-((x-.75)/.14)**2),0,1)*np.ones((h,1),np.float32)
    g[:,-9:]*=.35;g[:,-15:-9]=.93;save('door',ramp(halftone(g,6.5,.45),['#1b1c1e','#7d7b76','#efe8d8']))
