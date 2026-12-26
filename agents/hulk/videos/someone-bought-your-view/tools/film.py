TITLE = "Someone just bought your view"
GAP, TAIL, BGM = {"vo01": .4, "vo03": .4, "vo04": .4, "vo05": .4, "vo06": .5, "vo07": .5}, .62, .3
def notes(W, E, F):
    return [(W("vo04", 0), W("vo05", 0) - .34, "Kuala Lumpur Local Plan 2040.<br>This little map is made up."), (W("vo05", 0), W("vo06", 0) - .34, "Zone “Residential 1”.<br>Other cities have their own plans."), (W("vo06", 0), W("vo07", 0) - .36, "“Major Commercial”, base plot ratio<br>1:8. Some sites can get more."), (W("vo07", 0), W("vo08", 0) - .36, "Zone “Public Open Space 1”."), (W("vo08", 6), W("vo09", 0) - .3, "See the plan at DBKL, or ask<br>the city planning department.")]
def sfx(W, E, F):
    cut = [("vo02", .34), ("vo03", .34), ("vo04", .34), ("vo05", .34), ("vo06", .34), ("vo07", .36), ("vo08", .36), ("vo09", .3)]
    a, z = W("vo06", 2) - .1, W("vo06", 9)
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        ("paper-riffle", .05, .5), ("whoosh-a", .7, .4), ("boing", 1.1, .24), ("chirp", W("vo01", 4), .2), ("pop-a", W("vo01", 8), .4), ("tap", W("vo01", 13) - .1, .4),
        ("tap", W("vo02", 0), .4), ("tick", W("vo02", 2), .4), *[("pop-a" if i % 2 else "pop-b", W("vo02", 5) + i * .07, .26) for i in range(5)], ("ding", W("vo02", 6), .24), ("crickets", W("vo02", 9), .16),
        ("impact-soft", W("vo03", 3), .4), ("boing", W("vo03", 7) - .1, .26), *[("tick" if i % 2 else "tock", W("vo03", 8) + i * .22, .34) for i in range(4)], ("rumble", W("vo03", 10) - .3, .3),
        *[("pop-a" if i % 2 else "pop-b", W("vo04", 3) - .3 + i * .1, .2) for i in range(9)], ("tap", W("vo04", 9), .4),
        *[("impact-soft", W("vo05", 2) + i * .13, .34) for i in range(3)], *[("tick", W("vo05", 4) + i * .14, .4) for i in range(3)], ("ding", W("vo05", 6) + .3, .3),
        *[("impact-soft" if i < 7 else "impact", a + i * (z - a) / 8, .3 + .03 * i) for i in range(8)], ("boing", W("vo06", 9) + .1, .22),
        *[("pop-b" if i % 2 else "pop-a", W("vo07", 1) + i * .1, .28) for i in range(4)], ("chirp", W("vo07", 3), .24), ("creak", W("vo07", 9) - .05, .3), ("impact-soft", W("vo07", 10), .4), ("tap", W("vo07", 11), .4),
        ("tap", W("vo08", 0), .4), ("paper-riffle", W("vo08", 6), .5), ("creak", W("vo08", 7), .2), ("pop-a", W("vo08", 11), .4),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("whoosh-a", F - .8, .34), ("paper-flip", F - .4, .3)]
