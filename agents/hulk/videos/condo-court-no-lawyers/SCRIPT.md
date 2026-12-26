# Take your condo to court. No lawyers allowed.

**Status: built 26 Dec 2026, not queued. Waiting for the owner's date.**

**Style:** the flat, colourful science-cartoon look of `who-builds-best`. World and characters are our own; the walking condo, the court and the kingfisher lawyers behind the rope are new. Logo top right for the whole video.

34 s, loops into its first frame. CTA in the owner's words: "Follow senanghomes, for more info."

| id | spoken | on screen | picture |
|---|---|---|---|
| vo01 | You can take your condo to court. And lawyers aren't allowed in. | TAKE YOUR CONDO TO COURT, NO LAWYERS allowed in | A hornbill drags its condo to court by a rope. Kingfisher lawyers wait behind a rope |
| vo02 | It's called the Strata Management Tribunal. A tiny court, just for condo fights. | STRATA MANAGEMENT Tribunal, A TINY COURT just for condo fights | The big court shrinks to a tiny one, just for condos |
| vo03 | Broken lift? Leaking roof? Missing accounts? Bring it here. | BROKEN LIFT?, LEAKING ROOF?, MISSING ACCOUNTS?, BRING IT HERE | Each problem lands on the tiny court's counter |
| vo04 | No lawyers means, you just talk. You tell your side. They tell theirs. | YOU JUST TALK, YOUR SIDE, THEIR SIDE | Owner and condo take turns to talk. No lawyers |
| vo05 | Then comes the decision. It's final. And ignoring it, is a crime. | THE DECISION, IT'S FINAL, IGNORE IT? That's a crime | The hammer falls, FINAL is stamped, whoever ignores it goes to jail |
| vo06 | But careful. This door swings both ways. Stopped paying your fees? Your condo can take you there, too. | BUT CAREFUL, IT WORKS both ways, STOPPED PAYING your fees?, YOUR CONDO can take you there, too | A swinging door: now the condo drags the hornbill |
| vo07 | So stop fighting in the group chat. File a claim. | STOP FIGHTING in the group chat, FILE A CLAIM | A shouting group chat becomes one claim form |
| vo08 | Follow Senang Homes, for more info. | Follow senanghomes, for more info | The drag to court again: first frame |

Small print, as on screen: "A tribunal, not a normal court. Act 757, Section 102." "Lawyers are allowed only if the case is complex and one side would suffer. Section 110." "The High Court can step in only for a serious irregularity. Sections 120, 121." "A fine, up to 3 years in jail, or both. Section 123." "For claims up to RM250,000. Peninsular Malaysia. Not legal advice."

Voice: local Kokoro, see `tools/tts.py`. `tools/lines.tsv` is what it reads.

## Rebuild

From this folder: `python3 tools/build.py` writes the word timings, captions, sounds and `index.html`; `python3 tools/music.py bed.wav` then `ffmpeg -i bed.wav -b:a 192k assets/bgm/track.mp3` makes the music; `npm run check`; `npm run render`. The picture is one file, `assets/lib/world.js`: every movement hangs on a spoken word.

## Where each claim comes from

All from the Strata Management Act 2013, Act 757, read on 26 Dec 2026: [official text](https://lom.agc.gov.my/ilims/upload/portal/akta/outputaktap/20130208_757_BI_AKTA%20757-BI.pdf).

| Claim | Section |
|---|---|
| There is a Strata Management Tribunal | 102 |
| It hears claims up to RM250,000, but not fights about who owns the title | 105, Fourth Schedule Part 1 |
| Owners, the developer, the joint management body, the management corporation and others can file | 107 |
| Management must keep the building in good repair, and must have the accounts audited and show them to members | 21(1)(a), (g) and 59(1)(a), (g) |
| Each side speaks for itself. No advocate and solicitor, unless the case is complex and a side would suffer severe hardship | 110(1), (2) |
| The decision is final and binding. The High Court only for a serious irregularity | 120, 121 |
| Ignoring it is an offence: a fine up to RM250,000, up to three years in jail, or both | 123 |
| Management can claim there too, for example for unpaid charges | 107, Fourth Schedule Part 1 |

Left out of the film: the tribunal should decide within 60 days of the first hearing where practicable (117). Sabah and Sarawak have their own laws.
