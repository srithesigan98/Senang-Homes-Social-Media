TITLE = "She never sold her land. It was sold anyway."
GAP, TAIL, BGM = {"vo01": .75, "vo02": .55, "vo03": .5, "vo04": .55, "vo05": .7, "vo06": .6, "vo07": .75, "vo08": .8, "vo09": .7}, 1.1, .44
def amb(n, d, a, b, v):  # a quiet bed of one sound from a to b
    o, t = [], a
    while t < b - .5: o.append((n, t, v)); t += d
    return o
def notes(W, E, F):
    return [(W("vo02", 0) - .2, W("vo03", 0) - .45, "Based on a real case.<br>The scenes are painted."), (W("vo07", 0) - .1, W("vo08", 0) - .45, "Judgments of 1995, 1997<br>and 2000."), (W("vo09", 0) - .1, W("vo10", 0) - .45, "Until January 2010. Peninsular<br>Malaysia. Not legal advice.")]
def sfx(W, E, F):
    return [*[("swish" if i % 2 else "swish-a", W(v, 0) - .3, .07) for i, v in enumerate(["vo02", "vo03", "vo04", "vo05", "vo06", "vo07", "vo08", "vo09", "vo10"])],
        *amb("sea", 6, .1, W("vo03", 0), .16), *amb("breeze", 7, .1, W("vo02", 0), .16), ("rumble", .3, .16), *amb("chirp", 2.8, W("vo02", 0) - .2, W("vo03", 0) - .6, .08), ("paper-flip", W("vo02", 5), .26),
        *amb("crickets", 3.1, W("vo03", 0) - .3, W("vo05", 0) - .3, .14), ("creak", W("vo03", 3), .16), ("flap", W("vo03", 6), .22), ("scribble", W("vo04", 2) - .1, .36), ("paper-flip", W("vo04", 8), .3),
        ("paper-flip", W("vo05", 3) - .1, .34), ("flap", W("vo05", 6), .3), ("flap", W("vo05", 6) + .5, .24), ("scribble", W("vo05", 3), .26), ("tap", W("vo05", 12), .36),
        ("creak", W("vo06", 3), .14), ("ding", W("vo06", 6), .14), ("creak", W("vo06", 11), .12), ("gavel", W("vo07", 4), .34), ("gavel", W("vo07", 9) - .04, .34), ("rumble", W("vo07", 12), .2),
        *amb("sea", 6, W("vo08", 0) - .3, W("vo09", 0), .16), ("gavel", W("vo08", 7), .34), ("chain", W("vo08", 10) - .05, .34), *amb("crickets", 3.1, W("vo09", 0) - .3, W("vo10", 0) - .2, .15), ("creak", W("vo09", 5), .12),
        ("door", W("vo10", 3), .26), *amb("chirp", 2.3, W("vo10", 0), F - 1, .1), *amb("breeze", 7, F - 3, F - .3, .12)]
