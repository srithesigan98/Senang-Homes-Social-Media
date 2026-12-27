# Senang Homes video rules

How the four video sessions make their films, written down on 27 December 2026 so any new session can work the same way.

**Two kinds of rule.** **[Owner]** means the owner asked for it or approved it. **[Habit]** means the sessions settled on it themselves, and the owner can change it at any time.

**Based on:** the scripts, specs, reviews, captions and build tools of the 110 films these sessions put on the calendar, plus the shared calendar and the owner's saved rules. The full chats were too long to read, so a wish the owner only said in chat may be missing.

| Session | What it makes | Films | Looks used |
|---|---|---|---|
| A. Educational video suggestions | KL place names, how buildings work, what to check before buying | 38 | flat cartoon 15, paper collage 13, hand-painted 10 |
| B. Merdeka Tower 118 | Condo by-laws, fees and scores | 21 | flat cartoon 18, paper collage 2, toy doll's house 1 |
| C. Kurzgesagt-style property tax | Land law, tax, loans, landlord and tenant | 36 | flat cartoon 29, paper collage 5, pop-up book 1, infographics 1 |
| D. Kaya Residence | One film per project we list | 15 | paper collage 11, architect's model 3, flat cartoon 1 |

## 1. Topic

- **[Owner]** Malaysian real estate only (25 Dec 2026). Two finished films about air-con and lifts were dropped for this.
- **[Owner]** Project films only for homes listed on senanghomes.com.
- **[Owner]** Education and property films take turns (21 Dec 2026). See section 11: this is no longer happening.
- **[Habit]** One film, one idea. Start from something strange but true, not from a lesson: "Termites ate your land title", not "How to replace a land title".
- **[Habit]** Check the calendar, `SERIES.md` and every branch for the same topic or the same law first. Two sessions have already made a film about the sea taking land.
- **[Habit]** The film leaves the viewer with one thing to do: a question to ask, a paper to check, a time to visit.
- **[Habit]** For a project film, pick a project with no film yet and one fact that is easy to picture. Example: a pool 76 metres long, on level 76.

## 2. Research

- **[Habit]** Every claim goes in a table in `SCRIPT.md`: the claim, its source, and the date it was read.
- **[Habit]** Where the facts come from:
  - Law: the Act or by-law itself on lom.agc.gov.my, with the section number.
  - Project facts: the project's page on senanghomes.com, with the price list date.
  - Everything else: official bodies, news and Wikipedia.
- **[Habit]** If a page was only seen in search results, write "read through search only" next to it. More than half of the scripts have at least one.
- **[Habit]** Where sources disagree, soften the line, say so on screen, or leave it out.
- **[Habit]** Keep the careful words: "usually", "may", "can". Never make a line stronger than its source.
- **[Habit]** List what the film does not claim, and name its weakest fact.
- **[Habit]** Say who should check it before it posts: a lawyer, an engineer or the developer.
- **Never:** promised returns, rental income, loan approval, a view or a completion date. No short stays unless the project allows them. No fake "last unit".

## 3. Script

- **[Habit]** Most films run 28 to 45 seconds, with about 95 to 120 spoken words in 8 to 12 short lines.
- **[Habit]** The first line is the surprise, spoken at once. Aim for 10 words or fewer. The four patterns that repeat:
  - Something impossible: "You can walk to Tokyo from this condo. In slippers."
  - It is about you: "Your towel is not allowed out."
  - A question: "This house has a ghost. Does the seller have to tell you?"
  - A character: "This capybara just quit Japan."
- **[Habit]** Frame 0 already shows the character and 2 to 8 words. Never open on a logo or a title card.
- **[Habit]** Open a question at the start, answer it in the middle, then open a second one.
- **[Habit]** The last frame runs into the first, so the film loops.
- **[Habit]** Short, plain, spoken English with a dry joke. Commas and full stops are there to pace the voice.
- **[Habit]** One character or object carries the whole film, and it has a problem.

**Closing line**

| Film | Line |
|---|---|
| Education **[Owner]** | "Follow senanghomes for more information like this." (sessions A and B) or "Follow senanghomes, for more info." (session C) |
| Project **[Habit]** | "Comment BEVERLY for the floor plans, and follow Senang Homes." One keyword per project |

