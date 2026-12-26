TITLE = "Which home would you pick?"
GAP, TAIL, BGM = {"vo01": .4, "vo02": .4, "vo03": .4, "vo04": .4, "vo05": .5, "vo07": .45}, .62, .3
def notes(W, E, F):
    return [(W("vo02", 0) - .3, W("vo03", 0) - .34, "A made-up floor. In a real project,<br>each home can have its own price."), (W("vo06", 9), W("vo07", 0) - .34, "Ask for the full floor plan,<br>not only your own unit's.")]
def sfx(W, E, F):
    cut = [("vo02", .34), ("vo03", .34), ("vo04", .34), ("vo05", .34), ("vo06", .36), ("vo07", .34), ("vo08", .34), ("vo09", .3)]
    P, n, k = .4, [], 0
    while k * P < W("vo02", 0) - .4: n.append(max(k * P, .02)); k += 1
    k = 1
    while F - k * P > W("vo09", 0): n.append(F - k * P); k += 1
    d, dd = W("vo02", 11) - .22, []
    while d < W("vo03", 0) - .5: dd.append(d); d += .95
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        *[("pop-a" if i % 2 else "pop-b", x, .2) for i, x in enumerate(n)], ("tap", W("vo01", 1), .44), ("tap", W("vo01", 3), .44), ("tap", W("vo01", 5), .44),
        ("tick", W("vo02", 6), .3), ("creak", W("vo02", 7) - .1, .2), ("ding", W("vo02", 10), .26), *[("ding", x + .02, .5) for x in dd],
        *[("tap" if i % 2 else "tock", W("vo03", 7) - .1 + i * .16, .28) for i in range(5)], ("impact-soft", W("vo03", 7) + .95, .36), ("crickets", W("vo03", 11), .14), ("boing", W("vo03", 13), .24),
        ("pop-a", W("vo04", 6) - .05, .36), ("pop-b", W("vo04", 6) + .12, .36), ("pop-a", W("vo04", 6) + .28, .36), ("chirp", W("vo04", 9), .28), ("rumble", W("vo04", 11), .26), ("tap", W("vo04", 11), .4),
        ("tap", W("vo05", 2), .4), ("ding", W("vo05", 4), .2), ("whoosh-a", W("vo05", 6) - .05, .36), ("impact-soft", W("vo05", 6) + .7, .4), ("boing", W("vo05", 9), .24),
        ("tap", W("vo06", 0), .4), ("paper-riffle", W("vo06", 3) - .15, .5), *[("tick", W("vo06", 6) + i * .13, .36) for i in range(4)], ("impact-soft", W("vo06", 9) - .05, .4),
        ("tap", W("vo07", 0), .4), ("pop-a", W("vo07", 2), .4), ("tap", W("vo07", 3), .4), ("pop-b", W("vo07", 5), .4), ("tap", W("vo07", 7), .4), ("ding", W("vo07", 9), .3),
        *[("pop-b" if i % 2 else "pop-a", W("vo08", j), .42) for i, j in enumerate([1, 2, 3, 5])], ("impact-soft", W("vo08", 6) - .1, .4),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
