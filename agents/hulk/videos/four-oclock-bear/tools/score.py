"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
BEATS, FORM = 3, ['A', 'B', 'C']
PARTS = {"A": dict(chords='Gmaj7 Em7 Am7 D7 Bm7 Em7 Am7 D7'.split(), melody={3: ('D5:2 B4:1 | G4:3 | C5:2 A4:1 | F#4:2 A4:1 | D5:1.5 E5:.5 D5:1 | B4:2 G4:1 | A4:1 B4:1 C5:1 | A4:3', 0, 78, 1.02)}),
         "B": dict(chords='Cmaj7 D/C Bm7 Em7 Am7 D7 Gadd9 G7'.split(), melody={0: ('E5:2 G5:1 | F#5:1.5 E5:.5 D5:1 | D5:2 B4:1 | G4:3 | C5:1 E5:1 G5:1 | F#5:2 C5:1 | B4:3 | r:2 B4:1', 0, 66, 1.05), 4: ('E5:2 G5:1 | F#5:1.5 E5:.5 D5:1 | D5:2 B4:1 | G4:3 | C5:1 E5:1 G5:1 | F#5:2 C5:1 | B4:3 | r:2 B4:1', 0, 64, 1.02)}),
         "C": dict(chords='Gmaj7 Em7 Am7 D7 Cmaj7 D7 Gadd9 D7'.split(), melody={3: ('D5:2 B4:1 | G4:3 | C5:2 A4:1 | F#4:2 A4:1 | G4:1 B4:1 E5:1 | D5:1.5 C5:.5 A4:1 | G4:3 | r:3', 0, 74, 1.02), 0: ('D5:2 B4:1 | G4:3 | C5:2 A4:1 | F#4:2 A4:1 | G4:1 B4:1 E5:1 | D5:1.5 C5:.5 A4:1 | G4:3 | r:3', 12, 46, 1.05)})}
def waltz(bs, tn, n, k): return [(0, 2.8, bs, 60)] + [(b, .9, p, 42) for b in (1, 2) for p in tn[-3:]]
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, n * .96, bs, 58)] + [(i * n / 6, n * .5, p, 40) for i, p in enumerate(s)]
def harp(bs, tn, n, k): u = [bs + 12, *tn[:3], *[p + 12 for p in tn[:3]], tn[0] + 24]; u = u + u[-2:0:-1]; m = n * 4; return [(i * .25, .9, u[i % len(u)], 44 - 10 * (i % 4 > 0)) for i in range(m)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
def low(bs, tn, n, k): return [(0, n * 1.0, bs, 58)]
def tiptoe(bs, tn, n, k): return [(0, .3, bs, 66), (1, .25, tn[1], 46), (2, .3, bs + 7, 56), (3, .25, tn[2], 46), (3.5, .2, tn[1], 36)]
PATTERN = {"A": {1: waltz}, "B": {1: rolled, 2: pad}, "C": {1: waltz, 2: pad}}
MIX = {0: (0, 100, 70, 72), 1: (0, 84, 54, 68), 2: (49, 58, 64, 92), 3: (71, 92, 80, 84), 4: (42, 74, 46, 92)}  # piano, piano, strings, clarinet, cello
