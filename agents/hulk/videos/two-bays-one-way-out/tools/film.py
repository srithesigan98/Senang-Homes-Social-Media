TITLE = "Two parking bays, one way out"
GAP, TAIL, BGM = {"vo01": .4, "vo03": .4, "vo04": .5, "vo06": .5, "vo07": .45}, .62, .3
def notes(W, E, F):
    return [(W("vo06", 8), W("vo07", 0) - .36, "Renting out one bay of a tandem pair?<br>Check your building's rules first."), (W("vo07", 10), W("vo08", 0) - .36, "On the strata title = yours.<br>If not, ask who owns the bay.")]
def sfx(W, E, F):
    cut = [("vo02", .34), ("vo03", .34), ("vo04", .34), ("vo05", .34), ("vo06", .34), ("vo07", .36), ("vo08", .36), ("vo09", .3)]
    P, n, k = 1.25, [], 0
    while k * P < W("vo02", 0) - .4: n.append(max(k * P, .02)); k += 1
    k = 1
    while F - k * P > W("vo09", 0): n.append(F - k * P); k += 1
    f = W("vo04", 9) - .05
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        *[("impact-soft", x, .4) for x in n], *[("honk", x + .03, .3) for x in n],
        *[("tick" if i % 2 else "ding", W("vo02", 0) + i * .14, .2) for i in range(8)], *[("tap" if i % 2 else "tock", W("vo02", 5) - .08 + i * .15, .28) for i in range(5)], ("impact-soft", W("vo02", 7) - .05, .36), ("tap", W("vo02", 10), .4),
        ("tap", W("vo03", 0), .4), ("impact-soft", W("vo03", 3), .46), ("whoosh-b", W("vo03", 6) - .1, .3), ("pop-a", W("vo03", 9) - .15, .4), ("boing", W("vo03", 9), .2),
        ("tap", W("vo04", 0), .4), ("tick", W("vo04", 6), .4), ("tick", W("vo04", 10), .4), ("whoosh-a", f, .34), ("pop-a", f + .1, .36), ("whoosh-b", f + .85, .34), ("pop-b", f + .75, .36),
        ("tap", W("vo05", 0), .4), ("ding", W("vo05", 3), .26), ("whoosh-a", W("vo05", 5) - .1, .34), ("whoosh-b", W("vo05", 5) + .1, .34),
        ("tap", W("vo06", 0), .4), ("chirp", W("vo06", 2), .24), ("tick", W("vo06", 6), .3), ("whoosh-a", W("vo06", 8) - .12, .3), *[("tick", W("vo06", 9) + i * .09, .3) for i in range(5)], ("impact-soft", W("vo06", 12), .4), ("boing", W("vo06", 14) - .2, .24),
        ("tap", W("vo07", 0), .4), ("pop-a", W("vo07", 5) - .1, .36), ("pop-b", W("vo07", 8), .36), ("impact-soft", W("vo07", 10), .44), ("tick", W("vo07", 14), .3),
        ("ding", W("vo08", 0), .3), ("creak", W("vo08", 3) + .1, .3), ("tock", W("vo08", 5) - .1, .4), ("pop-b", W("vo08", 8), .3),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
