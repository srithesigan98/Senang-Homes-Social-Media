#!/usr/bin/env python3
"""The score, written for this film: melody and chords below, played by FluidSynth with the FluidR3 GM soundfont (MIT licence).
Usage: music.py <out.wav>. The tempo is fitted so that a whole number of bars fills the film; the piece is played twice and the second pass is kept, so its last echo runs into its first note."""
import json, random, re, struct, subprocess, sys, tempfile
from pathlib import Path
R = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(R / "tools")); sys.dont_write_bytecode = True
from score import BEATS, FORM, PARTS, MIX, PATTERN  # noqa
FILM = json.loads(re.search(r"window.CUES = (.*);", (R / "assets/lib/cues.js").read_text()).group(1))["film"]
SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
N = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def pitch(s): return 12 * (int(s[-1]) + 1) + N[s[0]] + s.count("#") - s[1:].count("b")
Q = {"": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "m7": (0, 3, 7, 10), "maj7": (0, 4, 7, 11), "add9": (0, 4, 7, 14), "m9": (0, 3, 7, 14), "sus4": (0, 5, 7), "7sus4": (0, 5, 7, 10)}
def chord(c):
    a, _, b = c.partition("/"); m = re.match(r"([A-G][#b]?)(.*)", a); r = pitch(m[1] + "3"); bass = pitch((b or m[1]) + "2")
    tones = sorted({(r + q - 55) % 12 + 55 for q in Q[m[2]]}); return bass if bass >= 38 else bass + 12, tones, r % 12
rnd = random.Random(11); bars = [b for s in FORM for b in range(len(PARTS[s]["chords"]))]; n = len(bars); bar = FILM / n; beat = bar / BEATS
EV = {}  # channel -> notes (start s, length s, pitch, velocity)
def note(ch, t, d, p, v): EV.setdefault(ch, []).append((max(0, t + rnd.gauss(0, .006)), d, p, int(max(18, min(120, v + rnd.gauss(0, 4))))))
t0 = 0
for si, s in enumerate(FORM):
    P = PARTS[s]; L = len(P["chords"])
    for k, c in enumerate(P["chords"]):
        bs, tn, _ = chord(c); t = t0 + k * bar; sw = 1 + .12 * (k / L)
        for ch, how in PATTERN[s].items(): PLAY = how(bs, tn, BEATS, k); [note(ch, t + b * beat, d * beat, p, v * sw) for b, d, p, v in PLAY]
    for ch, (line, sh, vel, leg) in P["melody"].items():
        for k, b in enumerate(line.split("|")):
            x = 0
            for w in b.split():
                p, d = w.split(":"); d = float(d)
                if p != "r": note(ch, t0 + (k * BEATS + x) * beat, d * beat * leg, pitch(p) + sh, vel * (1.07 if x == 0 else 1) * (1 + .1 * (k % 4) / 4))
                x += d
            assert abs(x - BEATS) < .01, (s, ch, k, b, x)
    t0 += L * bar
def var(x):
    o = [x & 127]; x >>= 7
    while x: o.insert(0, x & 127 | 128); x >>= 7
    return bytes(o)
TPS = 960  # ticks a second: 120 bpm, 480 a beat
def track(ch, prog, vol, pan, rev):
    e = [(0, bytes([0xC0 | ch, prog])), (0, bytes([0xB0 | ch, 7, vol])), (0, bytes([0xB0 | ch, 10, pan])), (0, bytes([0xB0 | ch, 91, rev]))]
    for lap in (0, 1):
        for t, d, p, v in EV.get(ch, []): a = (t + lap * FILM) * TPS; e += [(round(a), bytes([0x90 | ch, p, v])), (round(a + max(d, .05) * TPS), bytes([0x80 | ch, p, 0]))]
    e.sort(key=lambda q: (q[0], q[1][0] & 0xF0 == 0x90)); o, last = b"", 0
    for t, m in e: o += var(t - last) + m; last = t
    o += var(0) + b"\xff\x2f\x00"; return b"MTrk" + struct.pack(">I", len(o)) + o
tr = [track(ch, *m) for ch, m in MIX.items()]
with tempfile.TemporaryDirectory() as d:
    m = Path(d) / "a.mid"; m.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 1, len(tr), 480) + b"".join(tr))
    subprocess.run(["fluidsynth", "-niq", "-g", "0.7", "-r", "44100", "-o", "synth.reverb.room-size=0.82", "-o", "synth.reverb.level=0.75", "-o", "synth.reverb.damp=0.25", "-F", f"{d}/a.wav", SF, str(m)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.wav", "-af", f"atrim={FILM}:{2 * FILM},asetpts=PTS-STARTPTS,apad=whole_dur={FILM},highpass=f=45,equalizer=f=2600:t=q:w=1:g=-2.5,loudnorm=I=-17:TP=-3:LRA=9:linear=true,afade=t=in:d=0.006,afade=t=out:st={FILM - .006}:d=0.006", "-ar", "44100", "-ac", "2", sys.argv[1]], check=True)
print(f"{n} bars of {BEATS}, {60 / beat:.0f} beats a minute, {FILM} s")
