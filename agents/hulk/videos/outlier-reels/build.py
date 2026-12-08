#!/usr/bin/env python3
"""Real-footage reels modelled on competitor outliers (scan of 2026-12-03, see ANALYSIS.md).

    PYTHONUTF8=1 python build.py [slug ...]      # all reels when no slug given

Per reel: Kokoro af_heart line per scene -> whisper word timings -> footage cut to the voice ->
burned-in hook bar + word-highlight captions (ASS) -> music bed -> themed cover as frame 0.
Writes scripts/posters/senang-homes-video-<slug>.mp4 and -cover.png. Footage stays on the Desktop.
"""
import json, subprocess, sys, tempfile
from pathlib import Path

import whisper

HERE = Path(__file__).resolve().parent
SCRIPTS = HERE.parent.parent / "scripts"
POSTERS = SCRIPTS / "posters"
FONTS = SCRIPTS / "fonts"
DESK = Path(r"C:/Users/User/Desktop/SENANG HOMES")
KHAYA = sorted((DESK / "Khaya Videos").glob("2025*.mp4"))          # index = position in this list
AETAS = DESK / "aetas-taman-desa-b2-video/assets/footage/walkthrough.mp4"
KOKORO_PY = r"C:/Users/User/.hyperframes/kokoro-venv/Scripts/python.exe"
KOKORO_DIR = Path(r"C:/Users/User/.cache/hyperframes/tts")
BGM = {"lofi": HERE.parent / "hidden-costs/assets/bgm/track.mp3",
       "residence": DESK / "aetas-taman-desa-b2-video/assets/bgm/residence.mp3"}
PAUSE = 0.22

K = lambda i, t=0.3: (KHAYA[i], t)
A = lambda t: (AETAS, t)

# scene = (spoken, shown-or-None, [(file, in_s), ...]); every claim is from campaigns/khaya.yaml or the Aetas post.yaml
REELS = {
    "khaya-airbnb-allowed": dict(
        hook="Condo Bangsar yang BOLEH Airbnb?", bgm="lofi",
        cover=("Airbnb allowed, in Bangsar", "walk in with us: Khaya Residences", 0),
        scenes=[
            ("Want a condo in Bangsar where Airbnb is actually allowed?", None, [K(44), K(45)]),
            ("Walk in with me. This is Khaya Residences.", None, [K(0, 1.0)]),
            ("It's on a commercial title, and short stays are allowed here.", None, [K(9), K(2)]),
            ("Type C and Type D are the layouts suited to Airbnb.", None, [K(1), K(24)]),
            ("Pantai Hospital is nearby, with two LRT stations on the Kelana Jaya line.", None, [K(31), K(15)]),
            ("And ninety percent of units get an unblocked view of the city.",
             "And 90% of units get an unblocked view of the city.", [K(3), K(14)]),
            ("Buying one to rent out? Get the house rules in writing first.", None, [K(25), K(6)]),
            ("Comment KHAYA, and we'll send you the Type C and D layouts.", None, [K(41), K(43)]),
        ]),
    "show-unit-pov": dict(
        hook="POV: 5th show unit this weekend", bgm="lofi",
        cover=("Show units are styled", "ask this before you fall for one", 9),
        scenes=[
            ("Every show unit looks like a hotel.", None, [K(9), K(32), K(21)]),
            ("But the furniture, lights and decor are often just for display.",
             "But the furniture, lights and décor are often just for display.", [K(17), K(40), K(28)]),
            ("Ask what actually comes with your unit, and get it in writing.", None, [K(1), K(7)]),
            ("Save this for your next viewing.", None, [K(9, 0.3)]),        # ends on the opening shot: loops
        ]),
    "aetas-landed-swap": dict(
        hook="3,380 sqft. Freehold. Dalam KL.", bgm="residence",
        cover=("Landed, or this?", "3,380 sq ft, freehold, Taman Desa", 22),
        scenes=[
            ("Would you swap your landed house for this?", None, [A(20.5)]),
            ("Three thousand, three hundred and eighty square feet. Freehold. In Taman Desa.",
             "3,380 sq ft. Freehold. In Taman Desa.", [A(5), A(30)]),
            ("Your own private lift lobby opens into the foyer.", None, [A(0.2)]),
            ("Living and dining run side by side, out to a balcony big enough to dine on.", None, [A(19), A(25)]),
            ("An island up front, and an enclosed kitchen behind it for heavy cooking.", None, [A(36), A(45)]),
            ("Four bedrooms plus one, and every bedroom has its own bathroom.",
             "4+1 rooms, and every bedroom has its own bathroom.", [A(74), A(80)]),
            ("The master has a walk-in wardrobe, a freestanding tub, and twin basins.", None, [A(89), A(95)]),
            ("Landed, or this? Tell us below. Or comment AETAS for the floor plan.", None, [A(25.5)]),
        ]),
}


