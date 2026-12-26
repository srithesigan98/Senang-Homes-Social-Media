TITLE = "Grandma left us her house. We can't sell it. Not yet."
GAP, TAIL, BGM = {"vo01": .5, "vo02": .5, "vo03": .4, "vo04": .45, "vo05": .4, "vo06": .45, "vo07": .45, "vo08": .5, "vo09": .5}, 0.8, .36
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .3: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo05", 0) - .2, W("vo06", 0) - .35, "With a will: probate. Without:<br>letters of administration."), (W("vo07", 0) - .2, W("vo08", 0) - .35, "Some sales need more steps.<br>Ask a lawyer first.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .16) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("chirp", 2.7, .6, W("vo02", 0) - .5, .09), *amb("wind", 2.5, .1, W("vo02", 0) - .6, .05), *[("tock" if i % 2 else "tick", W("vo02", 0) + i * .5, .3 if i % 2 else .4) for i in range(6)], ("thud", W("vo02", 7) + .1, .26), ("tap", W("vo02", 7) + .42, .2),
        ("creak", W("vo03", 2) - .1, .2), ("tap", W("vo03", 6), .3), ("scribble", W("vo03", 8) - .1, .26), ("tap", W("vo04", 3), .3), ("paper-flip", W("vo04", 5), .3), ("paper-riffle", W("vo05", 6) - .2, .34), ("thud", W("vo05", 11), .26),
        ("scribble", W("vo06", 4), .4), ("scribble", W("vo06", 7), .36), ("impact-soft", W("vo06", 10) + .1, .45), ("creak", W("vo07", 0), .24), ("door", W("vo07", 0) + .45, .3), *amb("chirp", 1.3, W("vo07", 1), W("vo08", 0), .14),
        ("tap", W("vo08", 6), .3), ("tap", W("vo08", 10), .3), *amb("crickets", 3.1, W("vo09", 0) - .2, F - 1.4, .1), ("bell", W("vo09", 6), .14)]
