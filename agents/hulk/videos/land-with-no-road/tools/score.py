"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
def oct_(tn, k): return [p + 12 * k for p in tn]

BEATS, FORM = 4, ["A", "B"]
A = "F#5:1.5 E5:.5 D5:1 A4:1 | C#5:1.5 D5:.5 E5:2 | D5:1.5 C#5:.5 B4:1 F#4:1 | A4:3 r:1 | B4:1 C#5:.5 D5:.5 F#5:2 | E5:1 D5:1 A4:2 | B4:1 D5:1 G5:1.5 F#5:.5 | E5:4"
B = "B5:2 A5:1 G5:1 | A5:1.5 G5:.5 E5:2 | F#5:1 G5:.5 F#5:.5 C#5:2 | D5:4 | G5:1 F#5:1 E5:1 B4:1 | C#5:1 E5:1 A5:2 | D5:1 F5:1 A5:2 | G5:2 E5:1 E5:1"
PARTS = {"A": dict(chords="Dadd9 A/C# Bm7 F#m7 Gmaj7 D/F# Em7 A7sus4".split(), melody={3: (A, 0, 84, 1.03), 5: (A, 0, 34, .9)}),
         "B": dict(chords="Gmaj7 A/G F#m7 Bm7 Em7 A7 Bbmaj7 C".split(), melody={3: (B, 0, 80, 1.03), 4: (B, -12, 66, 1.04)})}
def roll(bs, tn, n, k): s = [bs, tn[0], tn[1], tn[2], tn[0] + 12, tn[2], tn[1], tn[2]]; return [(i * .5, 1.2 if i else 3.8, p, 58 if i == 0 else 42 + (i == 4) * 6) for i, p in enumerate(s)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 46) for p in tn[:3]] + [(0, n * 1.02, bs, 50)]
def harp(bs, tn, n, k): s = tn[:3] + [p + 12 for p in tn[:3]]; return [(2 + i * .25, 1.5, p + 12, 42) for i, p in enumerate(s)] if k % 2 else []
PATTERN = {"A": {1: roll, 2: harp}, "B": {1: roll, 2: harp, 6: pad}}
MIX = {1: (0, 84, 56, 64), 2: (46, 78, 88, 80), 3: (73, 100, 70, 90), 4: (42, 74, 50, 80), 5: (0, 80, 60, 70), 6: (48, 60, 64, 90)}  # piano, harp, flute, cello, piano, strings
