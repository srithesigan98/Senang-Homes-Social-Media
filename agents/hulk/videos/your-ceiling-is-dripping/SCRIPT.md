# Your ceiling is dripping. The law already has a suspect.

32.75 s · 9:16 · 30 fps · paper collage, Vox style (owner's rule) · loops: the last frame is the hook again ·
logo top right throughout · voice: Kokoro bm_george (local, free) · English voice and captions

**For:** anyone who owns or rents a condo, upstairs or downstairs.
**Hook (0:00):** a detective with a bucket for a head catches the drops under his hat. "Your ceiling is dripping. And the law already has a suspect."
**Open loop:** who is it? Closes at 0:04 (the floor above). "And sometimes, it didn't" at 0:10 opens the second: then who pays?
**Close:** "Follow Senang Homes for more info." (owner's rule for educational videos)

| Time | Voice | Picture |
|---|---|---|
| 0:00 | Your ceiling is dripping. And the law already has a suspect. | The detective lifts his hat for each drop, then his magnifying glass |
| 0:03 | It's the floor above. | One floor up: a sweating front door, and a finger pointing at it |
| 0:05 | By law, the leak is presumed to start up there. Unless somebody proves it didn't. | A police line-up. PRESUMED is stamped on the door, then falls off. A pipe peeks in |
| 0:10 | And sometimes, it didn't. It can be a shared pipe. Then the building has to fix it. | Eyes in the wallpaper. It peels off: a shared pipe. A hand tapes it up |
| 0:15 | So don't fight your neighbour. Write to your management. | The broom on the ceiling is crossed out. A letter: "My ceiling is leaking. Please inspect it." |
| 0:18 | They have seven days to come and look. | A calendar flips to day 7, and the detective turns up |
| 0:20 | Then they must put it on paper. What caused the leak, and who has to fix it. | INSPECTION CERTIFICATE, two ticks, IN WRITING |
| 0:24 | Until then, take photos. And find a bucket. | A phone photographs the leak. The bucket looks up |
| 0:27 | Follow Senang Homes for more info. | FOLLOW turns into FOLLOWING |
| 0:30 | Because one day, you might look up. | The ceiling drips again |

## Where each claim comes from (web search, 2026-12-24; read in search summaries, the pages themselves are blocked from this environment)

| Claim | Source |
|---|---|
| A leak on your ceiling is presumed to come from above, unless proven otherwise | Strata Management Act 2013 (Act 757), section 142: [EdgeProp](https://www.edgeprop.my/content/1605075/inter-floor-leakage-provisions-matter), [HHQ](https://hhq.com.my/posts/dealing-with-issue-on-inter-floor-leakage-within-a-strata-scheme/). The section covers the parcel above, and shared property above. It says where the leak starts, not who pays |
| It can be a shared pipe, and then the building fixes it | Strata Management (Maintenance and Management) Regulations 2015, regulation 62: [Mondaq](https://www.mondaq.com/real-estate/991050/faq-on-inter-floor-leakage-party-wall-damage-in-strata-schemes) |
| The management has seven days to inspect after a written notice | Regulation 57: Mondaq, [DNH](https://dnh.com.my/dealing-with-inter-floor-leakage/) |
| They must give a certificate that says the cause and who must fix it | Regulation 59, Form 28, within five days of the inspection: EdgeProp, [the form itself](https://mppd.gov.my/sites/default/files/mppd/sumber/muat_turun_borang/unit_pesuruhjaya_bangunan_cob/borang_28_-_certificate_of_inspection_of_inter-floor_leakage.pdf) |
| If you disagree, you can go to the Commissioner of Buildings (Instagram caption only) | Regulation 66: HHQ |

**Not checked:** the exact words of the Act and the Regulations. The official site (lom.agc.gov.my) did not return them, so the wording here follows law firms and EdgeProp. The Act covers strata homes in Peninsular Malaysia; the small print says so.

"The management" is the developer, the JMB or the MC, depending on the building's age. The certificate in the film is an example, not a copy of Form 28.

## Rebuild
```bash
python tools/tts.py kokoro-v1.0.onnx voices-v1.0.bin bm_george 1.18 && python tools/align.py   # voice, word timings
python3 tools/build.py        # film.html, captions.html, index.html
npx --yes hyperframes@0.10.64 check
npx --yes hyperframes@0.10.64 render --quality high
```
