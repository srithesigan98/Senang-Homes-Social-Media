#!/usr/bin/env python3
"""Real word timings from whisper (base.en), overriding align.py's phoneme-weight guess (it ran 0.1-0.3s late).

    python tools/align.py && python tools/whisper_align.py

Whisper hears numbers as digits, so its words map 1:1 onto the DISPLAY tokens when the counts match; when they
don't (e.g. "K L Sentral" heard as "KL Sentral") that line keeps align.py's timings. Needs PYTHONUTF8=1 on Windows.
"""
import json, re, sys
from pathlib import Path
import whisper
sys.path.insert(0, str(Path(__file__).resolve().parent))

ROOT = Path(__file__).resolve().parent.parent
model = whisper.load_model("base.en")
src = (ROOT / "tools/align.py").read_text(encoding="utf8")
DISPLAY = eval(re.search(r"DISPLAY = (\{.*?\n\})", src, re.S).group(1))   # digits in the prompt make whisper write digits
spoken = dict(l.rstrip("\n").split("\t") for l in (ROOT / "tools/lines.tsv").open())
for vid, text in spoken.items():
    f = ROOT / f"assets/vo/{vid}.words.json"
    cur = json.loads(f.read_text())
    r = model.transcribe(str(ROOT / f"assets/vo/{vid}.wav"), word_timestamps=True, fp16=False)
    ws = []
    for s in r["segments"]:
        for w in s["words"]:
            t = w["word"]
            if t.strip(" .,") == "": continue                      # trailing "." hallucinations
            if ws and not t.startswith(" "): ws[-1]["end"] = w["end"]   # ",000" continues the previous word
            else: ws.append({"start": w["start"], "end": w["end"]})
    if len(ws) != len(cur):
        print(vid, f"keep align.py ({len(ws)} heard vs {len(cur)} shown)"); continue
    for c, w in zip(cur, ws): c["start"], c["end"] = round(w["start"], 3), round(w["end"], 3)
    f.write_text(json.dumps(cur, indent=1)); print(vid, "whisper timings")
