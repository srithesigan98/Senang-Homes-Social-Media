# two extra sounds, synthesised here: a steamboat horn and a small splash
import numpy as np, soundfile as sf, sys
from scipy.signal import butter,sosfilt
SR=48000; rng=np.random.default_rng(4); t=np.arange(int(.85*SR))/SR
h=sum(np.sin(2*np.pi*f*k*t+k)/k**1.2 for f in (155.6,196.0,233.1) for k in range(1,9)); e=np.minimum(1,t/.05)*np.minimum(1,(.85-t)/.18)*(1+.04*np.sin(2*np.pi*6*t)); h=sosfilt(butter(2,1500,fs=SR,output='sos'),h)*e; sf.write(sys.argv[1]+'/horn.wav',h/np.abs(h).max()*.8,SR)
t=np.arange(int(.6*SR))/SR; n=rng.standard_normal(len(t)); s=sosfilt(butter(2,[500,3200],'band',fs=SR,output='sos'),n)*np.exp(-t*8)*np.minimum(1,t/.02)
for _ in range(7):
    p=rng.uniform(.08,.4); f=rng.uniform(500,1100); u=np.clip(t-p,0,None); s+=.5*np.sin(2*np.pi*(f*u+900*u*u))*np.exp(-u*45)*(t>p)
sf.write(sys.argv[1]+'/splash.wav',s/np.abs(s).max()*.7,SR)
