"""Everything about this film that is not a picture: words, gaps, sounds. Read by tts.py, align.py and build.py."""
TITLE = "This tree cost RM430,000"
BG = "#0F4C4A"
LINES = [  # id, silence before it, what the voice says, what the captions show ({n} = one caption word for n spoken words)
    ("vo01", .12, "This tree cost four hundred and thirty thousand ringgit.", "This tree cost RM430,000.{6}"),
    ("vo02", .55, "It's a jelutong, about a hundred years old. And in the nineties, KL Tower was coming up right next to it.", "It's a jelutong, about 100{2} years old. And in the 1990s, KL Tower was coming up right next to it."),
    ("vo03", .55, "So the builders worked around it. They paid all that extra, just to save one tree.", "So the builders worked around it. They paid all that extra, just to save one tree."),
    ("vo04", .6, "But look at the forest around it. When it was first protected, it covered seventeen and a half hectares. Today, about nine.", "But look at the forest around it. When it was first protected, it covered 17.5{4} hectares. Today, about 9."),
    ("vo05", .55, "One tree saved. Nearly half a forest gone.", "One tree saved. Nearly half a forest gone."),
    ("vo06", .65, "So if you're paying extra for a green view, don't just check the trees. Check the land under them.", "So if you're paying extra for a green view, don't just check the trees. Check the land under them."),
    ("vo07", .55, "KL has a public map for that. The Local Plan twenty forty. It shows what can be built next door.", "KL has a public map for that. The Local Plan 2040.{2} It shows what can be built next door."),
    ("vo08", .6, "So, what's outside your window?", "So, what's outside your window?"),
    ("vo09", .75, "Follow Senang Homes for more info.", "Follow Senang Homes for more info."),
]
TAIL = 1.9
SAY = {"sˈɛnaŋ": "sənˈaŋ", "ɹˈɪŋdʒɪt": "ɹˈɪŋɡɪt", "dʒˈɛluːtˌɒŋ": "dʒəlˈuːtɒŋ"}  # Malay words the voice reads the English way
BREAK = {("vo01", 2), ("vo04", 9), ("vo05", 4), ("vo09", 2)}


def sfx(W, end):
    cut = [("whoosh-b", W(v, 0) - .45, .4) for v in ("vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08")]
    return cut + [
        *[(("tick", "pop-b")[i % 2], .1 + i * .24, .3) for i in range(11)], ("ding", W("vo01", 3), .5),  # coins
        ("pop-a", W("vo02", 1), .4), ("ding", W("vo02", 3), .35), ("rumble", W("vo02", 10), .7), ("impact-soft", W("vo02", 10) + 1.6, .55),
        *[("tick", W("vo03", 1) + i * .26, .42) for i in range(7)], *[("pop-b", W("vo03", 6) + i * .22, .28) for i in range(9)],
        ("pop-a", W("vo04", 2), .35), ("ding", W("vo04", 14), .35), *[("tick", W("vo04", 16) + i * .11, .4) for i in range(11)], ("impact-soft", end("vo04") + .1, .55),
        ("ding", W("vo05", 2), .4), *[("impact-soft", W("vo05", 3) + .5 + i * .14, .35) for i in range(4)],
        ("pop-a", W("vo06", 5), .4), ("whoosh-a", W("vo06", 14) - .1, .45), ("pop-b", W("vo06", 17), .5),
        ("whoosh-a", W("vo07", 0) - .1, .4), ("pop-a", W("vo07", 8) + .2, .4), ("tick", W("vo07", 13), .5), ("impact-soft", W("vo07", 17) - .05, .55),
        ("impact", W("vo08", 3), .6), ("pop-a", W("vo09", 0), .45), ("tick", end("vo09") + .45, .6), ("ding", end("vo09") + .5, .45)]
