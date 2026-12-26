"""Prints the props of "Put the broom down" as newsprint cut-outs. Usage: print12.py <folder of raw PNGs> <out>
Needs prep.py (videos/racetrack-under-klcc/tools/props) and prep3.py (videos/rm600k-biggest-area/tools/props) on PYTHONPATH."""
import sys; RAW, OUT = sys.argv[1], sys.argv[2]; sys.argv = ["", OUT, "none"]
import prep3; from prep3 import *
prep.S = RAW + "/"
DY["orange"] = ["#2a1207", "#b84f0c", "#f08a24", "#fcc684"]; DY["gold"] = ["#2a1c07", "#c07c10", "#f0b22f", "#fce7a0"]
P = lambda n, k=.7, lo=.05, hi=1., g=1.1, **w: pobj(n, n, k, lo, hi, g, **{**dict(cell=5.5, mix=.42, rim=8), **w})
prep.KEEP |= {"goat", "jaw"}  # one frame for both, so the jaw sits where it belongs
P("goat", .8, .12, 1.02, 1.35, warm="kraft", raw=True); P("jaw", .8, .12, 1.02, 1.35, warm="kraft", raw=True)
P("brh", .7, warm="kraft"); P("brb", .75, vk=.95, rim=9); P("robot", .75); P("belly", .6, .0, .7, 1.0); P("wheel", .6, .0, .6, .9, rim=6)
P("bag", .75, .02, .62, .95); P("dust", .75, .1, .95, 1.1, facet=2.4); P("orange", .6, warm="orange", vk=.95); P("coin", .5, warm="gold", cell=5, rim=6, facet=2.4, vk=.95); P("lantern", .7, vk=.95)
P("fu", .75, warm="gold", vk=.93, mix=.3, rim=10)
for n in ("dao1", "dao2"): P(n, .45, .0, 1.2, 1.0, mix=.3)
