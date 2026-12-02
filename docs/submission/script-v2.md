# JanusLabs film 01 · script v2

Status: script for approval. No video, animatic or final audio has been rendered.

The first draft was too polite. It described a problem instead of making you feel it. This version names the protocols, the dates and the losses, explains the mechanism in the first 20 seconds, and then lets the film breathe.

Format: 1920×1080, 30 fps, 2:45. Twelve beats. Text-led with a restrained voiceover. Real site recordings, real Diana data, real sound.

## The opening, 0:00 to 0:46

The first 20 seconds do four jobs: name the incident, name the amount, show that the signatures were valid, and show the gap between what the signer saw and what the transaction did. Radiant repeats the pattern with a smaller number so it reads as a class of failure, not a one-off. The thesis lands at 0:25. The turn starts at 0:35.

| Time | Voiceover | On screen | Caption rail | Sound |
|---|---|---|---|---|
| 0:00-0:05 | "February 21st, 2025. Bybit." | `21 FEB 2025 · 14:13 UTC` / `BYBIT` / `$1.5B` / `~400,000 ETH` / `leaves a Safe multisig.` | "February 21st, 2025. Bybit. One point five billion dollars leaves a Safe multisig in one transaction." | Room tone. Dry typewriter strike on the date. One sub hit on `$1.5B`. |
| 0:05-0:15 | "The signatures were valid. The signers saw a routine transfer. They approved a malicious implementation." | `THE SCREEN` / `A routine transfer.` / `Green checks.` / `THE TRANSACTION` / `Replace the implementation.` / `Same signature.` | "The signatures were valid. The signers saw a routine transfer. They approved a malicious implementation." | A rubber stamp on `valid`. A relay clack on `replace`. No whoosh. |
| 0:15-0:22 | "Four months earlier, Radiant Capital. Fifty-three million. Same trick." | `16 OCT 2024` / `RADIANT CAPITAL` / `$53M` / `Same trick. Malware on a signer's device. A benign transaction on screen. Malicious calldata underneath.` | "Four months earlier, Radiant Capital. Fifty-three million. Same trick." | The same sub hit, detuned down a minor third and quieter. A second relay clack, lower. |
| 0:22-0:35 | "No private key was broken. No signature was forged. The cryptography worked. The approval didn't." | `THE CRYPTOGRAPHY WORKED.` / `THE APPROVAL DIDN'T.` / `A signature proves who approved. It does not prove what they saw.` | "No private key was broken. No signature was forged. The cryptography worked. The approval didn't." | Music drops out. 400 ms of room tone. Then one low pulse under `cryptography`. |
| 0:35-0:46 | "Janus adds one more signature. From a guardian that never sees the proposer's screen." | `ONE MORE SIGNATURE.` / `From a guardian that never sees the proposer's screen.` / the four condition cards | "Janus adds one more signature. From a guardian that never sees the proposer's screen." | One struck brass chime, tuned to the track. The cards settle on the chime. |

The full opening text, without the table:

> February 21st, 2025. Bybit.
>
> One point five billion dollars leaves a Safe multisig in one transaction.
>
> The signatures were valid. The signers saw a routine transfer. They approved a malicious implementation.
>
> Four months earlier, Radiant Capital. Fifty-three million. Same trick.
>
> No private key was broken. No signature was forged. The cryptography worked. The approval didn't.
>
> Janus adds one more signature. From a guardian that never sees the proposer's screen.

That is 69 words, about 30 seconds in the exact Daniel opening test. The first 20 seconds cover Bybit, the mechanism and Radiant. The thesis lands at 0:25.

## The mechanism to the close, 0:46 to 2:45

