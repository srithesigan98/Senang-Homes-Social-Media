"""Sounds made from scratch (numpy), nothing recorded. Usage: foley.py <sfx folder> <name>..."""
import sys,subprocess,numpy as np
SR=44100;rng=np.random.default_rng(5);T=lambda d:np.arange(int(SR*d))/SR
def band(x,lo,hi):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);f*=np.exp(-(np.log(np.maximum(q,1)/np.sqrt(lo*hi))/np.log(hi/lo)*1.7)**4);return np.fft.irfft(f,len(x))
def hoof(f0,v):
    t=T(.16);s=np.sin(2*np.pi*(f0*t+22*(1-np.exp(-t*60))/60*8))*np.exp(-t*34);n=band(rng.normal(size=len(t)),250,1400);return v*(s+.55*n/np.abs(n).max()*np.exp(-t*70))
def hooves():
    """four strides of a gallop, 0.667 s each, as the pictures run"""
    o=np.zeros(int(SR*2.9))
    for k in range(4):
        for d,f,v in((0,78,.8),(.11,92,.65),(.2,84,.75),(.33,70,1.)):
            h=hoof(f*rng.uniform(.96,1.04),v*rng.uniform(.88,1.));i=int(SR*(k*2/3+d));o[i:i+len(h)]+=h
    return o
def roar():
    """a crowd some way off"""
    t=T(1.9);o=np.zeros(len(t))
    for _ in range(46):
        f=rng.uniform(260,900);v=np.cumsum(f*(1+.05*np.sin(2*np.pi*rng.uniform(3,7)*t+rng.uniform(0,6)))/SR);o+=np.sign(np.sin(2*np.pi*v))*rng.uniform(.2,1)*np.clip(np.sin(np.pi*np.clip((t-rng.uniform(0,.5))/rng.uniform(.7,1.4),0,1)),0,1)
    o=band(o+rng.normal(size=len(t))*6,380,1500);return o*np.minimum(t/.25,1)*np.clip((1.9-t)/.8,0,1)
def plink(f=1050,d=.34):
    t=T(d);p=2*np.pi*np.cumsum(f*(1+.55*np.clip(t/.05,0,1)))/SR;return (np.sin(p)*np.exp(-t*17)+.3*np.sin(2.02*p)*np.exp(-t*30))*np.minimum(t/.002,1)
def bell():
    t=T(.9);o=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((1240,1,4),(2510,.6,6),(3730,.4,9),(5120,.25,14)));r=np.zeros(len(t)+int(SR*.5))
    for i in range(6):j=int(SR*i*.075);r[j:j+len(o)]+=o*.6
    return r
def pour():
    t=T(1.);return band(rng.normal(size=len(t)),900,5200)*np.minimum(t/.05,1)*np.clip((1-t)/.3,0,1)*(1+.4*np.sin(2*np.pi*11*t))
B={'hooves':hooves,'roar':roar,'plink':plink,'plunk':lambda:plink(520,.4),'bell':bell,'pour':pour}
for n in sys.argv[2:]:
    x=B[n]();x=(x/np.abs(x).max()*.82*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','128k',f'{sys.argv[1]}/{n}.mp3'],input=x,check=True)
