"""Everything about this film that is not a picture: words, gaps, sounds. Read by tts.py, align.py and build.py."""
TITLE = "Planes used to land here"
BG = "#123A5E"
LINES = [  # id, silence before it, what the voice says, what the captions show ({n} = one caption word for n spoken words)
    ("vo01", .12, "Planes used to land here.", "Planes used to land here."),
    ("vo02", .55, "This was KL's main airport. Then, in nineteen sixty-five, the flights moved to Subang.", "This was KL's main airport. Then, in 1965,{2} the flights moved to Subang."),
    ("vo03", .55, "The air force stayed until twenty eighteen. Then the runway went quiet.", "The air force stayed until 2018.{2} Then the runway went quiet."),
    ("vo04", .6, "That left four hundred and eighty-six acres inside the city. About two hundred and seventy-five football pitches.", "That left 486{4} acres inside the city. About 275{4} football pitches."),
    ("vo05", .6, "There's a plan to build a whole new district on it. But the government says finishing it could take fifty years.", "There's a plan to build a whole new district on it. But the government says finishing it could take 50 years."),
    ("vo06", .5, "By then, this chick is a grandfather.", "By then, this chick is a grandfather."),
    ("vo07", .7, "So if you buy nearby, buy for what's there today. Not for the drawing.", "So if you buy nearby, buy for what's there today. Not for the drawing."),
    ("vo08", .6, "We list three condos around Sungai Besi. Want the list?", "We list 3 condos around Sungai Besi. Want the list?"),
    ("vo09", 1.3, "Follow Senang Homes for more info.", "Follow Senang Homes for more info."),
]
TAIL = 2.2
SAY = {"sˈɛnaŋ": "sənˈaŋ", "sˈʌŋɡaɪ bɪsi": "sˈuːŋaɪ bəsˈiː", "sˈʌbaŋ": "sˈuːbaŋ"}  # Malay names the voice reads the English way
BREAK = {("vo05", 2), ("vo05", 6), ("vo08", 3), ("vo09", 2)}


def sfx(W, end):
    cut = [("whoosh-b", W(v, 0) - .45, .4) for v in ("vo02", "vo03", "vo04", "vo05", "vo07", "vo08")]
    return cut + [
        ("flyby", 0, .5), ("impact-soft", 1.0, .75), ("rumble", 1.0, .5),  # it comes in, the wheels touch
        ("pop-a", W("vo02", 1), .4), ("whoosh-a", W("vo02", 9) - .15, .5), ("pop-b", end("vo02") - .45, .45),
        ("impact-soft", W("vo03", 5), .5), ("flyby", W("vo03", 5) - .5, .45),
        ("impact-soft", W("vo04", 2), .55), *[("tick", W("vo04", 8) - .1 + i * .12, .32) for i in range(12)], ("ding", W("vo04", 8) + 1.5, .35),
        ("pop-a", W("vo05", 2), .4), ("pop-b", W("vo05", 2) + .3, .4), ("whoosh-a", W("vo05", 19) - .1, .45), ("ding", W("vo06", 6) + .1, .45),
        ("pop-a", W("vo07", 5) + .35, .4), ("pop-b", W("vo07", 5) + .63, .4), ("pop-a", W("vo07", 5) + .91, .4), ("impact-soft", W("vo07", 10) + .1, .6), ("whoosh-a", W("vo07", 13), .5),
        ("pop-a", W("vo08", 2), .4), ("pop-b", W("vo08", 2) + .22, .4), ("pop-a", W("vo08", 2) + .44, .4), ("ding", end("vo08") + .35, .5), ("pop-a", W("vo09", 0), .45), ("tick", end("vo09") + .45, .6), ("ding", end("vo09") + .5, .45)]
