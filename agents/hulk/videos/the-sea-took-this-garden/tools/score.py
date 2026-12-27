"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
BEATS, FORM = 3, ['A', 'B']
PARTS = {"A": dict(chords='Bbmaj7 Gm7 Ebmaj7 F7sus4 Dm7 Gm7 Cm7 F7'.split(), melody={0: ('F5:2 D5:1 | Bb4:3 | G4:1 Bb4:1 D5:1 | C5:3 | F5:1.5 G5:.5 A5:1 | G5:2 D5:1 | Eb5:1 D5:1 C5:1 | C5:2 A4:1', 0, 72, 1.06), 3: ('F5:2 D5:1 | Bb4:3 | G4:1 Bb4:1 D5:1 | C5:3 | F5:1.5 G5:.5 A5:1 | G5:2 D5:1 | Eb5:1 D5:1 C5:1 | C5:2 A4:1', 12, 38, 1.02)}),
         "B": dict(chords='Ebmaj7 F/Eb Dm7 Gm7 Cm7 F7 Bbadd9 F7sus4'.split(), melody={4: ('G5:2 Bb5:1 | A5:1.5 G5:.5 F5:1 | F5:2 D5:1 | Bb4:3 | Eb5:1 G5:1 Bb5:1 | A5:1 G5:1 Eb5:1 | D5:3 | r:3', -12, 86, 1.03), 0: ('G5:2 Bb5:1 | A5:1.5 G5:.5 F5:1 | F5:2 D5:1 | Bb4:3 | Eb5:1 G5:1 Bb5:1 | A5:1 G5:1 Eb5:1 | D5:3 | r:3', 0, 62, 1.06)})}
def waltz(bs, tn, n, k): return [(0, 2.8, bs, 60)] + [(b, .9, p, 42) for b in (1, 2) for p in tn[-3:]]
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, n * .96, bs, 58)] + [(i * n / 6, n * .5, p, 40) for i, p in enumerate(s)]
def harp(bs, tn, n, k): u = [bs + 12, *tn[:3], *[p + 12 for p in tn[:3]], tn[0] + 24]; u = u + u[-2:0:-1]; m = n * 4; return [(i * .25, .9, u[i % len(u)], 44 - 10 * (i % 4 > 0)) for i in range(m)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
def low(bs, tn, n, k): return [(0, n * 1.0, bs, 58)]
def tiptoe(bs, tn, n, k): return [(0, .3, bs, 66), (1, .25, tn[1], 46), (2, .3, bs + 7, 56), (3, .25, tn[2], 46), (3.5, .2, tn[1], 36)]
PATTERN = {"A": {1: harp, 2: pad}, "B": {1: harp, 2: pad}}
MIX = {0: (0, 98, 70, 80), 1: (46, 88, 50, 90), 2: (89, 54, 64, 96), 3: (8, 78, 82, 96), 4: (42, 96, 48, 92)}  # piano, harp, warm pad, celesta, cello
