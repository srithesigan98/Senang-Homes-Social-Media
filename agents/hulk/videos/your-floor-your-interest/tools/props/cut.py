import cv2,numpy as np,sys
S='/tmp/claude-0/s/506192911112/scratchpad/'
def cut(src,out,box,fgs=(),bgs=(),it=6,w=1100):
    a=cv2.imread(S+'si/th/'+src+'.jpg');h0,w0=a.shape[:2];k=w/w0;a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);h,W=a.shape[:2]
    m=np.full((h,W),cv2.GC_BGD,np.uint8);x0,y0,x1,y1=[int(v*d) for v,d in zip(box,(W,h,W,h))];m[y0:y1,x0:x1]=cv2.GC_PR_FGD
    lab=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(int);b=np.median(np.concatenate([lab[:12].reshape(-1,3),lab[:, :12].reshape(-1,3),lab[:, -12:].reshape(-1,3)]),0);d=np.sqrt(((lab-b)*[1,2.2,2.2])**2).sum(2)
    m[(d<9)&(m==cv2.GC_PR_FGD)]=cv2.GC_PR_BGD
    for x,y,X,Y in fgs: m[int(y*h):int(Y*h),int(x*W):int(X*W)]=cv2.GC_FGD
    cv2.grabCut(a,m,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK)
    f=((m==1)|(m==3)).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((9,9)));f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((7,7)))
    n,l,st,_=cv2.connectedComponentsWithStats(f);f=(l==1+np.argmax(st[1:,4])).astype(np.uint8);inv,c=1-f,0
    n,l,st,_=cv2.connectedComponentsWithStats(inv);[f.__setitem__(l==i,1) for i in range(1,n) if st[i,4]<4000]
    al=cv2.GaussianBlur(f.astype(np.float32),(0,0),1.6);al=np.clip((al-.35)/.4,0,1)
    cv2.imwrite(out,np.dstack([a,(al*255).astype(np.uint8)]));print(out,a.shape,round(f.mean(),2))
cut('NMAAHC-2007_3_818_001','out/g_dress.png',(.01,.01,.99,.97),[(.35,.15,.62,.8)])
cut('NMAAHC-2007_3_899_001','out/g_denim.png',(.01,.01,.99,.97),[(.36,.2,.6,.7)])
