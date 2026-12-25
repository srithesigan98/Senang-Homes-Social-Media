# There's a moon base on Old Klang Road
A 36-second film for Lunar (Lunar Residence on our site, "Lunar Seputeh" in the developer's brochure). Flat, colourful science-cartoon look, our own world and characters. It loops: the last word, "Because...", runs into the first line.

| # | Voice | Picture |
|---|---|---|
| 1 | There's a moon base on Old Klang Road. | A hornbill in a space helmet hammers the road sign into the moon, one blow per word. The moon is cheese inside. |
| 2 | NASA says a moon base needs three things. Light. Water. And elevation. | A little rocket lands (the small dome ducks), and a checklist comes up. 1, 2, 3, then the three lines. |
| 3 | Light? This one comes with solar panels. | Into the first icon. The sun rises, the panels turn to it and put on sunglasses. |
| 4 | Water? It catches the rain. | Rain, a funnel, a tank filling up under the roof. |
| 5 | Elevation? 50 storeys. | Up the tower in a cradle, from the ground floor to the stars. The counter runs to 50. |
| 6 | Then it goes past the NASA list. 12 chargers, for the rover. | Two more lines on the list. Into the car park: twelve chargers light up one by one, the rover plugs in. |
| 7 | And yes. The dog can come too. | The dog, which was hidden in every scene so far, hops across the moon after a bone. |
| 8 | It's a condo called Lunar, from the developer behind KL Sentral. | The camera falls out of the moon: it was hanging over a condo in KL all along. A photo of KL Sentral. |
| 9 | Within 700 metres of Mid Valley City. | Mid Valley comes up on the right, 700 m measured between them. The mouse from the cheese drives the rover over. |
| 10 | So the moon base is real. It's just not on the moon. | The hornbill takes the helmet off. The moon is shocked. |
| 11 | Comment "LUNAR" for the details, and follow senanghomes. Because... | The ask, then back into the moon and the first frame. |

**The open question:** a moon base on Old Klang Road? Closed at 22.0 s, when the moon turns out to be the moon over a condo called Lunar.
**The hidden dog:** a tail in the cheese, asleep on the sofa, on a float in the tank, at a window near the top, in the rover. For a second watch.
**No prices** in the film or the TikTok caption.

## Rebuild
From this folder: `python3 tools/tts.py <kokoro.onnx> <voices.bin>` and `python3 tools/align.py` make the voice and its word timings; `python3 tools/build.py` writes the cues, captions, sounds and `index.html`; `python3 tools/sfx.py` makes the mallet, rain, drip, lift, plug, landing and rover sounds; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`; every movement hangs on a spoken word. Counts drawn to scale are constants there: 50 storeys, 12 chargers.

## Where each claim comes from
| Claim | Source |
|---|---|
| A moon base needs light, water and elevation | NASA Goddard, January 2021, "NASA's Artemis Base Camp on the Moon Will Need Light, Water, Elevation" ([nasa.gov](https://www.nasa.gov/feature/goddard/2021/nasa-s-artemis-base-camp-on-the-moon-will-need-light-water-elevation), [copy at phys.org](https://phys.org/news/2021-01-nasa-artemis-base-moon-elevation.pdf)). The site could not be opened from here, so this rests on the title and a search summary of the text |
| Solar panels, rainwater harvesting, 12 EV charging bays, pets allowed under DBKL's guideline | Our own page, [senanghomes.com/projects/lunar-residence](https://senanghomes.com/projects/lunar-residence/) |
| 50 storeys, 483 homes | [Sinar Harian](https://www.sinarharian.com.my/ampArticle/798586); 483 is also on our page |
| Within 700 m of Mid Valley City | The developer's e-brochure, given as a radius. The film says "within" and the small print says straight line |
| From the developer behind KL Sentral | MRCB is the master developer of KL Sentral and led the group that built it ([Wikipedia](https://en.wikipedia.org/wiki/MRCB)). Lunar is by MRCB Land |
| The name and the moon | The design draws on "tsuki", Japanese for moon ([KLSE Screener](https://www.klsescreener.com/v2/news/view/1802457/mrcb-land-unveils-lunar-seputeh)) |

**Not claimed:** that the panels power the homes or cut bills, how much rain is caught, a view, a yield, a rent, or a completion date.
**Only a joke:** the rover and its charger. NASA's article is not quoted for that.
**Not the real design:** the tower, the car park and the roof are cartoons, and the small print says so.
