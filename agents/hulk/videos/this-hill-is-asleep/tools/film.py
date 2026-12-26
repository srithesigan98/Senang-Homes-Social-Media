TITLE = "This hill is asleep. And there's a house on its back."
GAP, TAIL, BGM = {'vo01': 0.7, 'vo02': 0.8, 'vo03': 0.6, 'vo04': 0.7, 'vo05': 0.6, 'vo06': 0.9, 'vo07': 0.5, 'vo08': 0.7, 'vo09': 0.7}, 0.9, 0.42
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo03", 6) - .2, W("vo04", 0) - .45, "Builders call them weep holes."), (W("vo08", 0) - .1, W("vo09", 0) - .45, "A geotechnical engineer. In<br>danger: leave, then call 999.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("giant-breath", 4.6, .2, W("vo02", 0) - .4, .40), *amb("chirp", 2.6, .9, W("vo02", 0) - .6, .08), *amb("rain", 5.6, W("vo02", 0) - .4, W("vo03", 0), .30), ("bubbles", W("vo02", 5), .22), *amb("drip", .55, W("vo03", 0), W("vo04", 0) - .4, .26), ("rumble", W("vo04", 5), .22), ("creak", W("vo04", 9), .2),
        ("creak", W("vo05", 4), .24), ("snap", W("vo05", 7), .3), ("bubbles", W("vo05", 10), .16), *amb("rain", 5.6, W("vo06", 0) - .3, W("vo07", 0) - .1, .30), ("thunder", W("vo06", 0) - .1, .34), ("rumble", W("vo06", 4), .36), *amb("drip", .8, W("vo07", 0), W("vo08", 0) - .4, .16), ("splash", W("vo07", 9), .2), *amb("chirp", 2.4, W("vo07", 1), F - 1, .08),
        *amb("giant-breath", 4.6, W("vo08", 1), W("vo09", 0), .34), ("creak", W("vo09", 7), .2), ("tap", W("vo09", 11), .22), *amb("giant-breath", 4.6, W("vo09", 1), F - 1, .30)]
