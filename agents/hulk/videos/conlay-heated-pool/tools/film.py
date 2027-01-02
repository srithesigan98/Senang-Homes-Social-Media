TITLE = "This pool has a heater. In Kuala Lumpur."
GAP, BGM = {"vo01": .4, "vo02": .55, "vo03": .42, "vo04": .55, "vo05": .5, "vo06": .6, "vo07": .5, "vo08": .42, "vo09": .42, "vo10": .5}, .3
def notes(W, E, F):
    return [(W("vo03", 0) - .1, W("vo04", 0) - .34, "The building here<br>is only a drawing."), (W("vo08", 0) - .1, W("vo09", 0) - .34, "General science, not a<br>statement by the developer."), (W("vo11", 0) - .1, W("vo11", 5) - .34, "Details: our project page,<br>read 29 Dec 2026.")]
def sfx(W, E, F):
    cut = [W("vo02", 0) - .34, W("vo03", 0) - .34, W("vo04", 0) - .34, W("vo05", 0) - .34, W("vo06", 0) - .34, W("vo07", 0) - .34, W("vo08", 0) - .34, W("vo09", 0) - .34, W("vo10", 0) - .34, W("vo11", 0) - .34, W("vo11", 5) - .28, F - 1.3]
    chat = lambda a, b, v: [("tick", a + i * .1667, v) for i in range(int((b - a) / .1667))]
    return [*[("whoosh-b" if i % 2 else "whoosh-a", c - .02, .32) for i, c in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", c, .26) for i, c in enumerate(cut)],
        *chat(.05, W("vo01", 4) - .2, .16), ("whoosh-b", W("vo01", 4) - .24, .34), ("impact-soft", W("vo01", 4) + .03, .6), ("buzz", W("vo01", 4) + .16, .12), ("tap", W("vo01", 5) - .02, .4),
        ("tap", W("vo02", 2) - .04, .4), ("creak", W("vo02", 5), .14), ("pop-b", W("vo02", 8), .3), ("splash", W("vo02", 10), .42),
        *[("pop-b" if i % 2 else "pop-a", W("vo03", 0) - .05 + i * .12, .34) for i in range(4)], ("whoosh-b", W("vo03", 4) - .14, .28), ("tick", W("vo03", 5) + .16, .4), ("tap", W("vo03", 7), .4), ("tick", W("vo03", 8), .4),
        ("tap", W("vo04", 0), .4), ("whoosh-a", W("vo04", 6) - .12, .34), ("creak", W("vo04", 6) + .22, .24), ("impact-soft", W("vo04", 6) + .32, .34), ("tap", W("vo04", 7), .36), ("tock", W("vo04", 8) + .2, .5),
        ("ding", W("vo05", 0) - .05, .3), ("tap", W("vo05", 1), .36), ("tock", W("vo05", 2) + .14, .5), ("creak", W("vo05", 6), .3), ("boing", W("vo05", 10) - .05, .16), ("splash", W("vo05", 10) + .2, .14),
        ("pop-a", W("vo06", 4) - .04, .34), ("boing", W("vo06", 4), .14), *[("tick", W("vo06", 6) + i * .13, .2) for i in range(10)], ("tap", W("vo06", 5), .36), ("whoosh-b", W("vo06", 13) - .06, .3), ("impact-soft", W("vo06", 16) + .1, .42), ("tock", W("vo06", 16) + .22, .4),
        ("impact-soft", W("vo07", 2), .5), ("ding", W("vo07", 2), .2), *chat(W("vo07", 3), W("vo08", 0) - .36, .2),
        *[("pop-b" if i % 2 else "pop-a", W("vo08", 2) - .18 + i * .56, .26) for i in range(8)], *[("tap", W("vo08", 2) + i * .25, .12) for i in range(16)], ("tap", W("vo08", 12), .36), ("tap", W("vo08", 15), .36),
        ("splash", W("vo09", 4), .44), *chat(W("vo09", 8) - .1, W("vo10", 0) - .36, .22), ("impact-soft", W("vo09", 10), .36), ("creak", W("vo09", 13) - .1, .12),
        ("crickets", W("vo10", 0) - .1, .12), *[("tick", W("vo10", 1) + i * .3, .14) for i in range(7)], ("tap", W("vo10", 4), .36), ("tap", W("vo10", 7), .36), ("creak", W("vo10", 8), .16),
        ("whoosh-a", W("vo11", 0) - .08, .3), ("pop-a", W("vo11", 3) - .05, .4), ("boing", W("vo11", 3), .14), ("tap", W("vo11", 1), .36), ("tap", W("vo11", 4), .36),
        ("pop-b", W("vo11", 5) - .08, .36), *[("tock", W("vo11", 6) - .1 + i * .085, .36) for i in range(6)], ("pop-a", W("vo11", 8) - .1, .34), ("tap", W("vo11", 11) - .1, .4), ("tap", W("vo11", 12) - .05, .4),
        ("impact-soft", F - .73, .24), ("impact-soft", F - .48, .24), *chat(F - .55, F - .12, .12)]
