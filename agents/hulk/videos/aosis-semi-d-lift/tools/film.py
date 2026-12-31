TITLE = "This semi-D needs a lift"
GAP, TAIL, BGM = {"vo01": .36, "vo02": .42, "vo03": .85, "vo04": .38, "vo05": .38, "vo06": .42, "vo07": .34, "vo08": .36, "vo09": .8, "vo10": .6}, .7, .3
def notes(W, E, F):
    return [(W("vo08", 0) - .1, W("vo09", 0) - .3, "A cartoon corridor,<br>not a real building."), (W("vo09", 0) + .3, W("vo10", 0) - .34, "Planned layout. The building<br>here is only a drawing."), (W("vo11", 0) - .1, W("vo11", 12) - .4, "Under construction. Layouts:<br>our price list, 21 Nov 2026.")]
def sfx(W, E, F):
    cut = [W("vo02", 0) - .34, W("vo03", 0) - .34, W("vo04", 0) - .34, W("vo04", 5) - .24, W("vo05", 0) - .34, W("vo06", 0) - .34, W("vo07", 0) - .34, W("vo07", 8) - .3, W("vo08", 0) - .34, W("vo09", 11) - .24, W("vo11", 0) - .34, W("vo11", 6) - .28, F - 1.55]
    s = W("vo05", 4)
    return [*[("whoosh-b" if i % 2 else "whoosh-a", c - .02, .32) for i, c in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", c, .26) for i, c in enumerate(cut)],
        ("tick", .06, .4), ("tick", .56, .3), ("tick", 1.06, .3), ("impact-soft", W("vo01", 4) - .06, .36), ("tick", 1.56, .3),
        ("tap", W("vo02", 2) - .1, .4), ("whoosh-b", W("vo02", 4) - .1, .3), ("creak", W("vo02", 6), .2), ("boing", W("vo02", 10) - .05, .22), ("creak", W("vo02", 10) + .35, .12),
        *[("tap", W("vo03", 0) + i * .16, .26) for i in range(4)], ("creak", W("vo03", 4), .34), ("impact-soft", W("vo03", 4) + .28, .4), ("creak", W("vo03", 7), .2), ("buzz", W("vo03", 9) - .06, .34), ("buzz", W("vo03", 9) + .3, .3), ("boing", W("vo03", 10) + .28, .34), ("impact-soft", W("vo03", 10) + .5, .5),
        ("paper-riffle", W("vo04", 0), .34), ("tap", W("vo04", 0) + .36, .3), *[("tick", W("vo04", 5) + .1 + i * .143, .16) for i in range(9)], ("tick", W("vo04", 9) - .08, .4), ("creak", W("vo04", 10), .22), ("impact-soft", W("vo04", 13) - .05, .24),
        ("pop-a", W("vo05", 1) - .05, .4), ("whoosh-a", W("vo05", 2) + .16, .4), ("whoosh-b", s - .1, .34), ("impact-soft", W("vo05", 6), .32), *[("tap", s + .45 + i * .449, .34) for i in range(4)],
        ("paper-riffle", W("vo06", 0), .4), ("creak", W("vo06", 1) + .3, .18), *[("tick", W("vo06", 3) + i * .24, .2) for i in range(7)], ("pop-b", W("vo06", 3) - .1, .3), ("pop-a", W("vo06", 4), .3),
        *[("tick", W("vo07", 0) + i * .17, .2) for i in range(3)], ("tap", W("vo07", 3) - .04, .6), ("boing", W("vo07", 3), .3), ("pop-b", W("vo07", 3) + .3, .3), ("pop-a", W("vo07", 8) + .14, .4), ("impact-soft", W("vo07", 8) + .3, .24), ("boing", W("vo07", 16) - .1, .16),
        *[("tap", W("vo08", 0) + .12 + i * .3125, .13) for i in range(15)], *[("creak" if i % 3 == 0 else "pop-b" if i % 2 else "pop-a", W("vo08", 5) + i * .2, .14 if i % 3 == 0 else .24) for i in range(12)], ("impact-soft", W("vo08", 9) - .04, .3), ("impact-soft", W("vo08", 12) - .04, .3),
        ("paper-riffle", W("vo09", 0) - .3, .6), ("whoosh-a", W("vo09", 0) + .14, .4), *[("pop-b" if i % 2 else "pop-a", W("vo09", 1) + i * .13, .36) for i in range(4)], ("whoosh-b", W("vo09", 6) - .16, .3), ("tap", W("vo09", 6) + .06, .4), ("tick", W("vo09", 10) - .1, .4),
        *[("tap", W("vo09", 11) + i * .16, .26) for i in range(4)], ("ding", W("vo09", 16) - .08, .4), ("pop-a", W("vo09", 17) - .04, .3), ("boing", W("vo09", 17) + .3, .14),
        ("creak", W("vo10", 0) - .3, .16), ("ding", W("vo10", 0) - .04, .6), ("whoosh-b", W("vo10", 0) + .04, .28), ("pop-b", W("vo10", 2) + .2, .3), ("crickets", W("vo10", 2), .1),
        ("tap", W("vo11", 1), .34), ("tock", W("vo11", 3), .4), ("creak", W("vo11", 4), .16), ("tock", W("vo11", 5), .4),
        ("pop-b", W("vo11", 6) - .08, .36), *[("tock", W("vo11", 7) - .12 + i * .09, .4) for i in range(5)], ("paper-riffle", W("vo11", 9) - .1, .46), ("pop-a", W("vo11", 9) + .3, .3), ("tap", W("vo11", 12) - .1, .4), ("tap", W("vo11", 14) - .05, .4),
        *[("tap", F - 1.3 + i * .2, .2) for i in range(4)], ("impact-soft", F - .73, .24), ("impact-soft", F - .48, .24)]
