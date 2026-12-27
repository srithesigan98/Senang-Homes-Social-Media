"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
BEATS, FORM = 3, ['A', 'B', 'C']
PARTS = {"A": dict(chords='D A/C# Bm7 F#m7 Gmaj7 D/F# Em7 A7'.split(), melody={3: ('F#5:2 E5:.5 D5:.5 | E5:2 C#5:1 | D5:2 B4:1 | C#5:2 A4:1 | B4:1 D5:1 G5:1 | F#5:2 D5:1 | E5:1.5 F#5:.5 G5:1 | E5:3', 0, 82, 1.03)}),
         "B": dict(chords='Gmaj7 A/G F#m7 Bm7 Em7 A7 Dadd9 D7'.split(), melody={4: ('B5:2 A5:1 | A5:1.5 G5:.5 E5:1 | A5:2 F#5:1 | D5:3 | G5:1 B5:1 D6:1 | C#6:1.5 B5:.5 A5:1 | F#5:3 | r:2 A4:1', 0, 82, 1.05), 3: ('B5:2 A5:1 | A5:1.5 G5:.5 E5:1 | A5:2 F#5:1 | D5:3 | G5:1 B5:1 D6:1 | C#6:1.5 B5:.5 A5:1 | F#5:3 | r:2 A4:1', 0, 64, 1.03)}),
         "C": dict(chords='D A/C# Bm7 F#m7 Gmaj7 A7 Dadd9 A7'.split(), melody={3: ('F#5:2 E5:.5 D5:.5 | E5:2 C#5:1 | D5:2 B4:1 | C#5:2 A4:1 | B4:1 D5:1 G5:1 | E5:1 F#5:.5 E5:.5 C#5:1 | D5:3 | r:3', 0, 80, 1.03), 0: ('F#5:2 E5:.5 D5:.5 | E5:2 C#5:1 | D5:2 B4:1 | C#5:2 A4:1 | B4:1 D5:1 G5:1 | E5:1 F#5:.5 E5:.5 C#5:1 | D5:3 | r:3', 0, 54, 1.05)})}
def waltz(bs, tn, n, k): return [(0, 2.8, bs, 60)] + [(b, .9, p, 42) for b in (1, 2) for p in tn[-3:]]
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, n * .96, bs, 58)] + [(i * n / 6, n * .5, p, 40) for i, p in enumerate(s)]
def harp(bs, tn, n, k): u = [bs + 12, *tn[:3], *[p + 12 for p in tn[:3]], tn[0] + 24]; u = u + u[-2:0:-1]; m = n * 4; return [(i * .25, .9, u[i % len(u)], 44 - 10 * (i % 4 > 0)) for i in range(m)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
def low(bs, tn, n, k): return [(0, n * 1.0, bs, 58)]
def tiptoe(bs, tn, n, k): return [(0, .3, bs, 66), (1, .25, tn[1], 46), (2, .3, bs + 7, 56), (3, .25, tn[2], 46), (3.5, .2, tn[1], 36)]
PATTERN = {"A": {1: harp}, "B": {1: harp, 2: pad}, "C": {1: harp, 2: pad}}
MIX = {0: (0, 92, 70, 72), 1: (46, 96, 50, 80), 2: (49, 66, 64, 92), 3: (73, 92, 80, 92), 4: (48, 80, 58, 92)}  # piano, harp, strings, flute, high strings
