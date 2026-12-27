"""Melody, chords and players. A melody line is bars split by |, notes as name:beats. Written for this film."""
BEATS, FORM = 3, ["A", "B", "C"]
A = "F#4:1 A4:1 B4:1 | A4:3 | D5:1.5 B4:.5 A4:1 | F#4:3 | G4:1 B4:1 D5:1 | E5:2 D5:1 | B4:1.5 A4:.5 F#4:1 | E4:3"
B = "D5:2 C#5:1 | A4:3 | B4:1.5 A4:.5 G4:1 | F#4:3"
C = "B4:1 D5:1 F#5:1 | E5:2 C#5:1 | A4:1 C#5:1 E5:1 | D5:3 | G5:1.5 F#5:.5 E5:1 | C#5:1 D5:1 E5:1 | F#5:1.5 E5:.5 D5:1 | B4:3 | G5:1 F#5:1 D5:1 | E5:2 A4:1 | B4:1 A4:1 E4:1 | A4:3"
PARTS = {"A": dict(chords="Dadd9 D/F# Bm7 F#m7 Gmaj7 Em7 Gadd9 A7sus4".split(), melody={0: (A, 12, 72, 1.05), 3: (A, 0, 50, 1.02)}),
         "B": dict(chords="Bm7 F#m7 Em7 Bm7".split(), melody={3: (B, 0, 74, 1.02)}),
         "C": dict(chords="Gmaj7 A7 F#m7 Bm7 Em7 A7 Dadd9 Gmaj7 Gmaj7 A7 Gadd9 A7sus4".split(), melody={0: (C, 0, 62, 1.05), 5: (C, 12, 66, 1.02)})}
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, n * .96, bs, 58)] + [(i * n / 6, n * .5, p, 42) for i, p in enumerate(s)]
def guitar(bs, tn, n, k): return [(0, 2.6, bs, 60), (.5, 1.6, tn[0], 44), (1, 1.6, tn[1], 48), (1.5, 1.2, tn[2], 44), (2, .9, tn[1], 46), (2.5, .5, tn[2], 40)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
def low(bs, tn, n, k): return [(0, n * 1.0, bs, 58)]
PATTERN = {"A": {1: guitar, 2: pad}, "B": {2: pad, 4: low}, "C": {1: guitar, 2: pad, 4: low}}
MIX = {0: (0, 100, 70, 78), 1: (24, 92, 52, 66), 2: (49, 62, 64, 94), 3: (68, 78, 80, 92), 4: (42, 68, 46, 90), 5: (73, 82, 78, 96)}  # piano, nylon guitar, strings, oboe, cello, flute
