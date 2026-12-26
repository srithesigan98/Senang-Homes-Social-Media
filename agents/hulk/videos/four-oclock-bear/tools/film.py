TITLE = 'Every day at four, a bear walks into this condo.'
GAP, TAIL, BGM = {'vo01': 0.7, 'vo02': 0.55, 'vo03': 0.55, 'vo04': 0.6, 'vo05': 0.8, 'vo06': 0.7, 'vo07': 0.5, 'vo08': 0.6, 'vo09': 0.6}, 0.9, 0.4
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo05", 0) - .2, W("vo06", 0) - .45, "How far in depends on the season,<br>the floor and what is outside."), (W("vo06", 4) - .2, W("vo07", 0) - .4, "In KL the sun goes down roughly<br>in the west, all year.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("giant-breath", 4.6, .2, W("vo03", 0), .34), ("thud", .25, .30), ("impact-soft", .3, .22), ("creak", 1.5, .12), ("gust", W("vo02", 9), .3), ("creak", W("vo03", 4), .2), ("thud", W("vo04", 2), .3), ("creak", W("vo04", 4), .28), *amb("giant-breath", 4.6, W("vo04", 5), W("vo06", 0), .36), ("impact-soft", W("vo05", 4), .3),
        *amb("breeze", 7, W("vo06", 0) - .3, W("vo08", 0), .10), *amb("chirp", 2.3, W("vo07", 0) - .2, W("vo08", 0) - .4, .12), ("tick", W("vo08", 3), .4), ("tock", W("vo08", 3) + .35, .3), *amb("breeze", 7, W("vo09", 0) - .3, F - .3, .14), *amb("giant-breath", 4.6, W("vo09", 3), F - 1, .26)]
