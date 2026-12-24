"""Cuts the frock coat and the striped blouse into paper-doll parts (body and two sleeves that turn at the shoulder), prints them as newsprint dots."""
import sys; O=sys.argv[1]; sys.argv=[sys.argv[0],O,'none']; import prep3; from prep3 import *
import json
S='/tmp/claude-0/s/506192911112/scratchpad/r3/out6/'
RD=['#2a0f08','#8f2412','#e4512b','#f59a78']; GD=['#2a1c07','#c98a16','#f3c14d','#fdf0c4']; TL=['#12323a','#1d5c60','#5fa8a0','#cfe6dc']
meta={}
def load(n):
    a=cv2.imread(S+n+'.png',-1).astype(np.float32)/255;c,al=a[...,2::-1].copy(),a[...,3];hsv=cv2.cvtColor(c,cv2.COLOR_RGB2HSV)
    fg=((al>.4)&~((hsv[...,1]<.17)&(hsv[...,2]>.22))).astype(np.uint8);fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((9,9)));fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((7,7)))
    n_,l,st,_=cv2.connectedComponentsWithStats(fg);fg=(l==1+np.argmax(st[1:,4])).astype(np.uint8);n_,l,st,_=cv2.connectedComponentsWithStats(1-fg);[fg.__setitem__(l==i,1) for i in range(1,n_) if st[i,4]<3000]
    return c,cv2.GaussianBlur(fg.astype(np.float32),(0,0),1.3)*np.minimum(al*1.5,1),hsv
def part(out,c,al,m2,poly,k,cols,tones,cell=6,pivot=None,cuff=None):
    a=al.copy();c=c.copy()
    if poly is not None:
        q=np.zeros(a.shape,np.uint8);cv2.fillPoly(q,[np.array(poly,np.int32)],1);a*=cv2.GaussianBlur(q.astype(np.float32),(0,0),1)
    h,w=a.shape
    if pivot:  # turn the sleeve so that it hangs straight down from the shoulder
        dx,dy=cuff[0]-pivot[0],cuff[1]-pivot[1];ang=-np.degrees(np.arctan2(dx,dy));D=1500;M=cv2.getRotationMatrix2D(pivot,ang,1);M[:,2]+=[D/2-pivot[0],300-pivot[1]]
        f=lambda z,b:cv2.warpAffine(z,M,(D,D+300),flags=cv2.INTER_LINEAR,borderMode=b);c,m2,a=f(c,cv2.BORDER_REPLICATE),f(m2,cv2.BORDER_REPLICATE),f(a,cv2.BORDER_CONSTANT);piv=(D/2,300);L=np.hypot(dx,dy)
    else: piv=(0,0);L=0
    c,a,m2=rs(c,k),rs(a,k),rs(m2,k);v=c.max(2);ys,xs=np.where(a>.02);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    g1,g2=halftone(tone(v,*tones[0]),cell,.5),halftone(tone(v,*tones[1]),cell,.5);o=ramp(g1,cols[0])*(1-m2[...,None])+ramp(g2,cols[1])*m2[...,None]
    r,A=paperize(o[y0:y1,x0:x1],a[y0:y1,x0:x1]);Y,X=np.where(A>.004);save(out,r,A)
    ox,oy=x0-46+X.min(),y0-46+Y.min();meta[out]=dict(w=int(X.max()+1-X.min()),h=int(Y.max()+1-Y.min()),ox=round(ox/k),oy=round(oy/k),k=k,px=round(piv[0]*k-ox),py=round(piv[1]*k-oy),len=round(L*k))
c,al,hsv=load('g_frock');h,s,v=hsv[...,0],hsv[...,1],hsv[...,2];g=cv2.GaussianBlur(((h<92)&(v>.28)).astype(np.float32),(0,0),1.1)
TF=((.03,.42,.8),(.2,.95,1.1));LF=[(262,140),(283,190),(292,260),(278,345),(240,425),(206,520),(186,640),(206,700),(206,800),(0,800),(0,140)];RF=[(668,140),(648,190),(636,260),(646,340),(672,430),(690,520),(704,620),(706,672),(706,800),(900,800),(900,140)]
part('frock_l',c,al,g,LF,.8,(RD,GD),TF,pivot=(238,225),cuff=(112,705));part('frock_r',c,al,g,RF,.8,(RD,GD),TF,pivot=(694,225),cuff=(778,715))
part('frock_b',c,al,g,[(205,175),(330,60),(400,0),(530,0),(620,80),(735,180),(690,300),(678,420),(690,540),(699,600),(697,768),(712,790),(745,1077),(200,1077),(236,560),(236,420),(262,300)],.8,(RD,GD),TF)
c,al,hsv=load('g_stripe');v=hsv[...,2];g=cv2.GaussianBlur((v>.52).astype(np.float32),(0,0),.9);TS=((.05,.6,1.),(.35,1.0,1.3))
part('stripe_l',c,al,g,[(296,60),(300,180),(280,290),(250,310),(0,586),(0,60)],.86,(TL,GD),TS,5.5,pivot=(262,165),cuff=(82,478));part('stripe_r',c,al,g,[(566,60),(562,180),(574,280),(600,310),(900,586),(900,60)],.86,(TL,GD),TS,5.5,pivot=(604,170),cuff=(830,432))
part('stripe_b',c,al,g,[(256,60),(345,0),(520,0),(608,70),(596,250),(586,300),(612,586),(236,586),(264,300),(262,220)],.86,(TL,GD),TS,5.5)
json.dump(meta,open(O+'/dolls.json','w'),indent=1);[print(k,v) for k,v in meta.items()]