| Time | Voiceover | On screen | Caption rail | Sound |
|---|---|---|---|---|
| 0:46-1:04 | "It doesn't sign the transaction. It signs the bytecode. Both implementations. Both code hashes. The calldata. The nonce. The chain. The gate. Change one byte, and the approval dies." | `THE GUARDIAN SIGNS BYTECODE, NOT A TRANSACTION.` The real executed intent card: proxy, both implementations and code hashes, calldata hash, nonce, expiry, chain, gate, review receipt, ML-DSA-87 signature. | Three cards: "It doesn't sign the transaction. It signs the bytecode." / "Both implementations. Both code hashes. The calldata. The nonce. The chain. The gate." / "Change one byte, and the approval dies." | Dry typewriter tick per row, rising. One relay clack on `change one byte`. A tape stop on the room tone. A gold chime on the signature row. |
| 1:04-1:26 | "This is a live drain proposal against the current proxy. No wallet. No transaction. Three read-only calls." Then: "Not approved. Invalid signature. Not admin. The proxy does not move." | `TRY TO BREAK IT.` The live challenge card. Fresh drain proposal. Three result stamps. The V2 proxy line stays put. | "This is a live drain proposal against the current proxy. No wallet. No transaction. Three read-only calls." Then one card per result. | Real mouse click, keyboard, UI click. Three different stamps: rubber, metal, heavy. A low sub under the third. No music swell. |
| 1:26-1:41 | "Every attempt leaves a hash. Seven recorded transactions. A replay you can stop, read, and verify." | `EVERY ATTEMPT HAS A HASH.` The replay card. The real transaction hash `0x6337...5b94`. The pause control. | "Every attempt leaves a hash. Seven recorded transactions. A replay you can stop, read, and verify." | Tape spool. One tick per log row. A paper slide on the hash. |
| 1:41-1:58 | "And when the upgrade is legitimate? The code that runs is the code that was reviewed. The review receipt is bound on chain. Executed on Diana." | `THE CODE THAT RUNS IS THE CODE THAT WAS REVIEWED.` The nine-row verification trace. `reviewHash 0xa8bc87b4...7a26ba`. The `Executed on Diana` stamp. | "And when the upgrade is legitimate? The code that runs is the code that was reviewed. The review receipt is bound on chain. Executed on Diana." | A rising string from the track, no riser SFX. Gold chime on the executed row. A low confirmation. |
| 1:58-2:12 | "Janus Watch sees the bytecode before the signer does. Three operations. Two unreviewed alerts. One reviewed build." | `THE WATCHER SEES THE BYTECODE FIRST.` The live Watch operations and alerts. Three operations, two unreviewed. | "Janus Watch sees the bytecode before the signer does. Three operations. Two unreviewed alerts. One reviewed build." | A real notification ping, pitched to the track. A paper slide. |
| 2:12-2:35 | "Janus is not a hero. A stolen guardian key still wins. A guardian that signs malicious code still wins. Janus makes the decision exact, not correct. And only proxies whose admin is JanusGate are covered. The limits are on the page." | `NO HERO CAN SAVE A STOLEN KEY.` Three hairline limit rows. `THE LIMITS ARE ON THE PAGE.` | One card per limit, then the final line. | Music strips to one low note. No percussion. Real silence before the final line. |
| 2:35-2:45 | "Every upgrade faces both ways. JanusLabs. Live on QoreChain Diana." | `EVERY UPGRADE FACES BOTH WAYS.` The double Janus engraving. The QoreChain badge. `januslabs.vercel.app`. | "Every upgrade faces both ways. JanusLabs. Live on QoreChain Diana." | Final low hit. The chime decays into room tone. |

## Full voiceover script

```
00:00  February 21st, 2025. Bybit.
00:03  One point five billion dollars leaves a Safe multisig in one transaction.
00:07  The signatures were valid.
00:09.5  The signers saw a routine transfer.
00:12  They approved a malicious implementation.
00:15  Four months earlier, Radiant Capital.
00:18  Fifty-three million.
00:20  Same pattern.
00:25  No private key was broken.
00:27.5  No signature was forged.
00:30  The cryptography worked.
00:32.5  The approval didn't.
00:37  Janus adds one more signature.
00:40  From a guardian that never sees the proposer's screen.
00:46.5  It doesn't sign the transaction.
00:49.5  It signs the bytecode.
00:52  Both implementations.
00:54  Both code hashes.
00:56  The calldata. The nonce. The chain. The gate.
01:00  Change one byte, and the approval dies.
01:05.5  This is a live drain proposal against the current proxy.
01:10  No wallet. No transaction. Three read-only calls.
01:17  Not approved.
01:19  Invalid signature.
01:21  Not admin.
01:23  The proxy does not move.
01:28.5  Every attempt leaves a hash.
01:31.5  Seven recorded transactions.
01:34.5  A replay you can stop, read, and verify.
01:41.5  And when the upgrade is legitimate?
01:44.5  The code that runs is the code that was reviewed.
01:49  The review receipt is bound on chain.
01:53  Executed on Diana.
01:58.5  Janus Watch sees the bytecode before the signer does.
02:03  Three operations.
02:05  Two unreviewed alerts.
02:07  One reviewed build.
02:12  Janus is not a hero.
02:14.5  A stolen guardian key still wins.
02:17.5  A guardian that signs malicious code still wins.
02:21  Janus makes the decision exact, not correct.
02:25  Only proxies whose admin is JanusGate are covered.
02:29.5  The limits are on the page.
02:35.5  Every upgrade faces both ways.
02:38.5  JanusLabs.
02:40.5  Live on QoreChain Diana.
```