def run(*cmd, **kw):
    return subprocess.run([str(c) for c in cmd], check=True, capture_output=True, **kw)


def dur(f) -> float:
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f, text=True).stdout)


def tts(lines: list[str], tmp: Path) -> list[Path]:
    code = ("import sys,json,soundfile as sf\nfrom kokoro_onnx import Kokoro\n"
            f"k=Kokoro(r'{KOKORO_DIR / 'models/kokoro-v1.0.onnx'}', r'{KOKORO_DIR / 'voices/voices-v1.0.bin'}')\n"
            "for i,t in enumerate(json.loads(sys.argv[1])):\n"
            "    s,sr=k.create(t,voice='af_heart',speed=1.0,lang='en-us'); sf.write(sys.argv[2]+f'/vo{i:02d}.wav',s,sr)\n")
    run(KOKORO_PY, "-c", code, json.dumps(lines), tmp)
    return [tmp / f"vo{i:02d}.wav" for i in range(len(lines))]


def ts(t: float) -> str:
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def words_for(model, wav: Path, shown: str, offset: float):
    heard = [w for s in model.transcribe(str(wav), word_timestamps=True, fp16=False)["segments"] for w in s["words"]
             if w["word"].strip(" .,")]
    toks = shown.split()
    if len(heard) == len(toks):
        return [(t, offset + w["start"], offset + w["end"]) for t, w in zip(toks, heard)]
    # ponytail: proportional by length when whisper's word count differs (numbers spoken as words)
    a, b = (heard[0]["start"], heard[-1]["end"]) if heard else (0, dur(wav))
    tot, out, cur = sum(len(t) for t in toks), [], a
    for t in toks:
        d = (b - a) * len(t) / tot
        out.append((t, offset + cur, offset + cur + d)); cur += d
    return out


