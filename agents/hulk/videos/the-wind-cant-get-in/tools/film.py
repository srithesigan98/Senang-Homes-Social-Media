TITLE = 'The wind has been trying to get into this house, all day.'
GAP, TAIL, BGM = {'vo01': 0.6, 'vo02': 0.6, 'vo03': 0.6, 'vo04': 0.6, 'vo05': 0.6, 'vo06': 0.7, 'vo07': 0.5, 'vo08': 0.55, 'vo09': 0.6}, 0.9, 0.42
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo06", 0) - .2, W("vo07", 0) - .45, "Two openings on different walls,<br>and a clear path between.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("breeze", 7, .1, W("vo03", 0), .20), ("tap", .55, .2), ("tap", .95, .16), ("gust", W("vo02", 0) - .2, .42), ("gust", W("vo02", 7), .34), ("paper-riffle", W("vo03", 1), .3), ("gust", W("vo03", 1) - .3, .3), ("thup", W("vo03", 6), .22), *amb("buzz", 2.2, W("vo04", 0), W("vo05", 0) - .6, .05),
        ("gust", W("vo05", 5) + .1, .55), ("paper-riffle", W("vo05", 7), .4), ("paper-flip", W("vo05", 10), .4), ("gust", W("vo05", 11), .5), *amb("breeze", 7, W("vo06", 0) - .3, W("vo07", 0), .16), *amb("chirp", 2.6, W("vo06", 1), W("vo07", 0) - .4, .10), ("creak", W("vo06", 8), .12), ("door", W("vo07", 7), .3), ("gust", W("vo07", 8), .5),
        ("paper-flip", W("vo08", 7), .34), ("paper-riffle", W("vo08", 9), .26), *amb("frying", 3.6, W("vo09", 0) - .3, W("vo10", 0), .22), *amb("breeze", 7, W("vo09", 0), F - .3, .16)]
