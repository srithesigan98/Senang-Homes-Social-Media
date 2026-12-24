"""Props for "Don't pull this brick": the renders in out8/, printed as newsprint cut-outs. Usage: prep8.py <out> <b|h|k|w>"""
import sys; Q=sys.argv[2]; sys.argv[2]='none'; import prep3; from prep3 import *
prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out8/'
if 'b' in Q:
    for i in range(3): pobj(f'brick{i}',f'brick{i}',.72,.05,1.,1.1,cell=5.5,mix=.42,rim=7,vk=1.02)
    for i in range(4): pobj(f'brickv{i}',f'brickv{i}',.62,.05,1.,1.1,cell=5,mix=.42,rim=6,vk=1.02)
if 'h' in Q:
    for i in range(3): pobj(f'hut{i}',f'hut{i}',.72,.05,1.,1.1,cell=5,mix=.42,rim=7,warm='kraft',vk=.98)
    pobj('oil','oil',.6,.05,1.,1.1,cell=5,mix=.42,rim=6); pobj('hammer','hammer',.72,.05,1.,1.1,cell=5,mix=.42,rim=6,warm='kraft'); pobj('spade','spade',.7,.05,1.,1.1,cell=5,mix=.42,rim=6,warm='kraft')
if 'k' in Q: pobj('kiln','kiln',.72,.05,1.,1.1,cell=5,mix=.42,rim=7,vk=.98)
if 'w' in Q: pobj('bsas','bsas',.78,.05,1.,1.1,cell=4.5,mix=.36,rim=7,vk=1.04)
