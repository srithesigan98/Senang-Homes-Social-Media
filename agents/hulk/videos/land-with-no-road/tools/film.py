TITLE = "You can't get to this land"
GAP, TAIL, BGM = {"vo01": .45, "vo02": .45, "vo03": .4, "vo04": .4, "vo05": .55, "vo06": .45, "vo07": .5, "vo08": .5, "vo09": .5}, 0.8, .36
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .3: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo06", 0) - .2, W("vo07", 0) - .35, "National Land Code,<br>Peninsular Malaysia."), (W("vo07", 8), W("vo08", 0) - .35, "A made-up map. Ask a<br>licensed surveyor or lawyer.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .16) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("wind", 2.5, .1, W("vo03", 0) - .6, .07), *amb("chirp", 2.3, .7, W("vo03", 0) - .5, .09), *amb("bubbles", 1.35, W("vo02", 1), W("vo02", 7), .07), ("tap", W("vo02", 3), .36), ("tap", W("vo02", 7), .36), ("tap", W("vo02", 13), .36), ("boing", W("vo02", 13) + .25, .14),
        ("unroll", W("vo03", 0) - .1, .4), ("thud", W("vo03", 4), .4), ("creak", W("vo04", 5) - .2, .26), ("steps", W("vo04", 2), .2), ("steps", W("vo04", 5) + .2, .2), ("thud", W("vo05", 4), .45), ("thud", W("vo05", 6), .5), ("chain", W("vo05", 6) + .3, .3), *[("drip", W("vo05", 2) + i * .43, .2) for i in range(5)],
        ("paper-riffle", W("vo06", 1), .3), ("bell", W("vo06", 8), .1), ("tock", W("vo06", 12), .3), ("paper-flip", W("vo07", 0), .3), ("scribble", W("vo07", 11) - .1, .4), ("tap", W("vo07", 15), .4), ("tap", W("vo07", 16) + .1, .4),
        ("ding", W("vo08", 3), .24), ("steps", W("vo08", 4), .2), *amb("splash", 1.7, W("vo09", 0), W("vo10", 2), .06), *amb("wind", 2.5, W("vo09", 0), F - .4, .07)]
