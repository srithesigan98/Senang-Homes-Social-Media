"""Props for "Who blew out 20 candles?": the renders in out7/ and a few drawn shapes, printed as newsprint cut-outs. Usage: prep7.py <out> <c|n|f|r|k ...>"""
import sys,json; Q=sys.argv[2]; sys.argv[2]='none'; import prep3; from prep3 import *
B7='/tmp/claude-0/s/506192911112/scratchpad/r3/out7/'; prep.S=B7; T7='/tmp/claude-0/s/506192911112/scratchpad/n7/'
KEEP|={'cake'}|{f'c{a}{n}' for a in 'bf' for n in range(4)}
R7=np.random.default_rng(11)
def flame(w,h,lean,ss=4):
    """a candle flame as RGBA: orange outside, yellow inside, cream heart"""
    W,H=int((w*1.9+abs(lean)*2)*ss),int(h*1.08*ss); im=np.zeros((H,W,3),np.float32); al=np.zeros((H,W),np.float32)
    def tear(sc,by):
        t=np.linspace(0,1,40); r=w*.5*sc*np.sin(np.pi*t**.62)**.85*(1-.12*t); cx=W/ss/2+lean*(t*sc)**1.7; y=h*(1.03-by)-t*h*sc
        return (np.concatenate([np.stack([cx-r,y],1),np.stack([cx+r,y],1)[::-1]])*ss).astype(np.int32)
    for sc,by,c in((1,.0,(.80,.36,.07)),(.68,.03,(.97,.66,.14)),(.36,.06,(1,.93,.72))):
        p=tear(sc,by); cv2.fillPoly(im,[p],c)
        if sc==1: cv2.fillPoly(al,[p],1.)
    f=lambda a:cv2.resize(a,(W//ss,H//ss),interpolation=cv2.INTER_AREA); im,al=f(im),f(al); return np.where(al[...,None]>.01,im/np.maximum(al,.01)[...,None],0).clip(0,1),al
def wisp(w,h,ph,th,ss=4):
    H,W=int(h*ss),int(w*ss); al=np.zeros((H,W),np.float32)
    for t in np.linspace(0,1,160):
        x=W/2+np.sin(t*7.2+ph)*w*ss*.30*(.25+t*.75); cv2.circle(al,(int(x),int(H-ss*th-(H-2*ss*th)*t)),max(1,int(ss*th*(.45+.75*np.sin(np.pi*min(1,t*1.02))))),1.,-1)
    return cv2.resize(al,(W//ss,H//ss),interpolation=cv2.INTER_AREA)
def pobj7(c,a,out,cell,mix,warm='must',vk=.86,lo=.05,hi=1.,gam=1.1,cols=BW,raw=False,**kw):
    M,v=dye(c,warm); g=halftone(tone(g_(c),lo,hi,gam),cell,mix); o=ramp(g,cols); hv=halftone(np.clip(v*vk,0,1),cell,mix)
    for q,m in M.items(): o=o*(1-m[...,None])+ramp(hv,DY[q])*m[...,None]
    if not raw:
        ys,xs=np.where(a>.02); o,a=o[ys.min():ys.max()+1,xs.min():xs.max()+1],a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    save(out,*paperize(o,a,**kw))
def over(dst,da,c,a,x,y):
    h,w=a.shape; x,y=int(round(x)),int(round(y)); s=np.s_[y:y+h,x:x+w]; A=a[...,None]; dst[s]=dst[s]*(1-A)+c*A; da[s]=da[s]*(1-a)+a
if 'c' in Q:  # the cake with 99 candles. 15 x 7 places, less the 6 the tower stands on. The first 20 from the left are out
    k=1220/1800; TOP=130; c,a=rd('cake'); c,a=rs(c,k),rs(a,k); H,W=a.shape; H+=TOP
    cc,ca=rd('cand'); ys,xs=np.where(ca>.02); cc,ca=cc[ys.min():ys.max()+1,xs.min():xs.max()+1],ca[ys.min():ys.max()+1,xs.min():xs.max()+1]; q=96/ca.shape[0]; cc,ca=rs(cc,q*1.0),rs(ca,q*1.0); wick=int(96*.1)
    base=np.zeros((H,W,3),np.float32); ba=np.zeros((H,W),np.float32); over(base,ba,c,a,0,TOP); pobj7(base,ba,'cake',5.5,.4,warm='kraft',raw=True,rim=9,pad=46)
    X=lambda u:(265+(u+4.3)*(1534-265)/8.6)*k; Y=lambda z:TOP+(243+(z+1.6)*(616-243)/4.35)*k
    cells=[(r,q_) for r in range(7) for q_ in range(15) if not(r<2 and q_ in(6,7,8))]; out={(r,q_) for r,q_ in cells if q_<2 or(q_==2 and r>0)}; assert len(cells)==99 and len(out)==20
    J={p:(R7.uniform(-5,5),R7.uniform(-3,3)) for p in cells}
    def layer(name,rows,pose,none=False):
        C=np.zeros((H,W,3),np.float32); A=np.zeros((H,W),np.float32); rr=np.random.default_rng(100+pose)
        for p in cells:
            r,q_=p
            if r not in rows: continue
            x=X(-4.15+(q_+(.25 if r%2 else -.25))*8.3/14)+J[p][0]; y=Y(-2.35+r*4.9/6)+J[p][1]; h,w=ca.shape; over(C,A,cc*(.62 if p in out else 1),ca,x-w/2,y-h)
            if p in out:
                s=wisp(20,46,rr.uniform(0,6.3),2.6)*.9; over(C,A,np.ones((*s.shape,3),np.float32)*.93,s,x-10,y-h-42)
            else:
                if pose==3: fl,fa=flame(17,30,16+rr.uniform(-3,3))
                else: fl,fa=flame(20+rr.uniform(-2,2),39+rr.uniform(-5,5),rr.uniform(-5,5))
                over(C,A,fl,fa,x-fa.shape[1]/2,y-h-fa.shape[0]+wick+1)
        pobj7(C,A,name,3.6,.22,raw=True,rim=4,facet=1.6,pad=46,sh=(4,7,5,.3),vk=.92)
    for n in range(4): layer(f'cb{n}',range(0,2),n); layer(f'cf{n}',range(2,7),n)
    json.dump(dict(w=W+92,h=H+92,pad=46,tower=[X(0)+46,Y(-2.35+.5*4.9/6)+46+14]),open(T7+'cake.json','w')); print(open(T7+'cake.json').read())
if 'n' in Q:  # number candles 0 to 9
    for d in range(10):
        m=cv2.imread(T7+f'dg/d{d}.png',0).astype(np.float32)/255; ys,xs=np.where(m>.5); m=m[ys.min()-14:ys.max()+15,max(0,xs.min()-14):xs.max()+15]; h,w=m.shape
        dt=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); r=34.; u=np.clip(dt/r,0,1); z=np.sqrt(np.clip(1-(1-u)**2,0,1))*r; z=cv2.GaussianBlur(z,(0,0),2.2); gx,gy=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)/8,cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)/8; n=np.stack([-gx,-gy,np.ones_like(z)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
        L=np.array([-.45,-.6,.66]); L/=np.linalg.norm(L); s=np.clip(n@L,0,1); sh=np.clip(.30+.78*s,0,1.1)[...,None]; C=np.ones((h,w,3),np.float32)*np.array([.86,.24,.12],np.float32); y,x=np.mgrid[0:h,0:w]; row=(y//58)
        dots=(np.hypot((x+(row%2)*43)%86-43,y%58-29)<13); C=np.where(dots[...,None],np.array([.98,.94,.86],np.float32),C); C=np.clip(C*sh,0,1); al=np.clip((cv2.GaussianBlur(m,(0,0),.8)-.3)/.4,0,1)
        pad=np.zeros((h+44,w,3),np.float32); pa=np.zeros((h+44,w),np.float32); pad[44:]=C; pa[44:]=al; top=np.argmax(pa[:,w//2]>.5); cv2.rectangle(pad,(w//2-5,top-34),(w//2+5,top+8),(.1,.1,.11),-1); cv2.rectangle(pa,(w//2-5,top-34),(w//2+5,top+8),1.,-1)
        pobj7(pad,pa,f'n{d}',5.5,.4,rim=9,vk=1.0)
if 'f' in Q:
    for i,(w,h,l) in enumerate(((104,190,-14),(112,206,12),(98,216,-4))): pobj7(*flame(w,h,l),f'fl{i}',5,.34,rim=7,vk=.92,sh=(5,8,7,.26))
    pobj7(*flame(92,150,74),'flb',5,.34,rim=7,vk=.92,sh=(5,8,7,.26))
    for i in range(3):
        a=wisp(150,330,i*2.1,13); g=np.ones((*a.shape,3),np.float32)*np.linspace(.98,.72,a.shape[0])[:,None,None]; pobj7(g,a,f'sm{i}',5.5,.6,rim=5,sh=(5,8,7,.22),lo=.3)
if 'r' in Q:
    for n in('doorc_r','doorc_m','doorc_g','doorc_t','dooro_r','dooro_g','dooro_t','dooro_m'): pobj(n,n.replace('_',''),.62,.08,1.0,1.1,cell=5,mix=.42,rim=6)
    pobj('doorc_t','doorbig',1.,.08,1.0,1.1,cell=6,mix=.42,rim=8); pobj('dooro_t','dooropen',1.,.08,1.0,1.1,cell=6,mix=.42,rim=8)
    pobj('hat','hat',.62,.1,1.0,1.1,cell=5,mix=.4,rim=6); pobj('match','match',.8,.05,1.,1.1,cell=5,mix=.42,rim=6,warm='kraft')
    for n in('padn','pady'): pobj(n,n,.6,.08,1.,1.1,cell=5,mix=.42,rim=6,warm='kraft')
    pobj('plot','plot',.86,.04,1.,1.1,cell=5.5,mix=.42,warm='kraft'); pobj('plotw','plotw',1.,.04,1.,1.1,cell=5.5,mix=.42,warm='kraft'); pobj('watch','watch',.8,.05,1.,1.1,cell=5.5,mix=.42); pobj('cand','cand',.5,.05,1.,1.1,cell=5,mix=.36,rim=6)
if 'k' in Q:
    prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out6/'
    GN=['#0b1d13','#1f5a33','#4f9a4c','#a9d08a']; GD=['#2a1c07','#c98a16','#f3c14d','#fdf0c4']
    import importlib
    def cloth(n,out,k,a_,b_,split,lo,hi,cell=6,mix=.5,**kw):
        c,a=rd(n);c,a=rs(c,k),rs(a,k);hsv=cv2.cvtColor(c.astype(np.float32),cv2.COLOR_RGB2HSV);h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
        m=split(h,s,v).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),1.1);g1=halftone(tone(v,*lo),cell,mix);g2=halftone(tone(v,*hi),cell,mix);o=ramp(g1,a_)*(1-m[...,None])+ramp(g2,b_)*m[...,None]
        ys,xs=np.where(a>.02);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;save(out,*paperize(o[y0:y1,x0:x1],a[y0:y1,x0:x1],**kw))
    cloth('g_frock','frock',.72,GN,GD,lambda h,s,v:((h<88)&(v>.3))|((s<.3)&(v>.45)),(.03,.42,.8),(.2,.95,1.1))