The timecodes in that block are read targets, not locked picture. They will move to the actual waveform. The film target stays 2:45. The read is slower than a normal advert, around 145 to 155 words per minute, with long pauses after the numbers.

## Caption system

The captions are not floating subtitles. They sit in a fixed rail at the bottom of the frame, like a museum object label. That keeps them out of the site UI and makes them part of the design.

- Rail: 86 px high, full width, solid scene base. Parchment `#F6F1E4` on light scenes, Obsidian `#0E101A` on dark scenes.
- Top rule: 1 px. Ink at 18% on light, gold at 38% on dark.
- Text: Geist 400, 22 px, line-height 1.32, left inset 112 px, right inset 112 px. One or two lines. No bold, no italics, no shadows, no rounded corners.
- Numbers and hashes inside the caption: Geist Mono 500, 21 px. Ink on light, gold on dark. This lets `$1.5B`, `$53M` and `0x...` read as data without turning the caption into a highlight reel.
- Marker: a 4×4 px square at the start of the rail. Ink on light, gold on dark. It is the same seam motif as the rest of the system.
- Timing: cut on the phrase, 80 ms opacity fade only to stop strobing. Minimum 1.6 s per card, maximum 5 s. The caption never anticipates the voice.
- Position: the rail occupies the bottom 86 px. Screen recordings are composed to leave that strip clear. The rail can cover the bottom of a full-bleed screenshot, but never the part that carries the evidence.
- On-screen headlines are separate. They do not repeat the caption. The caption carries the spoken sentence. The headline carries the argument.

The sample stills show the rail on a dark incident card, a light explanation card, a dark incident card, the thesis, and the turn. They are in `docs/submission/script-v2/`.

## Caption script

```
0:00.0  February 21st, 2025. Bybit. One point five billion dollars leaves a Safe multisig in one transaction.
0:07.0  The signatures were valid. The signers saw a routine transfer. They approved a malicious implementation.
0:15.0  Four months earlier, Radiant Capital. Fifty-three million. Same trick.
0:25.0  No private key was broken. No signature was forged. The cryptography worked. The approval didn't.
0:37.0  Janus adds one more signature. From a guardian that never sees the proposer's screen.
0:46.5  It doesn't sign the transaction. It signs the bytecode.
0:52.0  Both implementations. Both code hashes. The calldata. The nonce. The chain. The gate.
1:00.0  Change one byte, and the approval dies.
1:05.5  This is a live drain proposal against the current proxy. No wallet. No transaction. Three read-only calls.
1:17.0  Not approved.
1:19.0  Invalid signature.
1:21.0  Not admin.
1:23.0  The proxy does not move.
1:28.5  Every attempt leaves a hash. Seven recorded transactions. A replay you can stop, read, and verify.
1:41.5  And when the upgrade is legitimate? The code that runs is the code that was reviewed. The review receipt is bound on chain. Executed on Diana.
1:58.5  Janus Watch sees the bytecode before the signer does. Three operations. Two unreviewed alerts. One reviewed build.
2:12.0  Janus is not a hero. A stolen guardian key still wins.
2:17.5  A guardian that signs malicious code still wins. Janus makes the decision exact, not correct.
2:25.0  Only proxies whose admin is JanusGate are covered. The limits are on the page.
2:35.5  Every upgrade faces both ways. JanusLabs. Live on QoreChain Diana.
```

## Voiceover

The ElevenLabs account is on Starter. It has 24,762 characters left this cycle, out of 40,000. The cycle resets on 19 December 2026 at 20:47 UTC.

The full script above is 1,471 characters, including spaces, and 235 words. A full generation is about 1,500 credits. That leaves room for roughly sixteen complete takes, or one final take plus a lot of line-level repairs. A 2:45 read at this pace is comfortably inside the balance. The voice tests used about 1,670 credits total.

Four voices are in `docs/submission/vo-tests/`, plus the exact Daniel opening:

