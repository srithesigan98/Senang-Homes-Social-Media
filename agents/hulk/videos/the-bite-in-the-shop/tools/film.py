TITLE = "Something took a bite out of this shop"
GAP, TAIL, BGM = {"vo01": .42, "vo02": .5, "vo05": .5, "vo06": .5, "vo07": .5}, .62, .3
def notes(W, E, F):
    return [(W("vo03", 0), W("vo04", 0) - .32, "Raffles' town plan, Singapore, 1822.<br>His words, made shorter."), (W("vo04", 0), W("vo05", 0) - .3, "KL's building rules of 1884,<br>under Frank Swettenham."), (W("vo06", 0), W("vo08", 0) - .3, "Kaki = foot. Lima = five.<br>Real widths differ, street by street.")]
def sfx(W, E, F):
    cut = [("vo02", .34), ("vo03", .36), ("vo04", .32), ("vo05", .3), ("vo06", .36), ("vo07", .36), ("vo08", .36), ("vo09", .3)]
    bite = lambda t: [("impact-soft", t, .5), ("tock", t + .02, .5), ("paper-riffle", t + .04, .5), ("tap", t + .28, .3), ("tick", t + .4, .3)]
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        ("whoosh-a", W("vo01", 8), .24), *bite(W("vo01", 10)), ("whoosh-b", W("vo01", 12), .24), *bite(W("vo01", 14)),
        ("tap", W("vo02", 0), .5), ("impact-soft", W("vo02", 4), .46), ("boing", W("vo02", 4) + .1, .2), ("splash", W("vo02", 7), .3), ("pop-b", W("vo02", 9), .36),
        ("tap", W("vo03", 0), .5), ("paper-flip", W("vo03", 2), .5), ("tap", W("vo03", 3), .4), ("whoosh-b", W("vo03", 4) - .3, .34), ("splash", W("vo03", 9), .16), ("pop-a", W("vo03", 9), .4), ("pop-b", W("vo03", 13), .4),
        ("tap", W("vo04", 0), .5), *[("impact-soft" if i % 2 else "tock", W("vo04", 5) + i * .16, .36) for i in range(4)], ("ding", W("vo04", 10), .3), ("tap", W("vo04", 9), .4),
        ("tap", W("vo05", 1), .4), ("boing", W("vo05", 2), .2), *[("tock", W("vo05", 6) + i * .14, .36) for i in range(4)], ("impact-soft", W("vo05", 7) + .3, .36), ("ding", W("vo05", 7) + .3, .24),
        ("pop-b", W("vo06", 3), .4), ("boing", W("vo06", 5), .26), *[("tap" if i % 2 else "tock", W("vo06", 5) + .1 + i * .12, .26) for i in range(5)], ("impact", W("vo06", 8), .36),
        ("whoosh-a", W("vo07", 1), .3), *[("tick", W("vo07", 1) + i * .09, .3) for i in range(5)], ("pop-a", W("vo07", 7), .4), ("whoosh-b", W("vo07", 9), .24), ("tick", W("vo07", 11), .36),
        ("splash", W("vo08", 7), .2), ("tap", W("vo08", 5), .4), ("pop-b", W("vo08", 9), .3), ("chirp", W("vo08", 11), .2), ("ding", W("vo08", 17), .36), ("tap", W("vo08", 12), .4),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
