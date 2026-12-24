import cv2,numpy as np
T='/tmp/claude-0/s/506192911112/scratchpad/'
def cut(src,out,box,fgs,bgthr,it=5,w=900,dark=False):
    a=cv2.imread(T+src);h0,w0=a.shape[:2];a=cv2.resize(a,None,fx=w/w0,fy=w/w0,interpolation=cv2.INTER_AREA);h,W=a.shape[:2]
    m=np.full((h,W),cv2.GC_BGD,np.uint8);x0,y0,x1,y1=[int(v*d) for v,d in zip(box,(W,h,W,h))];m[y0:y1,x0:x1]=cv2.GC_PR_FGD
    lab=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(int);b=np.median(np.concatenate([lab[:12].reshape(-1,3),lab[:, :12].reshape(-1,3)]),0);d=np.sqrt(((lab-b)*[1,2.2,2.2])**2).sum(2)
    m[(d<bgthr)&(m==cv2.GC_PR_FGD)]=cv2.GC_PR_BGD
    for x,y,X,Y in fgs:m[int(y*h):int(Y*h),int(x*W):int(X*W)]=cv2.GC_FGD
    cv2.grabCut(a,m,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK)
    f=((m==1)|(m==3)).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((9,9)));f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((9,9)))
    n,l,st,_=cv2.connectedComponentsWithStats(f);f=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(1-f);[f.__setitem__(l==i,1) for i in range(1,n) if st[i,4]<2500]
    al=np.clip((cv2.GaussianBlur(f.astype(np.float32),(0,0),1.5)-.35)/.4,0,1);cv2.imwrite(T+'r3/out3/'+out,np.dstack([a,(al*255).astype(np.uint8)]));print(out,a.shape,round(f.mean(),2))
cut('si/th/NMAAHC-2007_3_52_1_001.jpg','g_coat.png',(.05,.03,.95,.98),[(.35,.2,.65,.85)],16)
cut('si2/NMAAHC-2007_3_642a_001-000001.jpg','g_kid.png',(.05,.03,.95,.9),[(.4,.25,.65,.7)],12)
