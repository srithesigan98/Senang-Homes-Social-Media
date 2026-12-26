TITLE = "This house has 300 legs"
GAP, TAIL, BGM = {"vo02": .36, "vo03": .4, "vo05": .5, "vo06": .5, "vo07": .5}, .62, .3
def notes(W, E, F):
    return [(W("vo03", 0), W("vo04", 0) - .3, "Near Kuala Kangsar, July 2018.<br>Reports say 80 to 150 people."), (W("vo06", 0), W("vo07", 0) - .34, "Angkat = lift. Rumah = house.<br>Also called usung rumah."), (W("vo08", 0), W("vo09", 0) - .3, "Get approval in writing before<br>you touch any wall.")]
def sfx(W, E, F):
    cut = [("vo02", .3), ("vo03", .32), ("vo04", .34), ("vo05", .3), ("vo06", .36), ("vo07", .36), ("vo08", .36), ("vo09", .3)]
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        *[("tap" if i % 2 else "tock", .15 + i * .22, .2) for i in range(14)], ("creak", .6, .22), ("pop-a", W("vo01", 9), .3),
        ("tap", W("vo02", 0), .4), ("boing", W("vo02", 3), .2), *[("pop-a" if i % 2 else "pop-b", W("vo02", 5) + i * .12, .24) for i in range(4)],
        ("tap", W("vo03", 0), .5), ("creak", W("vo03", 5), .26), ("rumble", W("vo03", 9), .26), ("impact", W("vo03", 12) + .02, .4),
        ("tap", W("vo04", 0), .4), ("tock", W("vo04", 8), .4), ("boing", W("vo04", 10), .28), ("impact-soft", W("vo04", 14), .4), ("ding", W("vo04", 12), .26),
        *[("pop-b" if i % 2 else "pop-a", W("vo05", 1) + i * .16, .3) for i in range(6)], ("whoosh-b", W("vo05", 4) - .18, .3), ("tock", W("vo05", 5), .4), ("tock", W("vo05", 6), .4), ("tock", W("vo05", 7), .4), ("tap", W("vo05", 9), .5), ("tap", W("vo05", 10), .5), ("impact-soft", W("vo05", 11), .5), ("ding", W("vo05", 11) + .1, .3),
        ("tap", W("vo06", 2), .4), ("whoosh-a", W("vo06", 4) - .1, .3), ("tock", W("vo06", 6), .4), ("pop-a", W("vo06", 7), .3), ("ding", W("vo06", 9), .34),
        ("creak", W("vo07", 1), .3), ("impact", W("vo07", 8), .4), ("whoosh-a", W("vo07", 9) - .24, .3), *[("tap" if i % 2 else "tock", W("vo07", 13) + i * .13, .28) for i in range(5)],
        ("tap", W("vo08", 5), .3), *[("tap" if i % 2 else "tock", W("vo08", 9) - .1 + i * .13, .26) for i in range(4)], ("creak", W("vo08", 14), .34), ("impact-soft", W("vo08", 17), .46), ("boing", W("vo08", 17) + .1, .2),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
