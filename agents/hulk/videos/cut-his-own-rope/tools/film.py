TITLE = "He wants his own lift rope cut"
GAP, TAIL, BGM = {"vo01": .34, "vo04": .4, "vo05": .16, "vo06": .4, "vo07": .7}, .62, .3
def notes(W, E, F):
    return [(W("vo02", 0), W("vo04", 0) - .3, "Many Roman blocks, going by<br>writers of the time."), (W("vo05", 0), W("vo07", 0) - .32, "Elisha Otis at the Crystal Palace<br>fair, New York. 1854 in most books."), (W("vo07", 0), W("vo08", 0) - .3, "It took years. Penthouse homes<br>caught on in the 1920s.")]
def sfx(W, E, F):
    cut = [("vo02", .3), ("vo03", .3), ("vo04", .3), ("vo05", .36), ("vo07", .34), ("vo08", .3), ("vo09", .3)]
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        ("creak", .5, .3), ("tick", W("vo01", 7), .3), ("pop-a", W("vo01", 8), .36),
        ("tap", W("vo02", 0), .5), ("tap", W("vo02", 5), .4), ("pop-b", W("vo02", 9), .44),
        *[("tap" if i % 2 else "tock", W("vo03", 0) + i * .25, .26) for i in range(9)], ("pop-a", W("vo03", 8), .3), ("boing", W("vo03", 9), .24),
        ("creak", W("vo04", 1), .34), ("tick", W("vo04", 6), .36), ("impact-soft", W("vo04", 8), .46), ("whoosh-a", W("vo04", 8) + .05, .4), ("impact", W("vo04", 8) + .5, .3),
        ("tap", W("vo05", 0), .5), ("tap", W("vo05", 2), .5), ("creak", W("vo05", 5), .34), ("pop-b", W("vo05", 11), .44), ("whoosh-b", W("vo06", 0) - .16, .4),
        ("impact", W("vo06", 0), .5), ("impact-soft", W("vo06", 5), .5), ("tock", W("vo06", 5) + .1, .4), ("tock", W("vo06", 7), .4), ("ding", W("vo06", 7) + .1, .34), ("whoosh-a", W("vo06", 8) - .1, .3), ("tick", W("vo06", 11), .4), ("tock", W("vo06", 11) + .12, .4),
        ("pop-a", W("vo07", 1), .34), ("ding", W("vo07", 4), .3), ("creak", W("vo07", 5), .16), ("whoosh-b", W("vo07", 8), .24), ("ding", W("vo07", 9), .4),
        ("tap", W("vo08", 7), .4), ("rumble", W("vo08", 10), .34), ("tock", W("vo08", 11), .4), ("ding", W("vo08", 13), .36), ("pop-a", W("vo08", 15), .34),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
