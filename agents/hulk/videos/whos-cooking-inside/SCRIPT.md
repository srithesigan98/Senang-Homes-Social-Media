# Who's cooking in your house?

**Status: built 26 Dec 2026, not scheduled.** Suggested date: 31 March 2027, the owner has not approved one.

**Style:** hand-painted Japanese animated film, as the owner asked on 26 Dec 2026 ("next content batch in ghibli style"). Only the feeling is borrowed: characters, places and copy are our own, and posts do not name any studio. **Topic:** Malaysian real estate only, as the owner asked on 25 Dec 2026. Logo top right for the whole video.

41.5 s, loops into its first frame.

**The cast:** a young bidder with the papers in his hand, an auctioneer, a mother and son who still live there, and a bag of oranges.

- **Hook (0-2 s):** "You just bought this house. So who's cooking dinner inside?" On screen from frame 0: Who's cooking in your house?
- **Open loop:** who is in there?
- **Second loop:** can you just tell them to go?
- **Close:** an auction house can still be somebody's home, and the bank does not promise it is empty
- **What the buyer takes away:** before you bid, visit at seven in the evening and read the conditions of sale
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You just bought this house. So who's cooking dinner inside? | Who's cooking in your house? | He stands at the gate at night with the papers in his hand, a figure stirs a wok in the lit window |
| vo02 | You won it at an auction. In Malaysia, we call it a lelong. | Lelong | The hammer falls |
| vo03 | The old owner couldn't pay the bank. So the bank sold the house. | The bank sold it | A letterbox stuffed with letters |
| vo04 | But it's sold as it is. The cracks. The old bills. Sometimes, even the people. | Sold as it is. Even the people? | A cracked house with children's washing on the line; he looks up from the gate |
| vo05 | And the bank doesn't promise you an empty house. | Empty? Not promised | Mother and son look up from their dinner |
| vo06 | You can't break the door. You knock. You talk. | Knock. Talk. | He holds out a bag of oranges |
| vo07 | And if talking fails, you ask a court. That can take months. | Then a court. Months. | He walks up the courthouse steps and the tower clock starts to race |
| vo08 | So before you bid, go there at seven in the evening. Look for lights. Listen for a wok. | 7 pm. Look. Listen. | He stops his bicycle and listens |
| vo09 | Because a cheap house, can still be somebody's home. | Somebody's home | He kneels in the empty room: height marks climb the door, a toy car was left behind |
| vo10 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | Back to the first picture |

Small print, as on screen:

- "As is, where is". Read the proclamation of sale.
- Usually the buyer pays for this. Ask a lawyer.

Voice: local Kokoro, the house voice, a little slower than usual.

## Rebuild

`python3 tools/tts.py <model> <voices> bm_george 1.1` and `python3 tools/align.py` make the voice and the word timings. `python3 tools/build.py` joins `tools/kit.js`, `tools/scenes.js` and `tools/kit-end.js` into `assets/lib/world.js`, reads `tools/film.py` (gaps, small print, sounds) and writes everything else. `python3 tools/music.py out.wav` plays the score. Pictures: see `assets/CREDITS.md`.

## Where each claim comes from

| Claim | Source |
|---|---|
| Auction houses are sold "as is, where is", and the bank does not promise vacant possession; the buyer takes possession at their own cost | [a CIMB proclamation of sale](https://www.eszamauctioneer.com/Upload/POS93211_LOT%206-POS-COS-CIMB.pdf), [BidNest on occupied auction homes](https://bidnest.my/en/blog/rumah-lelong-ada-penghuni-vacant-possession), search results, **not opened** |
| Old bills and repairs can be the buyer's | [iProperty on hidden auction costs](https://www.iproperty.com.my/guides/buying-an-auction-property-in-malaysia-what-are-the-hidden-costs-81753), [Superhomes](https://www.superhomes.my/resources/buying-auction-property-malaysia-2026), search results, **not opened**. Who pays which bill depends on the conditions of sale |
| You cannot force people out yourself, you need a court, and it can take months | same search results |

**Close to another video:** `won-now-run` (queued for 12 March 2027) is about the 120 days and the deposit. This one is about who may still live there.

**Simplified:** depending on the title, the sale goes through the High Court, the land office or straight from the bank. "The bank sold the house" covers all three.

**Not claimed:** how many auction homes are occupied, or a number of months.

The family in the film is shown kindly on purpose. Losing a home is not the joke.
