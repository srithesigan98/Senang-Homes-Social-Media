TITLE = "Don't knock down this wall"
GAP, TAIL, BGM = {"vo01": .4, "vo02": .4, "vo04": .45, "vo05": .45, "vo07": .5}, .62, .3
def notes(W, E, F):
    return [(W("vo04", 2), W("vo05", 0) - .3, "Even a divider needs written approval<br>from the management first."), (W("vo06", 0), W("vo07", 0) - .34, "Pipes and wires can hide<br>in any wall, too."), (W("vo07", 7), W("vo08", 0) - .3, "Strata by-law 27 (2015). Some works<br>need the city council too.")]
def sfx(W, E, F):
    cut = [("vo02", .34), ("vo03", .32), ("vo04", .34), ("vo05", .34), ("vo06", .32), ("vo07", .36), ("vo08", .36), ("vo09", .3)]
    P, n = 1.5, []
    k = 0
    while k * P < W("vo02", 0) - .4: n.append(max(k * P, .02)); k += 1
    k = 1
    while F - k * P > W("vo09", 0): n.append(F - k * P); k += 1
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        *[("impact", x, .5) for x in n], *[("creak", x + .12, .24) for x in n], ("tap", W("vo01", 8), .4),
        ("tap", W("vo02", 0), .4), ("chirp", W("vo02", 1), .26), ("pop-a", W("vo02", 7) - .15, .4), ("ding", W("vo02", 8), .24),
        ("pop-a", W("vo03", 0) + .1, .36), ("pop-b", W("vo03", 0) + .22, .36), ("tap", W("vo03", 6) - .1, .4), ("tap", W("vo03", 6) + .04, .4), ("boing", W("vo03", 9), .2),
        ("paper-riffle", W("vo04", 2), .36), *[("tap" if i % 2 else "tock", W("vo04", 6) - .08 + i * .15, .32) for i in range(7)], ("ding", W("vo04", 9), .28),
        ("rumble", W("vo05", 2), .3), ("impact", W("vo05", 9), .46), *[("impact-soft", W("vo05", 10) - .15 + i * .13, .34) for i in range(6)], ("creak", W("vo05", 13), .28),
        ("pop-a", W("vo06", 1), .3), ("pop-b", W("vo06", 1) + .15, .3), ("impact", W("vo06", 6) - .05, .46),
        ("paper-riffle", W("vo07", 4) - .1, .36), ("tap", W("vo07", 5), .4), ("tap", W("vo07", 5) + .25, .4), ("whoosh-a", W("vo07", 7), .3), ("impact-soft", W("vo07", 10), .46), ("ding", W("vo07", 10) + .06, .3), ("tick", W("vo07", 12), .3), ("tick", W("vo07", 12) + .2, .3),
        ("tap", W("vo08", 0), .4), ("pop-b", W("vo08", 5) - .1, .36), ("boing", W("vo08", 5), .22), ("impact-soft", W("vo08", 10) - .08, .46), ("tap", W("vo08", 10) + .22, .4),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
