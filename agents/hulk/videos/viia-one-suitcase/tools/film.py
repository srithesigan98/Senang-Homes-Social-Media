TITLE = "The removal truck came with one suitcase"
GAP, TAIL, BGM = {"vo01": .34, "vo02": .34, "vo03": .42, "vo04": .4, "vo05": .4, "vo06": .4, "vo07": .4, "vo08": .4}, .78, .3
def notes(W, E, F):
    return [(W("vo04", 4), W("vo05", 0) - .34, "Indicative picture. Ask which<br>furniture is included."), (W("vo05", 0) - .1, W("vo06", 0) - .34, "Type A layout, on our price<br>list of 23 Nov 2026."), (W("vo07", 1), W("vo08", 0) - .34, "Abdullah Hukum LRT<br>and KTM station.")]
def sfx(W, E, F):
    cut = [W("vo02", 0) - .34, W("vo02", 4) - .3, W("vo03", 0) - .32, W("vo04", 0) - .34, W("vo04", 2) - .18, W("vo05", 0) - .34, W("vo06", 0) - .34, W("vo06", 11) - .3, W("vo07", 0) - .34, W("vo08", 0) - .34, W("vo09", 0) - .34, F - .5]
    n = W("vo04", 4) - .1
    return [*[("whoosh-b" if i % 2 else "whoosh-a", c - .02, .34) for i, c in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", c, .3) for i, c in enumerate(cut)],
        ("rumble", .02, .3), ("creak", .7, .16), ("impact-soft", W("vo01", 4) - .1, .4), ("boing", W("vo01", 7), .24),
        ("impact-soft", W("vo02", 0) - .26, .3), ("tap", W("vo02", 1) - .08, .5), ("impact-soft", W("vo02", 2) - .2, .3), ("tap", W("vo02", 3) - .08, .5), ("ding", W("vo02", 9), .46), ("tock", W("vo02", 5), .3), ("tock", W("vo02", 5) + .62, .3), ("creak", W("vo02", 10), .22), ("impact-soft", W("vo02", 12) - .06, .36),
        ("crickets", W("vo03", 0), .2), ("tick", W("vo03", 4) + .1, .16), ("tick", W("vo03", 4) + .32, .1),
        ("whoosh-a", W("vo04", 0) + .1, .34), ("ding", W("vo04", 1) + .5, .36), ("paper-riffle", W("vo04", 2) + .05, .5), ("impact-soft", W("vo04", 2) + .5, .36), *[("pop-b" if i % 2 else "pop-a", n + i * .44, .42) for i in range(7)], ("tap", W("vo04", 12), .4), ("impact-soft", W("vo04", 13) - .05, .4),
        ("paper-riffle", W("vo05", 0), .32), ("tap", W("vo05", 0) + 1.15, .5), ("tap", W("vo05", 3), .32), ("creak", W("vo05", 8), .16), *[("tick", W("vo05", 11) + i * .06, .3) for i in range(9)], ("pop-a", W("vo05", 11), .4), ("ding", W("vo05", 12) + .1, .3),
        ("tap", W("vo06", 1), .3), ("ding", W("vo06", 5) - .06, .3), ("impact-soft", W("vo06", 7), .36), ("tap", W("vo06", 7) + .25, .5), ("paper-flip", W("vo06", 9) + .1, .5), ("whoosh-b", W("vo06", 9) + .12, .3), ("creak", W("vo06", 13) - .12, .3), ("impact-soft", W("vo06", 13) + .1, .4), ("boing", W("vo06", 13) + .16, .26), ("tock", W("vo06", 16) - .12, .5), ("splash", W("vo06", 16) - .04, .5),
        ("rumble", W("vo07", 0), .2), ("tap", W("vo07", 5), .3), ("boing", W("vo07", 8) - .05, .26), ("pop-a", W("vo07", 9), .4), ("tick", W("vo07", 9) + .12, .4),
        ("pop-b", W("vo08", 0) - .18, .36), *[("tock", W("vo08", 1) - .1 + i * .09, .4) for i in range(4)], ("paper-riffle", W("vo08", 4) - .1, .5), ("tap", W("vo08", 7) - .1, .4), ("tap", W("vo08", 8) - .05, .4),
        ("crickets", W("vo09", 0), .14), ("tap", W("vo09", 0), .4), ("tap", W("vo09", 3) - .08, .4), ("boing", W("vo09", 6), .2), ("rumble", F - .45, .26)]
