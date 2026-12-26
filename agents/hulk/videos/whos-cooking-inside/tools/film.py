TITLE = "Who's cooking in your house?"
GAP, TAIL, BGM = {"vo01": .5, "vo02": .45, "vo03": .45, "vo04": .5, "vo05": .5, "vo06": .5, "vo07": .5, "vo08": .5, "vo09": .5}, 0.8, .36
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .3: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo04", 0) - .2, W("vo05", 0) - .35, "\"As is, where is\". Read the<br>proclamation of sale."), (W("vo07", 0) - .2, W("vo08", 0) - .35, "Usually the buyer pays<br>for this. Ask a lawyer.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .16) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("crickets", 3.1, .1, W("vo02", 0) - .4, .09), *amb("shower", 1.2, .2, W("vo02", 0) - .4, .05), ("clank", W("vo01", 7), .16), ("clank", W("vo01", 8), .12), ("gavel", W("vo02", 5) - .02, .6), ("gavel", W("vo02", 5) + .26, .45), ("bell", W("vo02", 11), .08),
        ("paper-flip", W("vo03", 3), .3), ("paper-riffle", W("vo03", 6), .2), ("tap", W("vo04", 7), .36), ("creak", W("vo04", 7), .16), ("paper-flip", W("vo04", 10), .36), ("tap", W("vo04", 14), .3), ("knock", W("vo05", 4), .2), ("tock", W("vo05", 8), .26),
        ("knock", W("vo06", 6) - .02, .6), ("knock", W("vo06", 6) + .16, .5), *amb("crickets", 3.1, W("vo06", 0), W("vo07", 0) - .5, .08), ("bell", W("vo07", 7), .2), ("tock", W("vo07", 11), .26), *[("tick", W("vo07", 9) + i * .3, .26) for i in range(4)],
        ("ding", W("vo08", 8), .12), *amb("crickets", 3.1, W("vo08", 0) - .2, W("vo09", 0) - .4, .09), *amb("shower", 1.2, W("vo08", 13) - .2, W("vo09", 0) - .4, .07), ("clank", W("vo08", 16), .2), ("clank", W("vo08", 16) + .3, .16), *amb("chirp", 1.9, W("vo09", 0), W("vo10", 0), .09), ("scribble", W("vo09", 7), .14)]
