TITLE = "He didn't know he owned this land. The bank did."
GAP, TAIL, BGM = {"vo01": .75, "vo02": .55, "vo03": .6, "vo04": .6, "vo05": .7, "vo06": .6, "vo07": .75, "vo08": .8, "vo09": .7}, 1.1, .44
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo02", 0) - .2, W("vo03", 0) - .45, "Based on a real case.<br>The scenes are painted."), (W("vo04", 3) - .1, W("vo05", 0) - .45, "The rule from December 2000<br>to January 2010."), (W("vo07", 0) - .1, W("vo08", 0) - .45, "Judgment of 21 January 2010."), (W("vo09", 0) - .1, W("vo10", 0) - .45, "Peninsular Malaysia.<br>Not legal advice.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("breeze", 7, .1, W("vo02", 0), .18), ("rumble", .3, .14), ("paper-flip", .15, .26), ("paper-flip", W("vo01", 7) - .1, .3), ("chirp", 1.6, .08),
        ("bell", W("vo02", 0) - .25, .16), *amb("breeze", 7, W("vo02", 0) - .3, W("vo03", 0), .16), ("thunder", W("vo02", 1) + .7, .16), ("flap", W("vo02", 3), .24), ("paper-flip", W("vo02", 6), .3),
        *amb("crickets", 3.1, W("vo03", 0) - .3, W("vo04", 0) - .3, .14), ("scribble", W("vo03", 2) - .1, .36), ("tap", W("vo03", 11), .4),
        *amb("rain", 6, W("vo04", 0) - .3, W("vo05", 0) - .2, .22), ("thunder", W("vo04", 0) - .1, .2), ("chain", W("vo04", 14) - .05, .34),
        ("steps", W("vo05", 0) - .2, .2), ("gavel", W("vo05", 2), .3), ("steps", W("vo05", 3), .16), ("gavel", W("vo05", 6) - .04, .36),
        ("door", W("vo06", 3) - .1, .26), *amb("chirp", 2.8, W("vo06", 5), W("vo07", 0) - .4, .08), ("creak", W("vo06", 7), .12),
        ("paper-flip", W("vo07", 4), .3), ("paper-flip", W("vo07", 7), .3), ("ding", W("vo07", 9) - .1, .12), ("gavel", W("vo07", 12), .38), ("rumble", W("vo07", 12), .14),
        *amb("breeze", 7, W("vo08", 0) - .3, W("vo09", 0), .26), *amb("chirp", 2.4, W("vo08", 1), W("vo09", 0) - .4, .1), ("flap", W("vo08", 8) - .1, .24),
        *amb("drip", 1.9, W("vo09", 0), W("vo10", 0) - .4, .1), ("splash", W("vo09", 4), .18), *amb("crickets", 3.1, W("vo09", 7) - .3, W("vo10", 0) - .3, .1),
        ("paper-flip", W("vo10", 1), .28), *amb("chirp", 2.3, W("vo10", 0), F - 1, .1), ("paper-flip", W("vo10", 6) - .1, .3), *amb("breeze", 7, F - 3, F - .3, .12)]
