TITLE = "The sea took Grandpa's garden. And by law, it can keep it."
GAP, TAIL, BGM = {'vo01': 0.7, 'vo02': 0.8, 'vo03': 0.7, 'vo04': 0.7, 'vo05': 0.7, 'vo06': 0.7, 'vo07': 0.5, 'vo08': 0.6, 'vo09': 0.9}, 0.9, 0.42
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo05", 1) - .2, W("vo06", 0) - .45, "National Land Code, section 49"), (W("vo06", 0) - .1, W("vo07", 0) - .45, "Same section. A lawful sea wall<br>can be an exception.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("sea", 8.8, .05, W("vo03", 2), .34), ("creak", W("vo02", 5) - .1, .22), ("creak", W("vo02", 8), .18), *amb("sea", 8.8, W("vo03", 0) - .2, W("vo04", 0) - .3, .24), *amb("crickets", 3.1, W("vo03", 0) - .2, W("vo04", 0) - .5, .07), ("splash", W("vo04", 0) - .45, .34), *amb("underwater", 7, W("vo04", 0) - .3, W("vo06", 0) - .2, .5), *amb("bubbles", 2.7, W("vo04", 0), W("vo06", 0) - .6, .16), ("tap", W("vo04", 9), .3),
        *amb("sea", 8.8, W("vo06", 0) - .2, W("vo09", 0), .18), ("paper-riffle", W("vo07", 6), .36), ("gust", W("vo07", 7), .26), ("thud", W("vo08", 6), .26), ("tap", W("vo08", 9), .24), *amb("chirp", 2.5, W("vo08", 0), F - 1, .08), ("creak", W("vo09", 5), .26), ("creak", W("vo09", 7) + .5, .2), *amb("sea", 8.8, W("vo09", 0) - .2, F - .4, .26)]
