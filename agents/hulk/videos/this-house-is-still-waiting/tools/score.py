"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
BEATS, FORM = 3, ['A', 'B']
PARTS = {"A": dict(chords='Am7 Em7 Fmaj7 C/E Dm7 Am7 Fmaj7 G7sus4'.split(), melody={0: ('C5:1.5 D5:.5 E5:1 | B4:3 | A4:1 C5:1 F5:1 | E5:2 C5:1 | D5:1.5 C5:.5 A4:1 | C5:2 E4:1 | A4:1 B4:1 C5:1 | D5:3', 0, 74, 1.06)}),
         "B": dict(chords='Fmaj7 G/F Em7 Am7 Dm7 G7 Cadd9 E7'.split(), melody={3: ('A5:2 G5:.5 F5:.5 | G5:2 D5:1 | G5:1.5 E5:.5 B4:1 | C5:3 | F5:1 E5:1 D5:1 | D5:1 G5:1 F5:1 | E5:3 | r:3', 0, 80, 1.03), 0: ('A5:2 G5:.5 F5:.5 | G5:2 D5:1 | G5:1.5 E5:.5 B4:1 | C5:3 | F5:1 E5:1 D5:1 | D5:1 G5:1 F5:1 | E5:3 | r:3', 0, 58, 1.06)})}
def waltz(bs, tn, n, k): return [(0, 2.8, bs, 60)] + [(b, .9, p, 42) for b in (1, 2) for p in tn[-3:]]
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, n * .96, bs, 58)] + [(i * n / 6, n * .5, p, 40) for i, p in enumerate(s)]
def harp(bs, tn, n, k): u = [bs + 12, *tn[:3], *[p + 12 for p in tn[:3]], tn[0] + 24]; u = u + u[-2:0:-1]; m = n * 4; return [(i * .25, .9, u[i % len(u)], 44 - 10 * (i % 4 > 0)) for i in range(m)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
def low(bs, tn, n, k): return [(0, n * 1.0, bs, 58)]
def tiptoe(bs, tn, n, k): return [(0, .3, bs, 66), (1, .25, tn[1], 46), (2, .3, bs + 7, 56), (3, .25, tn[2], 46), (3.5, .2, tn[1], 36)]
PATTERN = {"A": {1: rolled}, "B": {1: rolled, 2: pad, 4: low}}
MIX = {0: (0, 104, 70, 78), 1: (0, 82, 54, 74), 2: (49, 66, 64, 94), 3: (68, 84, 80, 92), 4: (42, 70, 46, 90)}  # piano, piano, strings, oboe, cello
