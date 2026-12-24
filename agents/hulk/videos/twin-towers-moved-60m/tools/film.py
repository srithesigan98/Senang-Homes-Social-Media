"""Everything about this film that is not a picture: words, gaps, sounds. Read by tts.py, align.py and build.py."""
TITLE = "They moved the Twin Towers 60 metres"
BG = "#2A1150"
LINES = [  # id, silence before it, what the voice says, what the captions show ({n} = one caption word for n spoken words)
    ("vo01", .12, "They moved the Twin Towers. Sixty metres.", "They moved the Twin Towers. 60 metres."),
    ("vo02", .55, "Relax. Nobody lifted anything. The towers were still a drawing.", "Relax. Nobody lifted anything. The towers were still a drawing."),
    ("vo03", .55, "But under the first site, engineers found a hidden cliff. Soft rock on one side. Crumbling limestone on the other.", "But under the first site, engineers found a hidden cliff. Soft rock on one side. Crumbling limestone on the other."),
    ("vo04", .5, "Build across that, and one side could sink more than the other.", "Build across that, and one side could sink more than the other."),
    ("vo05", .55, "So they slid the whole plan over, until both towers sat on the same kind of ground.", "So they slid the whole plan over, until both towers sat on the same kind of ground."),
    ("vo06", .55, "Then they went down. A hundred and twenty metres. The deepest foundations of any building on Earth.", "Then they went down. 120{4} metres. The deepest foundations of any building on Earth."),
    ("vo07", .5, "That's like burying a thirty-five storey condo, upside down.", "That's like burying a 35 storey condo, upside down."),
    ("vo08", .65, "Your condo doesn't need that. But before you buy, ask one question. What's it standing on?", "Your condo doesn't need that. But before you buy, ask one question. What's it standing on?"),
    ("vo09", .4, "An old mine? A slope? Or solid ground?", "An old mine? A slope? Or solid ground?"),
    ("vo10", .75, "Follow Senang Homes for more info.", "Follow Senang Homes for more info."),
]
TAIL = 1.9
SAY = {"sˈɛnaŋ": "sənˈaŋ"}  # a Malay word the voice reads the English way
BREAK = {("vo02", 6), ("vo03", 6), ("vo03", 16), ("vo05", 2), ("vo07", 2), ("vo10", 2)}


def sfx(W, end):
    cut = [("whoosh-b", W(v, 0) - .45, .4) for v in ("vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09")]
    return cut + [
        ("whoosh-a", .2, .45), ("impact", W("vo01", 5), .8), ("rumble", W("vo01", 5), .7),  # the hand puts them down
        ("tick", W("vo02", 0) + .9, .5), ("pop-a", W("vo02", 1), .35), ("whoosh-a", W("vo02", 4), .3), ("ding", W("vo02", 8) + .1, .3),
        *[("tick", W("vo03", 1) + i * .45, .4) for i in range(3)], ("rumble", W("vo03", 6) - .1, .5), ("impact-soft", W("vo03", 9), .55), ("pop-a", W("vo03", 10), .4), ("pop-b", W("vo03", 15), .4),
        ("impact-soft", W("vo04", 6) + .1, .65), ("rumble", W("vo04", 6), .7),
        ("whoosh-a", W("vo05", 2) - .1, .5), ("impact-soft", W("vo05", 9) + .1, .6), ("ding", W("vo05", 14), .45),
        ("rumble", W("vo06", 1), .8), ("whoosh-a", W("vo06", 1) + .2, .5), ("impact", W("vo06", 5) + .1, .65), ("ding", W("vo06", 6) - .1, .45),
        ("whoosh-a", W("vo07", 2) - .1, .5), *[("tick", W("vo07", 2) + i * .14, .3) for i in range(10)], ("pop-b", W("vo07", 7), .4),
        ("pop-a", W("vo08", 12), .5), ("pop-a", W("vo09", 1), .45), ("pop-b", W("vo09", 4), .45), ("ding", W("vo09", 6), .4), ("pop-a", W("vo10", 0), .45), ("tick", end("vo10") + .45, .6), ("ding", end("vo10") + .5, .45)]
