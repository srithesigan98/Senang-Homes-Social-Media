TITLE = "Your air-con was invented for paper"
GAP, TAIL, BGM = {"vo01": .34, "vo04": .4, "vo06": .36}, .62, .3
def notes(W, E, F):
    return [(W("vo02", 0), W("vo04", 0) - .3, "Sackett &amp; Wilhelms printers,<br>Brooklyn, New York, 1902."), (W("vo05", 0), W("vo07", 0) - .3, "Widely called the first modern<br>air conditioner. Not the only one."), (W("vo07", 0), W("vo09", 0) - .3, "Normal: a steady drip from the pipe.<br>Water inside the room: call someone.")]
def sfx(W, E, F):
    cut = [("vo02", .32), ("vo03", .3), ("vo04", .32), ("vo05", .36), ("vo06", .3), ("vo07", .34), ("vo08", .3), ("vo09", .3)]
    return [*[("whoosh-b" if i % 2 else "whoosh-a", W(v, 0) - c - .02, .34) for i, (v, c) in enumerate(cut)], *[("paper-flip" if i % 2 else "paper-riffle", W(v, 0) - c, .3) for i, (v, c) in enumerate(cut)],
        ("pop-a", W("vo01", 6), .4), ("impact-soft", W("vo01", 10), .42),
        ("tap", W("vo02", 0), .5), ("tap", W("vo02", 1), .5), ("rumble", W("vo02", 3), .22), ("pop-b", W("vo02", 7), .3),
        *[("pop-a" if i % 2 else "pop-b", W("vo03", 1) + i * .17, .22) for i in range(5)], ("boing", W("vo03", 6), .4), ("whoosh-a", W("vo03", 9), .3), ("pop-b", W("vo03", 10), .44),
        ("impact-soft", W("vo04", 1), .44), ("impact-soft", W("vo04", 2), .44), ("impact-soft", W("vo04", 3), .44), ("boing", W("vo04", 6), .34),
        ("tap", W("vo05", 1), .5), ("paper-riffle", W("vo05", 5) - .1, .4), *[("tick", W("vo05", 5) + .15 + i * .14, .3) for i in range(8)],
        ("tock", W("vo06", 2), .36), ("ding", W("vo06", 6), .42), ("tap", W("vo06", 8), .44), *[("pop-a" if i % 2 else "pop-b", W("vo06", 10) + i * .17, .34) for i in range(3)],
        *[("tick", W("vo07", 0) + .1 + i * .42, .3) for i in range(5)], ("pop-a", W("vo07", 8), .36), ("splash", W("vo07", 10), .26), 
        ("tap", W("vo08", 4), .44), *[("tock", W("vo08", 4) + .25 + i * .16, .2) for i in range(5)], ("splash", W("vo08", 11), .42), ("boing", W("vo08", 11) + .05, .28),
        ("tap", W("vo09", 0), .5), ("tap", W("vo09", 1), .5), ("pop-b", E("vo09"), .4), ("paper-flip", F - .4, .3)]