- `daniel-opening.mp3` - British, steady broadcaster. The exact 0:00 to 0:30 opening. 30.0 s. The most controlled and the best fit for evidence.
- `daniel.mp3` - the same voice on the earlier 62-word test. 23.6 s.
- `brian.mp3` - American, deep and resonant. 20.4 s. Warmer, more comforting, slightly more trailer.
- `george.mp3` - British, warm storyteller. 19.2 s. Faster and more human, less forensic.
- `adam.mp3` - American, dominant and firm. 20.7 s. The most forceful, closest to a trailer read.

Recommendation: Daniel for the body of the film. Brian if you want the voice to feel heavier and more American. The read should be calm and dry. No selling. The numbers get the weight, not the adjectives.

The voice tests used `eleven_multilingual_v2`, stability 0.42, similarity 0.8, style 0.08, speaker boost on. The final will use the same model and settings unless a test sounds better with a different model.

## Sound design

No whooshes. No stock swish transitions. No organic whoosh samples. Every transition has a visible cause and is built in layers: a transient, a body and a tail. If the picture does not cause the sound, the sound does not play.

The music is one real, licensed or CC0 track around 117 BPM, low strings or a muted pulse, no vocals, no EDM drop. The track is locked after the script is approved. The reference is 117.5 BPM and 8 hard cuts, but this film holds longer and uses fewer cuts. The sound does the connecting, not a whoosh.

| Time | Picture | Sound |
|---|---|---|
| 0:00 | Hard cut from black, date types on | Room tone, 40 Hz hum, tape hiss at -48 dB. One typewriter strike, close, no reverb. |
| 0:03 | `$1.5B` lands | 42 Hz sub hit, 1.4 s tail, dry paper slap |
| 0:07 | `valid` stamp | Rubber stamp thud, close mic |
| 0:12 | `replace the implementation` | Relay clack, metal body, short room tail |
| 0:18 | Radiant number | Same sub hit, down a minor third, quieter |
| 0:25 | Thesis | Music cuts. 400 ms room tone. Low pulse enters under `cryptography`. |
| 0:37 | Turn | Struck brass chime, tuned to the track |
| 0:46 | Intent rows | Dry typewriter ticks, one per row, rising pitch |
| 1:00 | `change one byte` | Single relay clack. Tape stop on the room tone. |
| 1:05 | Live challenge | Real mouse click, keyboard, UI click |
| 1:17 | `Not approved` | Rubber stamp, close |
| 1:19 | `Invalid signature` | Metal stamp, higher |
| 1:21 | `Not admin` | Heavy stamp, low, with a sub |
| 1:28 | Replay | Tape spool, one tick per log row |
| 1:41 | Upgrade | Rising string from the track, no riser SFX |
| 1:58 | Watch | Real notification ping, pitched to the track |
| 2:12 | Limits | Music strips to one low note. No percussion. |
| 2:35 | Close | Final low hit. Chime decays into room tone. |

The mix target is -16 to -14 LUFS integrated, true peak at or below -1 dBTP. The limits beat is the quietest part of the film. The three attack stamps are the loudest short events. Nothing is compressed into a wall.

## Sources

- FBI PSA, North Korea Responsible for $1.5 Billion Bybit Hack: https://www.fbi.gov/investigate/cyber/alerts/2025/north-korea-responsible-for-1-5-billion-bybit-hack
- Sygnia, Bybit heist case study: https://www.sygnia.co/case-study/bybit-heist-case-study/
- Radiant Capital post-mortem: https://medium.com/@RadiantCapital/radiant-post-mortem-fecd6cd38081
- Rekt, Radiant Capital II: https://rekt.news/radiant-capital-rekt2
- Cointelegraph, Radiant post-mortem, compromised developer devices: https://cointelegraph.com/news/radiant-capital-attacker-compromised-multiple-developers-devices-post-mortem

The film says "Safe multisig," not "Safe was hacked." The Safe contracts were not broken. The signing interface and a developer machine were. The script makes that distinction in the `THE SCREEN` / `THE TRANSACTION` card.

## The 12 frames

The full board is rendered at 1920×1080. All frames are in `docs/submission/script-v2/`. The old 11-frame board opened with the paradox. This one opens with the two incidents and the mechanism, then lands the paradox at 0:25.

