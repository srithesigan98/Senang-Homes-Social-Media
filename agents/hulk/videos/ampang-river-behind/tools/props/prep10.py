"""Props for "There's a river behind this word": the renders in out10/, printed as newsprint cut-outs. Usage: prep10.py <out> <d|h|b|c|m|a>"""
import sys; Q=sys.argv[2]; sys.argv[2]='none'; import prep3; from prep3 import *
prep.S='/tmp/claude-0/s/506192911112/scratchpad/r3/out10/'
P=lambda n,**k: pobj(n,n,.8,.05,1.,1.1,**{**dict(cell=5.5,mix=.42,rim=7),**k})
if 'd' in Q: [P(f'dam{i}',rim=5) for i in range(3)]
if 'h' in Q: P('hat',cell=5,rim=8); P('hatside',cell=5,rim=8); P('cork')
if 'b' in Q: P('boat10',rim=6); P('boat7',rim=6)
if 'c' in Q: P('can'); P('dulang'); P('mozz',rim=8)
if 'a' in Q: [P(f'car{i}',cell=5) for i in range(4)]
