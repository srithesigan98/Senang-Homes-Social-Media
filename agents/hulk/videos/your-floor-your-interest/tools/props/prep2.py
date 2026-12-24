import sys;from prep import *
def tw(n,out,k,cell):
    c,a=(rd(n) if isinstance(n,str) else n);g=rs(g_(c),k) if k!=1 else g_(c);al=rs(a,k) if k!=1 else a
    save(out,ramp(halftone(tone(g,.03,.97,1.25),cell,.5),BW),al,q=86)
for s in(0,1):tw('tb%d'%s,'tb%d'%s,1,7)
for s in('','s'):
    a,b=rd('tw1'+s),rd('tw0'+s);tw((np.vstack([a[0],b[0]]),np.vstack([a[1],b[1]])),'ts'+('1' if s else '0'),.3,4)
