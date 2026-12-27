"""Melody, chords and players. A melody line is bars split by |, notes as name:beats.
A: a small seaside waltz with one wrong step in it. B: the stranger and the ledger, tiptoe. C: the scale and the three courts, climbing. D: the locked gate, the waltz again, slower and lower, left open for part two."""
BEATS, FORM = 3, ['A', 'B', 'C', 'D']
PARTS = {"A": dict(chords='Dm7 Am7 Bbmaj7 F/A Gm7 Dm7'.split(), melody={0: ('A5:1.5 G5:.5 F5:1 | E5:2 C5:1 | D5:1 F5:1 A5:1 | G5:.5 F5:.5 C5:2 | Bb4:1 D5:1 G5:1 | F5:2 E5:1', 0, 72, 1.06)}),
         "B": dict(chords='Gm A7 Dm Gm Bb A7'.split(), melody={3: ('G4:1 r:1 Bb4:1 | A4:1 r:1 C#5:1 | D5:1 r:.5 E5:.5 F5:1 | D5:2 Bb4:1 | F5:1 D5:1 Bb4:1 | A4:3', 0, 74, .7)}),
         "C": dict(chords='Bbmaj7 C7 Am7 Dm Gm7 A7'.split(), melody={3: ('D5:1 F5:1 A5:1 | G5:2 E5:1 | C5:1 E5:1 G5:1 | F5:2 D5:1 | Bb5:1 A5:1 G5:1 | A5:3', 0, 78, 1.03), 0: ('D5:1 F5:1 A5:1 | G5:2 E5:1 | C5:1 E5:1 G5:1 | F5:2 D5:1 | Bb5:1 A5:1 G5:1 | A5:3', 0, 56, 1.06)}),
         "D": dict(chords='Dm Bbmaj7 Gm7 F/A Bbmaj7 A7sus4'.split(), melody={0: ('A4:1.5 G4:.5 F4:1 | D5:3 | Bb4:1 A4:1 G4:1 | C5:2 A4:1 | D5:1 E5:1 F5:1 | E5:3', 0, 70, 1.06), 4: ('r:3 | F4:3 | D4:3 | C4:3 | D4:3 | E4:3', 0, 66, 1.02)})}
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, n * .96, bs, 56)] + [(i * n / 6, n * .5, p, 38) for i, p in enumerate(s)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
def low(bs, tn, n, k): return [(0, n * 1.0, bs, 58)]
def tiptoe(bs, tn, n, k): return [(0, .3, bs, 66), (1, .25, tn[1], 46), (1.5, .2, tn[2], 36), (2, .3, bs + 7, 54), (2.5, .2, tn[1], 36)]
def climb(bs, tn, n, k): u = [bs + 12, tn[0], tn[1], tn[2], tn[0] + 12, tn[1] + 12]; return [(0, n * .96, bs, 60)] + [(i * .5, .7, p, 42 + 3 * i) for i, p in enumerate(u)]
PATTERN = {"A": {1: rolled}, "B": {1: tiptoe, 2: pad}, "C": {1: climb, 2: pad, 4: low}, "D": {1: rolled, 2: pad}}
MIX = {0: (0, 104, 70, 78), 1: (0, 82, 54, 74), 2: (49, 62, 64, 94), 3: (71, 84, 80, 90), 4: (42, 74, 46, 90)}  # piano, piano, strings, clarinet, cello