A new keyword only works once its reply exists in Zernio. **[Owner]** That reply uses buttons, with "Chat with us" first and then "See price".

## 4. Voice

- **[Habit]** English narration by Kokoro, run on our own machine, free. The house voice is `bm_george`, a British man.

| Look | Voice and speed |
|---|---|
| Flat cartoon | `bm_george` 1.2 |
| Paper collage | `bm_george` 1.14 to 1.2 |
| Hand-painted | `bm_george` 1.05 to 1.1, with room for the pictures |
| Architect's model, toy doll's house | `af_heart` 1.08 to 1.1, an American woman |

- Session D's project films used `af_heart` for most of the week. Its three newest use `bm_george`.
- Session D's `tools/tts.py` still starts with `af_heart`, so type the voice and speed every time.
- Teach it Malay names in `tools/say.tsv`. "Senang" is `sənˈɑːŋ`. Also check Kuala Lumpur, Selangor, Cheras, Airbnb and QLASSIC.
- Write numbers as words in `tools/lines.tsv`: "thirty eight degrees".
- The voice sets the timing. Make it first, then time every movement to the word that names it.

## 5. Animation styles

**[Owner]** Never the Infographics Show look again (26 Dec 2026). The old "In this town" stories are paused.

**[Habit]** For every look: our own characters, worlds and words. Borrow the feeling only. Never name the studio, channel or brand in a post.

### Flat cartoon (the owner's "kurzgesagt style"): 63 films
- **Best for:** law, by-laws, fees, how things work.
- **Look:** flat shapes, saturated colours, objects with faces, and our bird cast: goose, hornbill, kingfisher.
- **Colours:** ink `#1B1147`, violet `#24135A`, cream `#FFF6E3`, yellow `#FFC93C`, coral `#FF5E5B`, mint `#4CE0B3`.
- **Letters:** Outfit ExtraBold, yellow and cream, in capitals.
- **Made with:** one drawing file, `assets/lib/world.js`. Copy the newest film in this look.

### Paper collage (the owner's "paper cut vox style"): 31 films
- **Best for:** project films, history, place names.
- **Look:** cut-outs with a scissor edge and newsprint dots, torn paper, brass pins. Scenes change with a torn sheet.
- **Movement:** cut-outs hold 12 poses a second, like stop-motion. The camera stays smooth at 30.
- **Colours:** red `#E4512B`, blue `#3B6FB5`, mustard `#EFB136`, teal `#5FA8A0`, cream `#FBF6EA`, ink `#1D2023`.
- **Letters:** Anton for headlines, Caveat Brush for handwriting, Libre Franklin Bold for captions.
- **Made with:** a flat canvas (sessions A, B, C) or a Three.js paper stage (session D).

### Hand-painted cinema (the owner's "ghibli style"): 10 films
- **Best for:** feelings: a family home, sun, wind, rain, waiting.
- **Look:** big skies, a gentle giant, quiet moments, soft film grain. A slower voice and soft dissolves.
- **Letters:** Kiwi Maru, cream with a thin dark edge.
- **Made with:** pictures from FLUX.2 [klein] 4B on our own machine, then moved with a depth map. Check every painting for wrong hands, faces and stray letters.

### Architect's model (the owner's "architect 3d clean model"): 3 films
- **Best for:** one tower, its height, pool or address.
- **Look:** a clean white city and one building, one long camera move, few words. Three.js.
- Always show "Indicative model" and, if it applies, "Not built yet".

### Made once, only on request
Toy doll's house (Valentine's Day), pop-up book (tin mine lake), comic book (tax film, on hold).

## 6. Screen

- 1080 x 1920, 30 frames a second.
- **[Owner]** The Senang Homes logo is top right on every video, from the first frame to the last, and touches no text. In most films it is 305 to 368 px wide, starting 150 to 196 px from the top.
- **[Habit]** Captions word for word, 46 to 62 px, starting about 1,090 to 1,160 px from the top. Ten films put them lower, at 1,430.
- **[Habit]** Nothing important in the right 100 px or below 1,550 px, where the apps put their buttons.
- **[Habit]** Small print at about 28 px for the law section, "Peninsular Malaysia. Not legal advice.", or "Artist's impression". Leave it up long enough to read.
- **[Habit]** Something new to look at every two seconds. No fast flashing.
- **[Habit]** Every film has its own cover picture. The film itself starts on the hook, not on the cover, so it can loop.
- **[Owner]** No home prices on screen. Example sums are fine if they are not a real listing.

