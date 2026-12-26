"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
def oct_(tn, k): return [p + 12 * k for p in tn]

BEATS, FORM = 3, ["A", "B", "C"]
A = "C5:1.5 D5:.5 C5:1 | G4:3 | A4:1.5 Bb4:.5 A4:1 | E4:3 | D5:1.5 E5:.5 F5:1 | C5:2 A4:1 | Bb4:1 A4:1 G4:1 | G4:2 C5:1"
B = "F5:2 D5:1 | E5:1.5 D5:.5 C5:1 | C5:2 A4:1 | D5:3 | Bb4:1 D5:1 F5:1 | E5:1.5 D5:.5 E5:1 | C5:3 | r:2 C5:1"
C = "C5:1.5 D5:.5 C5:1 | G4:3 | A4:1.5 Bb4:.5 A4:1 | E4:3 | D5:1 F5:1 A5:1 | G5:1.5 F5:.5 E5:1 | F5:3 | r:3"
PARTS = {"A": dict(chords="Fmaj7 C/E Dm7 Am7 Bbmaj7 F/A Gm7 C7".split(), melody={0: (A, 12, 74, 1.05)}),
         "B": dict(chords="Bbmaj7 C/Bb Am7 Dm7 Gm7 C7 Fadd9 F7".split(), melody={0: (B, 0, 60, 1), 3: (B, 12, 66, 1.02)}),
         "C": dict(chords="Fmaj7 C/E Dm7 Am7 Bbmaj7 C7 Fadd9 C7".split(), melody={0: (C, 12, 76, 1.05), 3: (C, 0, 52, 1.02)})}
def waltz(bs, tn, n, k): return [(0, 2.8, bs, 62)] + [(b, .9, p, 44) for b in (1, 2) for p in tn[-3:]]
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, 2.9, bs, 60)] + [(i * .5, 1.4, p, 40) for i, p in enumerate(s)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
PATTERN = {"A": {1: waltz}, "B": {1: rolled, 2: pad}, "C": {1: rolled, 2: pad}}
MIX = {0: (0, 104, 68, 70), 1: (0, 84, 54, 66), 2: (49, 62, 64, 90), 3: (73, 84, 80, 96)}  # piano, piano, strings, flute
