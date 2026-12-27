TITLE = 'This house is still waiting for its family.'
GAP, TAIL, BGM = {'vo01': 0.8, 'vo02': 0.6, 'vo03': 0.7, 'vo04': 1.0, 'vo05': 0.6, 'vo06': 0.5, 'vo07': 0.5, 'vo08': 0.6, 'vo09': 0.7}, 0.9, 0.44
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo07", 0) - .2, W("vo08", 0) - .45, "Malay: lesen pemaju, and<br>permit iklan dan jualan."), (W("vo08", 0) - .1, W("vo09", 0) - .45, "A licence is no guarantee. Teduh<br>lists abandoned projects too.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("breeze", 7, .1, W("vo03", 0), .20), *amb("chirp", 2.8, .8, W("vo03", 0) - .5, .08), ("paper-flip", W("vo02", 3), .34), ("creak", W("vo02", 11), .14), *amb("rain", 5.6, W("vo03", 0) - .4, W("vo04", 0) - .2, .24), ("flap", W("vo03", 11), .3), *amb("crickets", 3.1, W("vo04", 0) - .3, W("vo05", 0), .16),
        *amb("breeze", 7, W("vo05", 0) - .3, W("vo06", 0), .22), ("flap", W("vo05", 1), .3), ("flap", W("vo05", 4), .26), ("click-soft", W("vo06", 5), .3), ("tap", W("vo07", 1), .4), ("tap", W("vo07", 5), .4), *amb("rain", 5.6, W("vo08", 0) - .3, W("vo09", 0) - .1, .24), ("ding", W("vo08", 11), .2), ("knock", W("vo09", 3), .3), ("knock", W("vo09", 5), .26), ("door", W("vo09", 7), .3), *amb("chirp", 2.3, W("vo09", 0), F - 1, .12), *amb("breeze", 7, F - 3, F - .3, .12)]
