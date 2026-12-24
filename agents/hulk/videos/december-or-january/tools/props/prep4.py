import sys; Q=sys.argv[2]; sys.argv[2]='none'; import prep3; from prep3 import *
prep.S=S='/tmp/claude-0/s/506192911112/scratchpad/r3/out4/'
AQUA=['#12323a','#2f8f95','#a9d9d2','#f3f8ee']; HOT=['#2a0f08','#a83018','#e4512b','#f7a583']
if Q=='a':
    for n in('cald','calj'): pobj(n,n,.72,.02,1.06,1.05,cell=5.5,mix=.4)
    pobj('duty','duty',.62,.0,1.0,1.0,cell=5,mix=.4,rim=0); pobj('clip','clip',.86,.05,1.05,1.05,warm='kraft',cell=6,mix=.4)
if Q=='b':
    for n in('trapo','traps'): pobj(n,n,.9,.05,1.0,1.1,warm='kraft',cell=6)
    pobj('rubber','rubber',.8,.05,1.0,1.1,warm='kraft'); pobj('mag','mag',.75,.05,1.0,1.1); pobj('pen','pen',.42,.03,.9,1.0)
if Q=='c':
    for n in('scio','scic'): pobj(n,n,.72,.05,.95,1.1)
    for n,o in(('f1','h_fist'),('f4','h_grip'),('f5','h_hold'),('arm','arm')): obj(n,o,.62 if n!='arm' else .34,BW,.12,.86,1.1,cell=6)
if Q=='d':
    obj('g_dress','dress',.7,HOT,.1,.85,1.0,cell=6); obj('g_blouse','blouse',.7,AQUA,.12,.95,1.1,cell=5.5)
    prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out3/'; obj('g_coat','coat',.72,['#0f1113','#2c3136','#5b6268','#aab0b2'],.02,.8,1.0,cell=6)
