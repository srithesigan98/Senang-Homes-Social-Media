"""The Twin Towers, drawn floor by floor and printed as newsprint. Usage: prepB.py <out>"""
import sys,cv2,numpy as np,prep;from prep import *
W,H=760,1330;Q=2;w,h=W*Q,H*Q;g=np.zeros((h,w),np.float32);a=np.zeros((h,w),np.float32)
# half width of a tower by floor, as a share of the lowest floors: five setbacks, then the pinnacle
SET=[(0,60,1.),(60,72,.91),(72,82,.80),(82,86,.62),(86,88,.44)]
R=126*Q;BASE=h-6;FH=(1100*Q)/88
def shade(cx,r,y0,y1,floors,ann=False):
    x=np.arange(w);u=(x-cx)/r;m=np.abs(u)<=1;s=np.zeros(w,np.float32)
    lobes=np.abs(np.sin(np.arcsin(np.clip(u,-1,1))*4.0))**.55;s[m]=(.42+.5*np.sqrt(np.clip(1-(u[m]+.28)**2,0,1)))*(.72+.28*lobes[m])
    for f in range(floors):
        t=int(y0+(y1-y0)*f/floors);b=int(y0+(y1-y0)*(f+1)/floors);k=max(2,int((b-t)*.44))
        g[t:t+k][:,m]=s[m]*1.12;g[t+k:b][:,m]=s[m]*.30;a[t:b][:,m]=1
def tower(cx,out):
    shade(cx+out*(R*1.18),R*.52,BASE-44*FH,BASE,44)  # the lower annexe
    for f0,f1,k in SET:shade(cx,R*k,BASE-f1*FH,BASE-f0*FH,f1-f0)
    top=int(BASE-88*FH)
    for y in range(top-int(64*Q),top):
        k=(top-y)/(64*Q);r=R*.40*(1-k)**.62+3*Q;x0,x1=int(cx-r),int(cx+r);u=np.linspace(-1,1,x1-x0);g[y,x0:x1]=.35+.55*np.sqrt(np.clip(1-(u+.3)**2,0,1))*(1 if (y//(5*Q))%2 else .55);a[y,x0:x1]=1
    y=top-64*Q;cv2.rectangle(g,(cx-4*Q,y-150*Q),(cx+4*Q,y),.55,-1);cv2.rectangle(a,(cx-4*Q,y-150*Q),(cx+4*Q,y),1,-1)
    for yy,r in((y-26*Q,13*Q),(y-60*Q,8*Q)):cv2.circle(g,(cx,yy),r,.8,-1);cv2.circle(a,(cx,yy),r,1,-1)
L,Rr=int(w/2-172*Q),int(w/2+172*Q)
for y in range(int(BASE-42.6*FH),int(BASE-40.4*FH)):g[y,L:Rr]=.95 if (y//(4*Q))%3 else .3;a[y,L:Rr]=1
my=int(BASE-40.5*FH)
for s in(-1,1):
    for z,v in((g,.75),(a,1)):cv2.line(z,(w//2,my),(w//2+s*(172-140)*Q,int(BASE-29*FH)),v,7*Q)
tower(L,-1);tower(Rr,1)
g=cv2.resize(g,(W,H),interpolation=cv2.INTER_AREA);a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA)
save('tw',*paperize(ramp(halftone(np.clip(g,0,1),5,.38),BW),np.clip(a*1.6,0,1),rim=8,facet=2.4),q=88)
