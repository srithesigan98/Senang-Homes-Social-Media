# This city lost its own tree

**Status: built 24 Dec 2026, on the calendar for 2 February 2027** (owner approved the date on 25 Dec 2026).

**Style:** the flat, colourful science-cartoon look the owner asked for on 24 Dec 2026, same voice and birds as `ss2-secret-code`. World, characters and copy are our own. Logo top right for the whole video.

36 s (18 bars of music), loops into its first frame.

**One object: the petaling tree.** In frame 0 it is only a face on a MISSING poster. The hornbill is the detective.

- **Hook (0-2 s):** "This city is named after a tree." On screen from frame 0: THIS CITY LOST ITS OWN TREE
- **Open loop:** which city, and where is the tree?
- **Second loop:** two clues, the wood and the name
- **Close:** it is still in the forest, just not in the city
- **What the buyer takes away:** the tree your condo garden is missing, and a story about the city's name
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This city is named after a tree. And the tree is missing. | THIS CITY LOST ITS OWN TREE | A MISSING poster, two worried blocks of flats, a dotted root under an empty spot |
| vo02 | The city is Petaling Jaya. The tree is the petaling. | THE CITY, then THE TREE | The city's sign above, the tree below. The tree's name flies up onto the sign |
| vo03 | It once grew all over this area. Now the land office says it's hard to find. | IT GREW ALL OVER HERE, then NOW IT'S HARD TO FIND | A forest. The trees pop out one by one and flats pop up. Binoculars see only flats |
| vo04 | Clue one. The wood. Hard, heavy, and people built houses with it. | CLUE 1, THE WOOD IS HARD + HEAVY, then PEOPLE BUILT HOUSES WITH IT | A hammer bounces off, the log throws the goose off a seesaw, a house on posts drops into place. Tree rings like a fingerprint below |
| vo05 | Clue two. The name. Jaya means success. So the city won. The tree didn't. | CLUE 2, JAYA MEANS SUCCESS, then THE CITY WON, THE TREE DIDN'T | JAYA flips to SUCCESS. The city takes first place, second place is a dotted outline |
| vo06 | Even Petaling Street, in KL, goes back to the same tree. | EVEN THIS STREET GOES BACK TO THE SAME TREE | The street gate. A root runs down: village, river, tree |
| vo07 | So where is it now? Still in the forest. Still growing fruit. | SO WHERE IS IT?, then STILL IN THE FOREST | Night, a torch. The trees part, there it is, and fruit pops out |
| vo08 | And if your condo has a garden, now you know what's missing. | YOUR CONDO GARDEN, then NOW YOU KNOW WHAT'S MISSING | A garden with a tree-shaped gap. The kingfisher brings a seedling |
| vo09 | Follow Senang Homes, for more information like this. | Follow senanghomes, for more information like this | Back to the poster: first frame |

Voice: local Kokoro `bm_george`, 1.2x.

## Rebuild

Same as `ss2-secret-code`: `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js` and writes everything else. `python3 tools/music.py bed.wav`, then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3`.

## Where each claim comes from

Read through search results, **not opened** (most of these sites are blocked from the machine that built this).

| Claim | Source |
|---|---|
| Petaling Jaya is named after the petaling tree | [Museum of Petaling Jaya](http://muziumpj.mbpj.gov.my/component/content/?task=view&id=20&Itemid=37) |
| It once grew all over the area; now it has died out there and is hard to find | [Petaling District and Land Office](https://petaling.selangor.gov.my/index.php/pages/view/7?mid=35). It says the name "is said to" come from the many trees there |
| Hard, heavy wood | [Malaysian Timber Council](https://mtc.com.my/resources-TechnicalInfo): a medium hardwood, strength group B. A supplier's sheet calls it hard to very hard, heavy to very heavy |
| People built houses with it | [Globinmed](https://www.globinmed.com/index.php?option=com_content&view=article&id=105773%3Aochanostachys-amentacea-mast&catid=286&Itemid=357): used for house construction |
| Jaya means success | common Malay |
| Petaling Street goes back to the tree, through a village and a river | Mariana Isa and Maganjeet Kaur, *Kuala Lumpur Street Names* (2015), as told by [Penang Traveltips](https://www.penang-traveltips.com/malaysia/kuala-lumpur/jalan-petaling.htm) |
| Still in the forest | [FRIM, TTB 125](https://info.frim.gov.my/infocenter_applications/web/pdf/ttb/TTB125-1.pdf) lists it among timbers common in logged-over forest, 7 to 21 trees a hectare; [NParks](https://www.nparks.gov.sg/FloraFaunaWeb/Flora/3/0/3044): lowland forest |

**Changed on the way:** the first script called the wood "hard and tough". The timber sources disagree on how long it lasts outdoors, so the line now says only hard, heavy and used for houses.
**Not claimed:** that the tree was cut for its wood, that it is extinct (one book says so, the forest institute's list says otherwise), or that no single petaling tree stands in PJ. One writer saw one at Taman Tasik Kelana Jaya.
**Weakest fact:** the Petaling Street story comes from one book, read through a travel site. The book is named on screen.
