"""Melody, chords and players. A melody line is bars split by |, notes as name:beats."""
def oct_(tn, k): return [p + 12 * k for p in tn]

BEATS, FORM = 4, ["A", "B", "A2"]
A = "E4:.5 G4:.5 B4:.5 E5:.5 D#5:1 r:1 | E5:.5 D#5:.5 E5:.5 B4:.5 G4:1 r:1 | F#4:.5 A4:.5 B4:.5 D#5:.5 C5:1 r:1 | B4:.5 C5:.5 B4:.5 A4:.5 F#4:1 r:1 | E4:.5 G4:.5 B4:.5 E5:.5 G5:1 r:1 | F#5:.5 E5:.5 C5:.5 A4:.5 E5:1 r:1 | D#5:.5 C5:.5 B4:.5 A4:.5 F#4:.5 D#4:.5 F#4:1 | E4:1 r:1 B4:.5 E5:.5 r:1"
B = "B4:1.5 C5:.5 D5:2 | A4:1.5 B4:.5 A4:2 | G4:1.5 A4:.5 B4:1 E5:1 | D5:3 r:1 | E5:1.5 D5:.5 C5:1 G4:1 | B4:2 D5:2 | C5:1 B4:1 A4:1 E5:1 | D#5:2 F#5:2"
PARTS = {"A": dict(chords="Em Em B7 B7 Em Am B7 Em".split(), melody={3: (A, 0, 82, .62), 4: (A, 24, 40, .5)}),
         "B": dict(chords="G D/F# Em7 Bm C G/B Am7 B7".split(), melody={5: (B, 0, 78, 1.02)}),
         "A2": dict(chords="Em Em B7 B7 Em Am B7 Em".split(), melody={3: (A, 0, 80, .62), 6: (A, 12, 62, .6)})}
def sneak(bs, tn, n, k): return [(0, .5, bs, 74), (2, .5, bs + (7 if bs < 46 else -5), 66)] + [(b, .4, p, 50) for b in (1, 3) for p in tn[:3]]
def pad(bs, tn, n, k): return [(0, n * 1.02, p, 48) for p in tn[:3]] + [(0, n * 1.02, bs, 52)]
def pluck(bs, tn, n, k): return [(i * .5, .8, p, 40) for i, p in enumerate([tn[0], tn[1], tn[2], tn[1]] * 2)]
def tuba(bs, tn, n, k): return [(0, .7, bs, 64), (2, .7, bs + (7 if bs < 46 else -5), 56)]
PATTERN = {"A": {1: sneak, 2: tuba}, "B": {7: pad, 8: pluck}, "A2": {1: sneak, 2: tuba}}
MIX = {1: (45, 104, 58, 60), 2: (70, 74, 74, 60), 3: (71, 96, 66, 70), 4: (9, 60, 80, 90), 5: (68, 88, 60, 90), 6: (72, 70, 84, 80), 7: (48, 60, 64, 90), 8: (46, 74, 44, 80)}  # pizzicato, bassoon, clarinet, glockenspiel, oboe, piccolo, strings, harp