| # | Time | Beat | Frame |
|---|---|---|---|
| 01 | 0:00-0:05 | Bybit, `$1.5B` | `frame-01.png` |
| 02 | 0:05-0:15 | The screen and the transaction | `frame-02.png` |
| 03 | 0:15-0:22 | Radiant, `$53M` | `frame-03.png` |
| 04 | 0:22-0:35 | The cryptography worked, the approval didn't | `frame-04.png` |
| 05 | 0:35-0:46 | One more signature | `frame-05.png` |
| 06 | 0:46-1:04 | The guardian signs bytecode | `frame-06.png` |
| 07 | 1:04-1:26 | Live attack | `frame-07.png` |
| 08 | 1:26-1:41 | Replay | `frame-08.png` |
| 09 | 1:41-1:58 | Legitimate upgrade | `frame-09.png` |
| 10 | 1:58-2:12 | Watch | `frame-10.png` |
| 11 | 2:12-2:35 | Limits | `frame-11.png` |
| 12 | 2:35-2:45 | Close | `frame-12.png` |

Contact sheet: `docs/submission/script-v2/contact-sheet.jpg`.

## Screen recording and highlight plan

Beats 06 to 10 are real screen recordings, not stills. The stills show the starting frame and the highlight style. The final uses the recording.

| Beat | Page | Recording action | Highlight chain | Final treatment |
|---|---|---|---|---|
| 06 | `/#qday-title` | Scroll to the intent card. Hover the signature row. Hold 2 s. | Gold: current and new implementation plus both code hashes, then init calldata, then signature. | Crop to the card, 1.3× scale. No fake UI. |
| 07 | `/drill` | Scroll to the live challenge. Click Try, wait for `NotApproved`. Click Forge, wait for `InvalidSignature`. Click Upgrade, wait for `NotAdmin`. | Terracotta bracket on each result, one at a time. Keep the live block number visible. | Full card at 1.3×. Three stamps. No cut between clicks. |
| 08 | `/drill` | Scroll to the replay. Click Replay. Pause on `classical-only execute`. Hover the tx hash. | Gold bracket on the result. Terracotta bracket on the log row. | Screen at 1×. Pause control visible. Hash typed below. |
| 09 | `/watch/0xe713…` | Scroll the nine-row trace. Hover the reverted row. Hover the executed row. End on the `reviewHash`. | Terracotta on the reverted row. Gold on the executed row and the review hash. | Full trace at 1×. No zoom. |
| 10 | `/watch` | Scroll from Operations to Alerts. Hover the two unreviewed tags. End on the reviewed executed row. | Gold on executed and reviewed. Terracotta on the two high alerts. | Full page crop at 0.9×. Keep the table readable. |

### How the highlights are drawn

- 1 px bracket. No fill, no glow, no rounded corners.
- Gold marks verified, executed or reviewed. Terracotta marks refused, unreviewed or reverted.
- The bracket is drawn in the edit over the real recording. It is not added to the site.
- One bracket at a time. The camera holds, the bracket draws in 120 ms, the row stays readable.
- No box around a whole card. Highlight the smallest element that carries the claim.
- The live block number stays visible. Do not crop it out.

## Real screen recording test

I recorded the live site with Playwright at 1920×1080, 30 fps. It scrolls, clicks the three live challenge buttons, waits for the real read-only results, scrolls to the replay and starts it. 22.8 s.

`docs/submission/recording-test/drill-live-test.mp4`

This is the method for the final. The final will use the same browser capture at 1920×1080, then the edit will crop, highlight and cut. The stills are not the final motion.

## Production plan after approval

1. Lock the voice: Daniel, exact script.
2. Lock the real track and the five hero sounds.
3. Record each screen beat with Playwright at 1920×1080, 30 fps, on the production site. Use a fresh page for each beat so the live block is current.
4. Build the animatic from the recordings and the title cards. Use in-place moves and long holds, not a cut every line.
5. Add the highlight brackets in the edit. Draw them on the real rows, one at a time.
6. Mix the sound: cause-based foley, no whooshes. Check the five hero hits.
7. Render 2:45. Check the hook in the first second, the live block, the real hashes, the captions and the safe zones.
8. Review, then publish only after approval.

## Approval

1. Does the opening land? Specifically, does the Bybit and Radiant sequence make the problem clear before the product appears?
2. Daniel is locked. Does the exact Daniel opening test, 30.0 s, have the right pace?
3. Do you approve the caption rail, or do you want the captions lower and smaller, like a traditional subtitle?
4. Does the screen recording and highlight plan match what you want to see? The test clip is `docs/submission/recording-test/drill-live-test.mp4`.
5. Any line you want cut or made harder before the final render?
