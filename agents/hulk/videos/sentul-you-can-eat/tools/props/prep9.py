"""Props for "You can eat Sentul": the renders in out9/, printed as newsprint cut-outs. Usage: prep9.py <out> <s|l|w>"""
import sys; Q=sys.argv[2]; sys.argv[2]='none'; import prep3; from prep3 import *
prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out9/'
if 's' in Q: pobj('santol','santol',.8,.05,1.,1.1,cell=5.5,mix=.42,rim=7,vk=.98); pobj('santolh','santolh',.8,.05,1.,1.1,cell=5.5,mix=.42,rim=7,vk=.98)
if 'l' in Q: pobj('loco','loco',.8,.02,.8,.9,cell=5.5,mix=.42,rim=8,vk=1.05); pobj('rocks','rocks',.8,.05,1.,1.1,cell=5.5,mix=.42,rim=7)
if 'w' in Q: pobj('shed','shed',.8,.05,1.,1.1,cell=5,mix=.4,rim=7,vk=1.02)