## 7. Music and sound

- **[Habit]** A new tune for every film, made by `tools/music.py`. Most flat cartoons use 2-second bars, 120 beats a minute. It fills whole bars, so it loops.
- **[Habit]** Hits land on the picture. No effect sits on a word that matters.
- **[Habit]** Voice clearly on top: about 15 dB over the music and 9 dB over the effects.
- **[Habit]** Final loudness -16 to -14 LUFS, peak at or below -1 dB.
- **[Habit]** Only sounds, fonts and pictures we made or may use. List them in `assets/CREDITS.md`.

## 8. Post captions (`post.yaml`)

| Place | Rule |
|---|---|
| Instagram | First line in capitals. Short lines, one question, at most 5 hashtags. The place for project prices, and for fines or costs |
| Threads | Aim for 500 characters. Longer posts are split into replies |
| TikTok | **[Owner]** No money amounts at all. A check runs before every post and can hold it back |
| Facebook, YouTube | Facebook takes the Threads text, YouTube too, unless they have their own |
| Instagram trial reel | Its own caption, `captions.trial` |

- Education films set `append_whatsapp_cta: false`. Project films keep the WhatsApp line.
- Law films end with the section numbers and "General info, not legal advice."
- Project films say what is planned, what is an artist's impression, and that prices can change.

## 9. Check before saying it is done

1. `npm run check` shows 0 errors.
2. Look at two frames a second of the finished file, plus a large still of every scene.
3. No headline, logo, face or caption covers another.
4. The last frame and the first frame join.
5. No black or frozen parts. Loudness is in range.
6. A speech-to-text pass reads every line back.
7. `REVIEW.md` says what was fixed, what is weak and what nobody checked.
8. The owner plays it once with sound. No session can hear, and 97 of the 109 reviews say nobody had listened yet.

## 10. Calendar

- **[Owner]** One film a day at 8:30 pm Malaysia time, on Threads, Facebook, YouTube, Instagram and TikTok.
- **[Owner]** Build first, then ask for a date. Nothing goes on the calendar until the owner approves the day.
- The calendar is `profiles/senang-homes/video_plan.yaml` on `main`, and all sessions share it. Take the newest copy just before saving, and stop if the change would remove another session's line.
- Two films about the same law need at least two weeks between them.
- Films on law, prices or completion dates are checked again shortly before they post.
- Free days in April 2027 on 27 December: 17, 18, 20, 21, 22, 23, 25, and 27 to 30.

## 11. Where the sessions do not agree

| Point | Now | Suggestion |
|---|---|---|
| Which look comes next | Paper collage (23 Dec), then flat cartoon (24 Dec), then a hand-painted batch (26 Dec) | Choose by topic, as in section 5 |
| Closing line | Two versions | "Follow senanghomes for more information like this." Most education films use it |
| Voice for project films | `af_heart`, then `bm_george` | `bm_george` everywhere |
| Education and property in turn | April 2027 has 18 education films and 1 property film | Give the free April days to project films |
| Trial reel captions | Session B writes one for every new film, the newest films of A, C and D have none | Write one every time, or stop |
| `formats/animated-explainer.yaml` | Still says 55 to 65 seconds, `af_heart`, another look and no approval step | Follow this file where the two differ |

## 12. Brief for a new video

Copy this into a new session and fill in the first three lines.

```text
Make one Senang Homes video. Follow agents/hulk/videos/VIDEO_RULES.md.
Topic:
Look: flat cartoon / paper collage / hand-painted / architect's model
Type: education (follow line) / project (comment keyword)

1. Check the calendar, SERIES.md and all branches for the same topic.
2. Research it and put every claim with its source in SCRIPT.md.
3. Build it: voice, word timings, picture, music, captions.
4. Do every check in section 9 and write REVIEW.md.
5. Send me the video and suggest a free date. Do not schedule it until I say yes.
```
