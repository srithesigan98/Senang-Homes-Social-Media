"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
def oct_(tn, k): return [p + 12 * k for p in tn]

BEATS, FORM = 3, ["A", "B", "C"]
A = "A4:1 D5:1 F5:1 | E5:1.5 D5:.5 Bb4:1 | C#5:2 E5:1 | D5:3 | D5:1 F5:1 A5:1 | G5:1.5 F5:.5 C5:1 | Bb4:1 D5:1 G5:1 | E5:3"
B = "A5:2 F5:1 | G5:1.5 F5:.5 E5:1 | F5:1 E5:1 D5:1 | C5:3 | D5:1.5 C5:.5 Bb4:1 | A4:1 C5:1 F5:1 | D5:1 Bb4:1 D5:1 | C#5:2 E5:1"
C = "A4:1 D5:1 F5:1 | E5:1.5 D5:.5 Bb4:1 | C#5:2 E5:1 | D5:3 | D5:1 F5:1 A5:1 | G5:1.5 F5:.5 E5:1 | D5:3 | r:2 A4:1"
PARTS = {"A": dict(chords="Dm Gm/D A7 Dm Bbmaj7 F/A Gm7 A7".split(), melody={3: (A, 0, 80, 1.02)}),
         "B": dict(chords="F C/E Dm7 Am Bb F Gm7 A7".split(), melody={4: (B, 0, 70, 1.03), 0: (B, 12, 46, .9)}),
         "C": dict(chords="Dm Gm/D A7 Dm Bbmaj7 Gm7 Dm A7".split(), melody={3: (C, 0, 78, 1.02), 0: (C, 12, 48, .9)})}
def guitar(bs, tn, n, k): return [(0, 2.8, bs, 70), (1, .8, tn[0], 48), (1.03, .8, tn[1], 48), (1.06, .8, tn[2], 50), (2, .8, tn[0], 44), (2.03, .8, tn[1], 44), (2.06, .8, tn[2], 46)]
def pick(bs, tn, n, k): s = [bs, tn[0], tn[1], tn[2], tn[1], tn[0]]; return [(i * .5, 1.3, p, 66 if i == 0 else 48) for i, p in enumerate(s)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]]
PATTERN = {"A": {1: guitar}, "B": {1: pick, 2: pad}, "C": {1: guitar, 2: pad}}
MIX = {0: (0, 80, 78, 80), 1: (24, 108, 56, 64), 2: (49, 56, 64, 92), 3: (71, 92, 68, 84), 4: (21, 60, 62, 84)}  # piano, nylon guitar, strings, clarinet, accordion
