TITLE = "This house isn't his to sell"
GAP, TAIL, BGM = {"vo01": .45, "vo02": .4, "vo03": .4, "vo04": .5, "vo05": .4, "vo06": .45, "vo07": .4, "vo08": .5, "vo09": .5}, 0.75, .36
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .3: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo05", 0) - .2, E("vo05") + .3, "Peninsular Malaysia,<br>for a small fee."), (W("vo06", 0) - .2, E("vo06") + .3, "Ask for a<br>\"carian rasmi\".")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .16) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("chirp", 2.1, .5, W("vo04", 0) - .5, .1), ("chain", W("vo01", 3), .12), ("chain", W("vo02", 3) - .1, .3), ("tap", W("vo02", 3), .4), ("tap", W("vo02", 6), .4), ("tap", W("vo02", 13), .4), ("ding", W("vo02", 13) + .3, .16),
        *[("tick", W("vo03", 7) + i * .24, .3) for i in range(6)], ("scribble", W("vo04", 7) - .1, .3), ("scribble", W("vo04", 11) - .1, .3), ("creak", W("vo05", 3), .12), ("bell", W("vo05", 5), .1),
        ("impact-soft", W("vo06", 11) + .08, .75), ("thud", W("vo06", 11) + .08, .5), ("creak", W("vo07", 6), .2), ("rumble", W("vo07", 8), .12), ("tap", W("vo08", 7), .4), ("tap", W("vo08", 11), .4), ("tap", W("vo08", 14), .4), ("ding", W("vo08", 14) + .25, .22),
        ("door", W("vo09", 2) + .25, .45), ("roar", W("vo09", 5) - .1, .26), *[("steps", W("vo10", 0) + .1 + i * .55, .4) for i in range(4)], ("paper-riffle", W("vo10", 0) + .1, .2)]
