TITLE = 'The wall remembers'
GAP, TAIL, BGM = {"vo01": .5, "vo02": .45, "vo03": .5, "vo04": .45, "vo05": .5, "vo06": .45, "vo07": .45, "vo08": .45, "vo09": .45}, 0.8, .36
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .3: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return []
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .16) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *[("drip", .9 + i * 1.07, .16) for i in range(3)], ("tap", W("vo01", 10), .3), ("shower", W("vo02", 0) - .2, .05), *amb("chirp", 1.6, W("vo02", 0), W("vo03", 0) - .4, .12), ("ding", W("vo02", 3), .16), ("scribble", W("vo03", 6), .3), ("bubbles", W("vo03", 11), .16),
        ("boing", W("vo04", 6), .2), ("tick", W("vo04", 4), .4), ("steps", W("vo05", 6), .24), ("thud", W("vo05", 7), .34), *amb("chirp", 2.2, W("vo06", 0), W("vo06", 9), .1), *amb("crickets", 3.1, W("vo06", 11) - .2, W("vo07", 0) - .2, .1), ("splash", W("vo06", 12), .1), ("bubbles", W("vo06", 13), .16),
        *amb("rain", 1.85, W("vo07", 0) - .2, W("vo08", 0) - .3, .14), ("thunder", W("vo07", 9) - .1, .22), ("splash", W("vo07", 5), .14), ("chirp", W("vo08", 6), .2), *amb("rain", 1.85, W("vo08", 7) - .2, W("vo09", 0) + .1, .14), ("thunder", W("vo08", 7), .16),
        *amb("rain", 1.85, W("vo09", 0), W("vo10", 0), .06), ("scribble", W("vo09", 1), .34), ("scribble", W("vo09", 5), .34), ("tap", W("vo09", 9), .3), *[("drip", F - 1.9 + i * 1.07, .14) for i in range(2)]]
