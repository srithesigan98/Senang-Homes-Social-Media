# You can break up by text. Not with a condo

**Status: built 25 Dec 2026, not queued.** Suggested: Sunday 14 February 2027. The film never mentions Valentine's Day, so any day works.

**Style:** paper cut-outs in the Vox manner (owner: "paper cut vox style"): pinned paper puppets, torn sheets, halftone dots, brass pins, 12 poses a second. Textures and fonts from `cheras-trousers`; puppets, props and copy are our own. Logo top right for the whole video.

34.8 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You can break up by text. But not with a condo. | BREAK UP BY TEXT? SURE. then NOT WITH A CONDO | A phone says "It's over." The condo stretches its arms and holds on: "And me?!" |
| vo02 | Two people. One home. One loan. Both names on it. | 2 PEOPLE, 1 HOME, 1 LOAN, BOTH NAMES ON IT | Two puppets, a condo drops between them, the loan rolls out, both sign |
| vo03 | Then, it's over. One moves out. And stops paying. | IT'S OVER, ONE MOVES OUT, AND STOPS PAYING | Scissors cut the page in two. Jan paid, Feb paid, March empty |
| vo04 | So you only owe half, right? Wrong. | SO YOU OWE HALF, RIGHT? then WRONG | The loan is cut in half, then slammed back together |
| vo05 | By law, the bank can ask either one of you, for all of it. | BY LAW, THE BANK CAN ASK EITHER, FOR ALL OF IT | The section of the Act, highlighted. A paper hand points at one, then the other. 100% lands on you |
| vo06 | Pay it all, and you can chase your ex for half. Good luck. | PAY IT ALL, THEN CHASE YOUR EX | A chase over paper hills with "You owe me half" |
| vo07 | Want your name off the loan? The bank has to agree. | WANT YOUR NAME OFF? THE BANK MUST AGREE | An eraser rubs out the name, the bank puts it back with a padlock |
| vo08 | So before you sign, write down 3 things. Who pays what. Who can buy the other out. And when you sell. | WRITE DOWN 3 THINGS | A notebook, a pencil, three lines |
| vo09 | Love is a feeling. A home loan can be 35 years. | LOVE IS A FEELING, A HOME LOAN CAN BE 35 YEARS | A paper heart, then 35 paper years. The couple goes grey |
| vo10 | Follow senanghomes, for more info. | FOLLOW SENANGHOMES, FOR MORE INFO | The phone again: first frame |

Small print, as on screen: "Unless your loan agreement says otherwise. General info, not legal advice." "The longest housing loans run about 35 years." The quote is shortened with "..." where words are left out.

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

"Read" means the page itself was opened. "Search summary" means only the search result was read, because the site is closed to this machine.

| Claim | Source |
|---|---|
| Joint borrowers: the lender may compel any one or more of them to pay all of it, unless the agreement says otherwise | [Contracts Act 1950, section 44(1)](https://lom.agc.gov.my/ilims/upload/portal/akta/LOM/EN/Act%20136.pdf) (read) |
| Whoever pays can ask the other to contribute equally, unless agreed otherwise | Section 44(2) of the same Act (read) |
| Taking a name off a joint loan needs the bank | [Superhomes](https://www.superhomes.my/resources/housing-loan-joint-borrower-withdrawal-malaysia-2026), [StarProperty](https://www.starproperty.my/news/joint-loan-what-happens-when-your-partner-stops-paying/119354) (search summaries) |
| Housing loans run up to about 35 years | general market practice; "can be" in the line |
