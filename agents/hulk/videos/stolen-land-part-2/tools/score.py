"""Melody, chords and players. A melody line is bars split by |, notes as name:beats.
The waltz of part 1 comes back. A: the letter, the old tune, unsure. B: the hand at night, tiptoe. C: the door and the five judges, climbing. D: the field, the same tune at last in a major key. E: home, and one more letter."""
BEATS, FORM = 3, ['A', 'B', 'C', 'D', 'E']
PARTS = {"A": dict(chords='Dm7 Am7 Bbmaj7 A7sus4'.split(), melody={0: ('A4:1.5 G4:.5 F4:1 | E4:2 C5:1 | D5:1 F5:1 A5:1 | G5:1 E5:2', 0, 70, 1.06)}),
         "B": dict(chords='Dm Gm A7 Dm Gm A7'.split(), melody={3: ('D5:1 r:1 F5:1 | D5:1 r:.5 C#5:.5 Bb4:1 | A4:1 r:1 C#5:1 | D5:2 A4:1 | Bb4:1 A4:1 G4:1 | A4:3', 0, 72, .74)}),
         "C": dict(chords='Bbmaj7 C7 Am7 Dm C7sus4'.split(), melody={3: ('D5:1 F5:1 Bb5:1 | A5:2 G5:1 | C5:1 E5:1 A5:1 | G5:2 F5:1 | G5:1 A5:1 Bb5:1', 0, 74, 1.03), 0: ('D5:1 F5:1 Bb5:1 | A5:2 G5:1 | C5:1 E5:1 A5:1 | G5:2 F5:1 | G5:1 A5:1 Bb5:1', 0, 56, 1.06)}),
         "D": dict(chords='F Bbmaj7 F/A C7 Dm7'.split(), melody={0: ('A5:1.5 G5:.5 F5:1 | D6:2 C6:1 | A5:1 C6:1 F6:1 | E6:1 D6:1 C6:1 | A5:2 F5:1', 0, 78, 1.06), 4: ('C4:3 | D4:3 | F4:3 | E4:2 C4:1 | D4:3', 0, 68, 1.02)}),
         "E": dict(chords='Gm7 Bbmaj7 F A7sus4'.split(), melody={3: ('Bb4:1 A4:1 G4:1 | F4:1 D5:2 | C5:1 F5:1 A5:1 | G5:2 E5:1', 0, 68, 1.03), 0: ('r:3 | r:1 F5:1 D5:1 | C5:3 | r:1 E5:1 G5:1', 0, 58, 1.06)})}
def rolled(bs, tn, n, k): s = [bs + 12, tn[0], tn[1], tn[2], tn[1] + 12, tn[2]]; return [(0, n * .96, bs, 56)] + [(i * n / 6, n * .5, p, 38) for i, p in enumerate(s)]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 40) for p in tn[:3]] + [(0, n * 1.02, bs + 12, 42)]
def low(bs, tn, n, k): return [(0, n * 1.0, bs, 58)]
def tiptoe(bs, tn, n, k): return [(0, .3, bs, 66), (1, .25, tn[1], 46), (1.5, .2, tn[2], 36), (2, .3, bs + 7, 54), (2.5, .2, tn[1], 36)]
def climb(bs, tn, n, k): u = [bs + 12, tn[0], tn[1], tn[2], tn[0] + 12, tn[1] + 12]; return [(0, n * .96, bs, 60)] + [(i * .5, .7, p, 42 + 3 * i) for i, p in enumerate(u)]
PATTERN = {"A": {1: rolled}, "B": {1: tiptoe, 2: pad}, "C": {1: climb, 2: pad, 4: low}, "D": {1: climb, 2: pad}, "E": {1: rolled, 2: pad}}
MIX = {0: (0, 104, 70, 78), 1: (0, 82, 54, 74), 2: (49, 62, 64, 94), 3: (71, 84, 80, 90), 4: (42, 74, 46, 90)}  # piano, piano, strings, clarinet, cello
