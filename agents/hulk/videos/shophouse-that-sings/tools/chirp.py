# our own chirp: four quick falling-rising whistles with a flutter
import numpy as np, wave, sys
SR=48000; n=int(.5*SR); o=np.zeros(n)
for i,(t0,f0,f1,d) in enumerate([(0,3100,4300,.07),(.09,4400,3300,.06),(.17,3500,4900,.05),(.245,4700,3600,.05),(.31,3700,4700,.05)]):
    m=int(d*SR); x=np.arange(m)/m; f=f0+(f1-f0)*x+120*np.sin(2*np.pi*55*x*d); ph=2*np.pi*np.cumsum(f)/SR; e=np.sin(np.pi*x)**1.3
    k=int(t0*SR); o[k:k+m]+=(np.sin(ph)+.18*np.sin(2*ph))*e*(1-.12*i)
r=np.zeros(n)
for dl,ga in ((.021,.22),(.037,.15),(.061,.09)): q=int(dl*SR); r[q:]+=o[:-q]*ga
o=(o+r); o*=.7/abs(o).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o*32767).astype('<i2').tobytes()); w.close()
