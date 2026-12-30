# This bird paid for a condo. Nobody built it.

**Status: built 30 Dec 2026.** Posts on 4 January 2027. The owner approved the script on the adminaccess page on 30 Dec 2026, so it is `ready` on the calendar.

**Type:** property fact, buying a new home. **Style:** the flat, colourful science-cartoon look, hornbill in the lead, goose as the auditor and the clerk, kingfisher as the developer. World, characters and music are our own. Logo top right for the whole video.

42 s, 21 bars of music at 120 beats a minute, loops into its first frame.

- **Hook (0-3.2 s):** a hornbill in a deckchair on an empty plot, very pleased. "This bird put money on a condo. Nobody built it." The sign behind him gives way.
- **Open loop:** why is he smiling? **Close (21.8-25.4 s):** his money comes back, all of it, plus four percent a year.
- **Second turn (25.9-32.3 s):** what if he is the one who changes his mind? The last page of the rule book is empty, and a cricket plays.
- **Clue for a second look:** the paper under his wing in the first frame is the stamped paper from the end.
- **Loop:** the tower folds down like a pop-up card, the old sign comes up again. First frame.
- **CTA (owner's words):** "Follow senanghomes for more information like this."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | This bird put money on a condo. Nobody built it. | PAID. NEVER BUILT. | The deckchair, the empty plot, a faded sign with a tower on it, one lonely brick. A coin flies off, tumbleweed rolls by, the sign tips over |
| vo02 | So why is he smiling? | WHY IS HE SMILING? | The brick turns to look at him. A goose in a hard hat scratches its head |
| vo03 | Rewind. From January, a developer with a special permit can offer you an option, before the big contract. | NEW: AN OPTION | Everything runs backwards, the sign turns fresh, calendar leaves fly back: JAN 2027. A kingfisher holds up a permit. A small ticket slides in front of a huge contract |
| vo04 | You pay up to five percent. The price freezes. | UP TO 5%. PRICE FROZEN. | Twenty coins with faces, one jumps out. A price tag shivers and turns into an ice block, no number on it |
| vo05 | And the money? It goes into the project's own audited account. | INTO AN AUDITED ACCOUNT | The coin walks past three open pockets into a glass safe. A goose with glasses checks it twice |
| vo06 | Then the crane goes home. Project cancelled. | PROJECT CANCELLED | The crane folds itself up, takes a small suitcase and leaves. The tower on the sign fades. The worms wave |
| vo07 | So his money comes back too. All of it, plus four percent a year. | ALL OF IT + 4% A YEAR | The safe opens, the coin runs out, then holds hands with a tiny new coin |
| vo08 | But what if the condo is fine, and he changes his mind? | WHAT IF HE CHANGES HIS MIND? | The tower pops up, perfect. The thought in his cloud flips from the tower to a palm tree. The coin looks at him from inside the closed safe |
| vo09 | Nobody has announced that part yet. | NOT ANNOUNCED YET | On a stage, the goose turns the rule book page by page. The last page is empty. A cricket plays |
| vo10 | Before you pay, ask. Where is your permit? And what do I get back if I walk away? | 1. YOUR PERMIT? 2. IF I WALK AWAY? | The hornbill puts on small glasses. Two cards. The goose writes the answers down and stamps the paper |
| vo11 | Follow Senang Homes, for more information like this. | Follow senanghomes for more information like this | The deckchair again. The tower folds down behind him, back to the empty plot |

Small print, as on screen:

- vo01, vo02: "The bird is made up. The rule was announced by the housing ministry on 2 December 2026."
- vo03: "From 1 January 2027. Only a developer with the option permit (AP OTP) can offer it."
- vo04: "The price stays fixed during the option. How long that is, is not announced yet."
- vo05: "HDA: the project's own Housing Development Account."
- vo06: "An example, not a real project."
- vo07: "Only if the project is cancelled."
- vo08, vo09: "As at 30 December 2026. Details may change. General info, not legal advice."
- vo10: "Ask for both answers in writing."

Voice: local Kokoro `bm_george`, 1.2x. `tools/say.tsv` sets how Senang is said.

## Rebuild

From this folder: `python3 tools/tts.py <kokoro-v1.0.onnx> <voices-v1.0.bin> bm_george 1.2` and `python3 tools/align.py` make the voice; `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render -- -q looks`. The picture is one file, `assets/lib/world.js`.

## Where each claim comes from

The news sites do not open from our machine, so all of these were read **through search results only**. Last read on 30 December 2026.

| claim | source |
|---|---|
| From 1 January 2027; up to 5%, into an audited Housing Development Account | [Bernama, 2 December 2026](https://www.bernama.com/en/general/news.php?id=2642836), the housing minister's announcement |
| Project cancelled: a full refund plus 4% a year | Bernama, and [The Edge, 2 December 2026](https://theedgemalaysia.com/node/828278) |
| The price stays fixed during the option; how long, and whether the 5% counts towards the deposit, is not announced | [EdgeProp, 2 December 2026](https://www.edgeprop.my/content/1918606/kpkt-mandates-digital-spas-caps-home-option-deposits-5-jan-1) |
| Only a developer with the special permit (AP OTP) | [UtusanMelayuPlus](https://utusanmelayuplus.com/kpkt-laksana-esp-mulai-januari-2027-perkenal-skim-otp-lindungi-pengguna-sifar-projek-terbengkalai-menjelang-2030/) and Jieling Realty |
| What a buyer gets back after changing their mind is not announced | [Christina Quek's guide](https://christinaquek.my/option-to-purchase-5-percent-deposit-espa-2027), and our own searches on 30 December 2026, which found no refund terms and no gazette text. An earlier proposal spoke of certain charges |
| 1 coin in 20 | 5% of the whole price |

**Check again before it posts on 4 January 2027:** has the ministry published the rule, the length of the option, or what a buyer gets back? If that part is announced, scenes 8 and 9 and all four captions are wrong and the film must not go out as it is.

**Left out on purpose, as the owner was told in the draft:** how long the option lasts, and whether the 5% counts towards the normal 10% deposit.

**Drawn, not known:** the pockets, the glass safe and the twice-checked coin stand for the audited account. The stamped paper stands for an answer in writing; no official form like that is known to us.
