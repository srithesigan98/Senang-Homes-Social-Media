"""python test_threads_split.py: Threads overflow is cut into <=500-char chunks, losing no text."""
from platforms import threads_split, _tlen

short = "Khaya Residences, Type D.\n\nFull details on WhatsApp 👉 https://wa.me/60169559848"
assert threads_split(short) == [short]

para = "RM3,812 instalment, RM4,600 rent nearby. " * 9          # ~370 chars per paragraph
text = f"{para}\n\n{para}\n\nFull details on WhatsApp 👉 https://wa.me/60169559848"
chunks = threads_split(text)
assert len(chunks) > 1 and all(_tlen(c) <= 500 for c in chunks), [_tlen(c) for c in chunks]
assert chunks[-1].endswith("wa.me/60169559848")                  # the CTA survives, whole
assert " ".join(" ".join(chunks).split()) == " ".join(text.split())  # nothing dropped

wall = "word " * 300                                              # one 1500-char paragraph
assert all(_tlen(c) <= 500 for c in threads_split(wall)) and len(threads_split(wall)) == 3

emoji = "🏡" * 200                                               # counts 4 each: no space to cut at
assert all(_tlen(c) <= 500 for c in threads_split(emoji))
print("threads_split ok")
