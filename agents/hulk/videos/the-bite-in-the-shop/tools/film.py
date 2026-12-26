TITLE = "Something took a bite out of this shop"
GAP, TAIL, BGM = {"vo01": .4, "vo02": .4, "vo04": .4, "vo05": .45, "vo07": .45}, .62, .3
def notes(W, E, F):
    return [(W("vo02", 5), W("vo03", 0) - .3, "Shoplot = a shop in a row.<br>Not every row has a covered path."), (W("vo04", 0), W("vo05", 0) - .3, "Often, not always. Check the title<br>and the lot plan before you buy."), (W("vo05", 6), W("vo06", 0) - .3, "Street, Drainage and Building<br>Act 1974, section 46."), (W("vo06", 3), W("vo07", 0) - .3, "Lulus = approved.<br>Rules differ by council.")]
def sfx(W, E, F):
    cut = [("vo02", .34), ("vo03", .34), ("vo04", .32), ("vo05", .3), ("vo06", .34), ("vo07", .36), ("vo08", .36), ("vo09", .3)]
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        ("impact-soft", .06, .3), ("impact", W("vo01", 10), .5), ("creak", W("vo01", 10) + .1, .2), ("impact", W("vo01", 14), .5), ("creak", W("vo01", 14) + .1, .2),
        ("pop-a", W("vo02", 2) - .1, .4), ("whoosh-a", W("vo02", 5) - .1, .26), ("impact-soft", W("vo02", 7), .4), ("tick", W("vo02", 8), .3),
        *[("tap" if i % 2 else "tock", W("vo03", 0) + i * .27, .18) for i in range(11)], ("tap", W("vo03", 2) - .1, .4), ("chirp", W("vo03", 5), .2),
        ("tick", W("vo04", 1), .4), ("tap", W("vo04", 4), .4), *[("tock" if i % 2 else "tap", W("vo04", 5) - .12 + i * .1, .36) for i in range(8)], ("impact", W("vo04", 10), .5), ("whoosh-b", W("vo04", 10) + .14, .3),
        ("impact-soft", W("vo05", 0), .46), ("tick", W("vo05", 1), .4), ("impact-soft", W("vo05", 2), .46), ("tick", W("vo05", 3), .4), ("impact-soft", W("vo05", 4), .46), ("tick", W("vo05", 5), .4), ("whoosh-a", W("vo05", 6), .4), ("ding", W("vo05", 8), .3),
        ("tap", W("vo06", 0), .4), ("whoosh-b", W("vo06", 3) - .1, .3), ("impact", W("vo06", 7), .46), ("ding", W("vo06", 7) + .15, .3),
        ("tap", W("vo07", 0), .4), ("whoosh-a", W("vo07", 5), .36), ("tock", W("vo07", 5) + .5, .4), ("whoosh-b", W("vo07", 9), .36), ("tock", W("vo07", 9) + .4, .4),
        ("pop-b", W("vo08", 1), .34), *[("tap" if i % 2 else "tock", W("vo08", 4) + i * .17, .28) for i in range(9)],
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
