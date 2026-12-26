"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
def oct_(tn, k): return [p + 12 * k for p in tn]

BEATS, FORM = 4, ["A", "B"]
A = "E5:.5 r:.5 C5:.5 B4:.5 A4:1 E4:1 | A4:.5 r:.5 C5:.5 E5:.5 G5:2 | G5:1 E5:.5 D5:.5 C5:1 G4:1 | D5:3 r:1 | E5:.5 r:.5 C5:.5 B4:.5 A4:1 C5:1 | F5:1 E5:.5 C5:.5 A4:2 | D5:1 F5:1 A5:1 F5:1 | E5:2 G#4:1 B4:1"
B = "A5:1.5 G5:.5 F5:1 C5:1 | B4:1 D5:1 G5:2 | E5:1 D5:.5 B4:.5 G4:2 | C5:3 r:1 | F5:1.5 E5:.5 D5:1 A4:1 | B4:1 D5:1 F5:1 B4:1 | E5:3 D5:1 | B4:2 E5:2"
PARTS = {"A": dict(chords="Am9 Fmaj7 C/G G Am7 Fmaj7 Dm7 E7".split(), melody={0: (A, 0, 78, 1), 3: (A, 12, 44, .8)}),
         "B": dict(chords="Fmaj7 G Em7 Am Dm7 G7 Cmaj7 E7".split(), melody={0: (B, 0, 72, 1.02), 4: (B, 0, 70, 1.03)})}
def drops(bs, tn, n, k): s = [tn[0], tn[2], tn[1], tn[2], tn[0] + 12, tn[2], tn[1], tn[2]]; return [(i * .5, .45, p + 12, 40 + (i % 4 == 0) * 10) for i, p in enumerate(s)]
def left(bs, tn, n, k): return [(0, 1.9, bs, 60), (2, 1.9, bs + (7 if bs < 47 else -5), 50)] + [(1, .9, p, 40) for p in tn[:3]] + [(3, .9, p, 40) for p in tn[:3]]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 42) for p in tn[:3]]
PATTERN = {"A": {1: left, 2: drops}, "B": {1: left, 2: drops, 5: pad}}
MIX = {0: (0, 100, 66, 74), 1: (0, 82, 56, 66), 2: (45, 74, 84, 80), 3: (10, 70, 76, 96), 4: (68, 80, 52, 92), 5: (49, 60, 64, 96)}  # piano, piano, pizzicato, music box, oboe, strings