def ass(hook: str, words, total: float) -> str:
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Hook,Outfit SemiBold,70,&H002B2E14,&H002B2E14,&H0078AAFF,&H0078AAFF,0,0,0,0,100,100,0,0,3,22,0,8,90,150,290,1
Style: Cap,Outfit SemiBold,92,&H00E7F0F3,&H00E7F0F3,&H00141414,&H64000000,0,0,0,0,100,100,0,0,1,8,3,2,90,150,600,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 1,{ts(0)},{ts(total)},Hook,,0,0,0,,{hook}
"""
    ev, groups, g = [], [], []
    for w in words:                                    # 3-4 word groups, break after punctuation, never a lone word
        g.append(w)
        if len(g) == 4 or w[0][-1] in ".?!,":
            if len(g) == 1 and groups and len(groups[-1]) < 5 and groups[-1][-1][0][-1] not in ".?!":
                groups[-1] += g
            else:
                groups.append(g)
            g = []
    if g:
        groups.append(g)
    for gi, grp in enumerate(groups):
        end_g = groups[gi + 1][0][1] if gi + 1 < len(groups) and groups[gi + 1][0][1] - grp[-1][2] < 0.6 else grp[-1][2] + 0.25
        for wi, (t, s, e) in enumerate(grp):
            e2 = grp[wi + 1][1] if wi + 1 < len(grp) else end_g
            txt = " ".join(("{\\c&H0078AAFF&}" + x + "{\\c&H00E7F0F3&}") if j == wi else x for j, (x, _, _) in enumerate(grp))
            ev.append(f"Dialogue: 0,{ts(s)},{ts(e2)},Cap,,0,0,0,,{txt}")
    return head + "\n".join(ev) + "\n"


def build(slug: str, spec: dict, model):
    tmp = Path(tempfile.mkdtemp(prefix=f"reel-{slug}-"))
    scenes = spec["scenes"]
    wavs = tts([s[0] for s in scenes], tmp)
    segs, words, t = [], [], 0.0
    for (say, shown, clips), wav in zip(scenes, wavs):
        d = dur(wav) + PAUSE
        words += words_for(model, wav, shown or say, t)
        part = d / len(clips)
        for f, tin in clips:
            fd = dur(f)
            tin = min(tin, max(0.0, fd - part))
            slow = max(1.0, part / max(fd - tin, 0.1))                 # stretch a clip too short for its slot
            out = tmp / f"seg{len(segs):03d}.mp4"
            run("ffmpeg", "-y", "-v", "error", "-ss", f"{tin:.3f}", "-i", f, "-t", f"{part / slow:.3f}", "-an",
                "-vf", f"setpts={slow:.3f}*PTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", out)
            segs.append(out)
        t += d
    (tmp / "list.txt").write_text("".join(f"file '{s.as_posix()}'\n" for s in segs))
    run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", tmp / "list.txt", "-c", "copy", tmp / "body.mp4")
    vo_filter = ";".join(f"[{i}:a]apad=pad_dur={PAUSE}[a{i}]" for i in range(len(wavs))) + ";" + \
        "".join(f"[a{i}]" for i in range(len(wavs))) + f"concat=n={len(wavs)}:v=0:a=1[vo]"
    run("ffmpeg", "-y", "-v", "error", *sum([["-i", w] for w in wavs], []), "-filter_complex", vo_filter,
        "-map", "[vo]", tmp / "vo.wav")
    total = dur(tmp / "body.mp4")
    (tmp / "subs.ass").write_text(ass(spec["hook"], words, total), encoding="utf-8")
    title, hook, at = spec["cover"]
    run("ffmpeg", "-y", "-v", "error", "-ss", f"{min(at, total - 0.1):.2f}", "-i", tmp / "body.mp4", "-frames:v", "1", tmp / "still.png")
    cover = POSTERS / f"senang-homes-video-{slug}-cover.png"
    run(sys.executable, SCRIPTS / "video_cover.py", "--title", title, "--hook", hook, "--frame", tmp / "still.png",
        "--out", cover, "--tag", "REAL FOOTAGE", cwd=SCRIPTS)
    out = POSTERS / f"senang-homes-video-{slug}.mp4"
    fc = (f"[0:v]subtitles=subs.ass:fontsdir='{FONTS.as_posix().replace(':', chr(92) + ':')}'[body];"
          "[3:v]scale=1080:1920,fps=30,setsar=1,trim=duration=0.1[cv];[cv][body]concat=n=2:v=1:a=0[v];"
          f"[2:a]volume=0.14,atrim=0:{total + 0.1:.2f},afade=t=out:st={total - 2.4:.2f}:d=2.5[m];"
          "[1:a]adelay=100|100[vd];[vd][m]amix=inputs=2:duration=longest:normalize=0,"
          f"atrim=0:{total + 0.1:.2f}[a]")
    run("ffmpeg", "-y", "-v", "error", "-i", "body.mp4", "-i", "vo.wav", "-stream_loop", "-1", "-i", BGM[spec["bgm"]],
        "-loop", "1", "-t", "0.2", "-i", cover, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
        "-movflags", "+faststart", out, cwd=tmp)
    print(f"{slug}: {dur(out):.1f}s -> {out.name}, cover {cover.name}")


if __name__ == "__main__":
    model = whisper.load_model("base.en")
    for slug in sys.argv[1:] or REELS:
        build(slug, REELS[slug], model)
