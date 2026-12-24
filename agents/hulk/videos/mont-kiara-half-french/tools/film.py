"""Everything about this film that is not a picture: words, gaps, sounds. Read by tts.py, align.py and build.py."""
TITLE = "Mont Kiara is half French"
BG = "#4B1E6B"
LINES = [  # id, silence before it, what the voice says, what the captions show ({n} = one caption word for n spoken words)
    ("vo01", .12, "Mont Kiara is half French.", "Mont Kiara is half French."),
    ("vo02", .55, "Mont is French for mountain. And Kiara comes from the hill next door. Bukit Kiara.", "Mont is French for mountain. And Kiara comes from the hill next door. Bukit Kiara."),
    ("vo03", .55, "So put Bukit Kiara through a French machine, and out comes, Mont Kiara.", "So put Bukit Kiara through a French machine, and out comes, Mont Kiara."),
    ("vo04", .6, "But there was nothing French here. This was a rubber estate.", "But there was nothing French here. This was a rubber estate."),
    ("vo05", .5, "In the early nineties, a developer bought a hundred acres of it, and changed the name.", "In the early 1990s, a developer bought 100{2} acres of it, and changed the name."),
    ("vo06", .55, "The first condo was finished in nineteen ninety-three. Then came all the others.", "The first condo was finished in 1993.{2} Then came all the others."),
    ("vo07", .65, "So when you buy a famous name, look behind it. Check the title. Is it freehold, or leasehold?", "So when you buy a famous name, look behind it. Check the title. Is it freehold, or leasehold?"),
    ("vo08", .6, "We list two new condos there. Both freehold. Want the list?", "We list 2 new condos there. Both freehold. Want the list?"),
    ("vo09", 1.3, "Follow Senang Homes for more info.", "Follow Senang Homes for more info."),
]
TAIL = 2.2
SAY = {"sˈɛnaŋ": "sənˈaŋ", "bjˈuːkɪt": "bˈuːkɪt", "kiˈɑːɹəɹ ɪz": "kiˈɑːɹə ɪz"}  # Malay names the voice reads the English way
BREAK = {("vo02", 7), ("vo04", 7), ("vo05", 6), ("vo06", 2), ("vo07", 3), ("vo08", 1), ("vo09", 2)}


def sfx(W, end):
    cut = [("whoosh-b", W(v, 0) - .45, .4) for v in ("vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08")]
    inn, out = W("vo03", 6), W("vo03", 10)
    return cut + [
        ("impact-soft", .42, .6), ("pop-a", W("vo01", 4), .5), ("pop-b", W("vo01", 4) + .1, .4), ("ding", W("vo01", 4) + .2, .35),  # the beret lands, everyone gets one
        ("pop-a", W("vo02", 0), .35), ("pop-b", W("vo02", 2), .4), ("pop-a", W("vo02", 10) - .05, .45), ("pop-b", W("vo02", 13), .4),
        *[("tick", inn + .2 + i * .12, .42) for i in range(7)], ("rumble", inn + .2, .5), ("ding", out + .1, .5), ("pop-a", out + .2, .4),
        ("whoosh-a", W("vo04", 3), .35), ("impact-soft", W("vo04", 3) + .65, .45),
        ("whoosh-a", W("vo05", 6), .35), ("pop-a", W("vo05", 8) - .1, .45), ("whoosh-a", W("vo05", 12) - .05, .4), ("impact-soft", W("vo05", 12) + .5, .5),
        ("impact-soft", W("vo06", 2), .55), ("ding", W("vo06", 6), .35), *[(("pop-a", "pop-b")[i % 2], W("vo06", 7) + .1 + i * .19, .4) for i in range(8)],
        ("whoosh-a", W("vo07", 7), .5), ("pop-a", W("vo07", 15), .45), ("pop-b", W("vo07", 17), .45),
        ("pop-a", W("vo08", 2), .4), ("pop-b", W("vo08", 2) + .3, .4), ("ding", W("vo08", 7), .4), ("ding", end("vo08") + .35, .45), ("pop-a", W("vo09", 0), .45), ("tick", end("vo09") + .45, .6), ("ding", end("vo09") + .5, .45)]
