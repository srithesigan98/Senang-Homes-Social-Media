"""Everything about this film that is not a picture: words, gaps, sounds. Read by tts.py, align.py and build.py."""
TITLE = "This road turns into a river"
BG = "#0B2440"
LINES = [  # id, silence before it, what the voice says, what the captions show ({n} = one caption word for n spoken words)
    ("vo01", .12, "This road turns into a river. On purpose.", "This road turns into a river. On purpose."),
    ("vo02", .55, "It's the SMART Tunnel, under KL. On a normal day, cars on top, water below.", "It's the SMART Tunnel, under KL. On a normal day, cars on top, water below."),
    ("vo03", .55, "But when a big storm hits, the cars go out, the gates shut, and they let the flood in.", "But when a big storm hits, the cars go out, the gates shut, and they let the flood in."),
    ("vo04", .6, "They've done it eleven times since two thousand and seven.", "They've done it 11 times since 2007.{4}"),
    ("vo05", .6, "In December twenty twenty-one, it carried away five million cubic metres. That's two thousand Olympic pools.", "In December 2021,{2} it carried away 5 million cubic metres. That's 2,000{2} Olympic pools."),
    ("vo06", .6, "But it can't reach every street. In twenty twenty-two, floods hit areas outside its coverage.", "But it can't reach every street. In 2022,{2} floods hit areas outside its coverage."),
    ("vo07", .6, "So before you buy, ask three things. Has this street flooded? Is the car park underground? And where's the electrical room?", "So before you buy, ask 3 things. Has this street flooded? Is the car park underground? And where's the electrical room?"),
    ("vo08", .45, "Because if that one floods, everyone sits in the dark.", "Because if that one floods, everyone sits in the dark."),
    ("vo09", .6, "Follow Senang Homes for more info.", "Follow Senang Homes for more info."),
]
TAIL = 1.9
SAY = {"sˈɛnaŋ": "sənˈaŋ"}  # a Malay word the voice reads the English way
BREAK = {("vo03", 2), ("vo03", 15), ("vo05", 5), ("vo06", 10), ("vo07", 14), ("vo07", 17), ("vo08", 1), ("vo08", 6), ("vo09", 2)}


def sfx(W, end):
    cut = [("whoosh-b", t - .45, .4) for t in (W("vo02", 0), W("vo02", 6), W("vo04", 0), W("vo05", 0), W("vo05", 10), W("vo06", 0), W("vo07", 0), W("vo08", 0))]
    inn = W("vo03", 13) + .12
    return cut + [
        ("rumble", 0, .7), ("splash", .05, .5), ("splash", 1.0, .35), ("tick", W("vo01", 6) - .15, .6), ("ding", W("vo01", 7), .4),  # the wave, then the lever
        ("pop-a", W("vo02", 10), .4), ("pop-b", W("vo02", 13), .4),
        ("whoosh-b", W("vo03", 0) - .45, .4), ("rain", W("vo03", 1), .4), ("rumble", W("vo03", 3) + .25, .7), ("whoosh-a", W("vo03", 7) - .1, .45), ("impact", W("vo03", 11) + .15, .6), ("splash", inn, .6), ("rumble", inn, .5),
        *[(("pop-a", "pop-b")[i % 2], W("vo04", 0) + i / 11 * (W("vo04", 4) + .25 - W("vo04", 0)), .36) for i in range(11)],
        ("rain", W("vo05", 0) - .2, .3), ("splash", W("vo05", 4), .35), ("ding", W("vo05", 9), .35), ("splash", W("vo05", 10) - .1, .4), ("whoosh-a", W("vo05", 11), .45),
        ("rain", W("vo06", 0) - .2, .32), ("rumble", W("vo06", 7), .6),
        ("pop-a", W("vo07", 7), .45), ("pop-b", W("vo07", 11), .45), ("pop-a", W("vo07", 16), .45),
        ("splash", W("vo08", 2) - .3, .45), ("impact", W("vo08", 5) - .1, .6), ("pop-a", W("vo09", 0), .45), ("tick", end("vo09") + .45, .6), ("ding", end("vo09") + .5, .45)]
