TITLE = 'He sold his land to go to Mecca.'
GAP, TAIL, BGM = {'vo01': 0.7, 'vo02': 0.5, 'vo03': 0.6, 'vo04': 0.5, 'vo05': 0.7, 'vo06': 0.9, 'vo07': 0.45, 'vo08': 0.6, 'vo09': 0.6, 'vo10': 0.6}, 0.9, 0.46
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo02", 0) - .1, W("vo03", 0) - .4, "The farmer is made up.<br>Many villagers paid this way.<br>Scenes are painted."), (W("vo07", 0) - .1, W("vo08", 0) - .4, "Ungku Aziz, economics<br>lecturer, Universiti Malaya,<br>30 Sept 1959."), (W("vo09", 0) - .1, W("vo10", 0) - .4, "First savings, 30 Sept 1963:<br>1,281 people,<br>RM46,610 in all.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("breeze", 7, .1, W("vo03", 0), .22), *amb("chirp", 2.8, .6, W("vo02", 0) + 3, .08), ("splash", W("vo02", 0) + .1, .12), ("splash", W("vo02", 13), .10),
        ("scribble", W("vo03", 5), .3), ("paper-flip", W("vo03", 9), .3), *amb("chirp", 2.8, W("vo03", 0), W("vo04", 0) - .5, .06),
        *amb("sea", 6, W("vo04", 0) - .4, W("vo05", 0) - .2, .3), ("horn", W("vo04", 0) - .25, .3), ("steps", W("vo05", 0) - .1, .2), *amb("crickets", 3.1, W("vo05", 0) - .2, W("vo06", 0) - .4, .10),
        *amb("wind", 6, W("vo06", 0) - .3, W("vo07", 0) - .3, .24), ("steps", W("vo06", 3), .22), ("creak", W("vo06", 7), .14), *amb("crickets", 3.1, W("vo07", 0) - .2, W("vo08", 0) - .3, .14),
        *[("tap", W("vo07", 0) + .1 + q * .19 + .05 * (q % 3 == 1), .16) for q in range(22)], ("ding", W("vo07", 0) + 4.4, .13), ("coin", W("vo08", 3) - .05, .34), ("coin", W("vo08", 6) - .05, .30), *amb("breeze", 7, W("vo08", 0) - .2, W("vo09", 0), .16), *amb("chirp", 2.5, W("vo08", 0), W("vo09", 0), .08),
        ("coin", W("vo09", 5), .2), ("coin", W("vo09", 6) + .3, .16), ("thud", W("vo09", 9), .2), ("paper-flip", W("vo09", 11), .22), *amb("chirp", 2.3, W("vo10", 0) - .2, F - 1, .12), *amb("breeze", 7, W("vo10", 0) - .3, F - .3, .2)]
