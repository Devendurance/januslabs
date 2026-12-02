# JanusLabs film 01 · storyboard v1

Superseded by `docs/submission/script-v2.md` for the script and the new opening. The 11 stills here are the previous pass. The new 12-beat board will be re-rendered after the script is approved. No video has been rendered.

Status: stills for approval. No video has been rendered.

Format: 1920×1080, 30 fps, 2:45 target. Eleven beats. Text-led, with real screen recordings and real sound. The reference's structure, not its skin.

Stills: `docs/submission/storyboard/frame-01.png` to `frame-11.png`. Contact sheet: `docs/submission/storyboard/contact-sheet.jpg`.

## What the reference does, measured

The reference is a 118.6 s product film at 1280×720, 30 fps.

- 8 hard cuts. 0.67 cuts per 10 seconds. The film holds one visual field and evolves it instead of cutting.
- 117.5 BPM. −14.4 LUFS integrated. 64% percussive energy. 8/8 cuts land within 70 ms of an audio onset. 8% near-silence.
- The story order: a relatable event (a goal), a countdown (time since the goal), a race against other people, a product reveal, feature beats, an objection ("No bypass"), receipts, a question, the end card.
- Visual grammar: one white field, black editorial type, a single red accent, tiny real product UI cards, a green terminal, a lot of negative space.
- Motion grammar: type-on, countdowns, state changes in place, small UI cards as evidence, long holds with secondary motion, music-led cuts.

### What we take

- A relatable event, then a time pressure.
- One idea per beat, readable on mute.
- Real UI as proof, never a fake dashboard.
- A product reveal at the turn, then proof, objection, limits, close.
- A low cut rate and in-place evolution, with 3–5 hero sound hits.
- A final question or statement that lands on the brand.

### What we leave

- The white/pink SaaS palette, the green terminal, the "Witness" brand and the Polymarket content.
- The exact countdown device and the tiny centered app mockups.
- The reference is a latency product. Ours is a security gate. The tension is different: not "you were late," but "the signature was valid and the code was wrong."

## Our visual contract

- Parchment `#F6F1E4`, Janus Ink `#1E36A8`, Obsidian `#0E101A`, Seam Gold `#C9A24A`, Veto Terracotta `#A8321E`.
- Newsreader 300 for statements and the italic turn. Geist 300/400 for mechanism. Geist Mono 10–13 for labels, hashes, transactions.
- 0 radius. 1px hairlines. No shadows. The engraved Janus art and the ASCII Janus from `design/`.
- Real site recordings and real Diana data. No placeholder hex, no invented UI, no fake balances.
- The only screen surfaces are the live production site at `januslabs.vercel.app`, the real Diana transaction records and the real intent card.

## The beats

| # | Time | Beat | On-screen copy | Visual | Motion | Sound |
|---|---|---|---|---|---|---|
| 01 | 0:00–0:06 | Hook | `A valid signature drained $1.5B.` | Obsidian. A faint ASCII Janus on the right. The number in terracotta. | Hard cut in. 4% push. The ASCII face is almost still. | One deep sub hit. A short paper slide into 02. |
| 02 | 0:06–0:16 | Paradox | `The cryptography worked.` `The approval didn't.` | Parchment. The engraved Janus bust on the right, ink on paper. | Line 1 types on. Line 2 lands in Newsreader Italic. The bust pushes 3%. | A clock tick starts. A low pulse under the type. |
| 03 | 0:16–0:28 | Agitate | `They didn't break the key. They changed what the signers saw.` | The real problem section from the live site. Radiant and Bybit rows, sources. | Slow push into the incident rows. The source links underline as they pass. | A page turn. The clock continues. A low drone. |
| 04 | 0:28–0:40 | Turn | `One more signature.` `From someone who never sees the proposer's screen.` | Vellum. The four condition cards. The third card is the solid ink blue one. | The cards settle. The third card lands on a gold chime. A 1px gold seam draws down. | A single gold chime. One clean beat. |
| 05 | 0:40–1:00 | The intent | `The guardian signs bytecode, not a transaction.` `Change one byte, and the approval dies.` | Obsidian. The ASCII Janus. The real executed intent card on the right. | Card rows type on one by one. The hashes flick into place. The signature row turns gold. | An engraving scratch. A typewriter tick per row. A gold chime on the signature. |
| 06 | 1:00–1:25 | Live attack | `Try to break it.` `No wallet. No transaction.` | The live challenge card. A fresh drain proposal. The three read-only results. | Three stamps land: `NotApproved`, `InvalidSignature`, `NotAdmin`. The live proxy line stays on V2. | Three real stamp/impact sounds, one per result. A low sub under the third. |
| 07 | 1:25–1:40 | Evidence | `Every attempt has a hash.` | The replay card and one real transaction hash. | The log rows reveal. The hash types. The pause control pulses once. | A tick per log row. A paper slide. |
| 08 | 1:40–2:00 | The upgrade | `The code that runs is the code that was reviewed.` | The nine-row verification trace from the live site. The executed stamp. | The trace rows highlight in order. The review hash draws. The `Executed on Diana` stamp lands. | A rising string. A gold chime on the executed row. |
| 09 | 2:00–2:15 | The watcher | `The watcher sees the bytecode before the signer does.` | The live Watch operations and alerts. Three operations, two unreviewed alerts. | The alert rows highlight. The `2 unreviewed` label lands. A cursor rests on the pending op. | A real notification ping. A paper slide. |
| 10 | 2:15–2:30 | Limits | `No hero can save a stolen key.` Then the three limits. `The limits are on the page.` | Obsidian. The ASCII Janus. Three hairline rows. No CTA. | Hold. The limits fade in one by one. The final line holds. | One low piano or string note. Real silence before the last line. |
| 11 | 2:30–2:45 | Close | `Every upgrade faces both ways.` `Live on QoreChain Diana.` `januslabs.vercel.app` | Parchment. The double Janus engraving. The QoreChain badge. | The art settles. The gold seam draws out. The URL lands. | The main theme resolves. One final low hit and a gold chime. |

## The on-screen script

```
01
A valid signature
drained $1.5B.

One transaction. No exploit. Every signer saw a normal payload.

02
The cryptography worked.
The approval didn't.

Radiant Capital. Bybit. Two valid thresholds. Two malicious implementations.

03
They didn't break the key.
They changed what the signers saw.

04
One more signature.
From someone who never sees the proposer's screen.

05
The guardian signs bytecode,
not a transaction.

Both implementations. Both code hashes. The calldata. The nonce. The chain. The gate.
Change one byte, and the approval dies.

06
Try to break it.
A fresh drain proposal. Three read-only calls. No wallet. No transaction.

NotApproved. InvalidSignature. NotAdmin.
The current V2 proxy did not move.

07
Every attempt has a hash.

08
The code that runs is the code that was reviewed.

09
The watcher sees the bytecode before the signer does.

10
No hero can save a stolen key.

Stolen or coerced guardian key. This guardian stops adding protection.
Guardian signs malicious code. The gate executes it. JanusLabs makes the decision exact, not correct.
Only proxies whose admin is JanusGate are covered.

The limits are on the page.

11
Every upgrade faces both ways.
Live on QoreChain Diana.
januslabs.vercel.app
```

## Optional voiceover

The reference is text-led. A voiceover is not required and may make the film feel like a generic explainer. If you want one, read the lines above in a calm, low voice. Do not sell. Let the pauses do the work. The three lines that matter most:

- "The cryptography worked. The approval didn't."
- "The guardian signs bytecode, not a transaction."
- "The code that runs is the code that was reviewed."

## Sound direction

- Track: real, licensed or CC0. No AI-synthesized music or SFX. Tempo around 117 BPM to match the reference's cut grid. Low strings or a muted pulse, no vocals, no EDM drop. The film should feel like a treasury, not a SaaS launch.
- Mix target: about −16 to −14 LUFS integrated, ≤ −1 dBTP. Percussion only where it earns the hit. The limits beat is quiet.
- Hero sounds, exactly on the frame:
  1. The `$1.5B` number: one deep sub hit.
  2. The third condition card: a gold chime.
  3. Each of the three attack results: a real stamp or impact. Three different takes.
  4. The executed row / review hash: a gold chime and a low confirmation.
  5. The close: one final low hit, then the chime decays.
- Source real foley and UI clicks from Sonniss, Pixabay or Freesound. No synthetic placeholders shown to the owner.
- The music and the main SFX are locked before the final render, after the stills are approved.

## Production plan after approval

1. Lock the track and the five hero sounds.
2. Record the live site at 1920×1080 from `januslabs.vercel.app` with Playwright: the opening, the problem section, the conditions, the Q-Day intent card, the live attack clicks, the replay, the Watch page and the Lens page. Use the production data, not a local build.
3. Build the animatic from the stills and the recordings. Use in-place moves and long holds, not a cut every line. Every screen recording stays readable at 1x.
4. Check the pre-flight list: hook in the first second, one idea per beat, no fake data, real sound, safe zones, no text under the site's own text, no more than 3–5 hero hits.
5. Render a 2:45 cut, then a second pass for sound. Hand it over for review. Do not publish.

## Open questions for you

1. Do you want a voiceover, or should the type and music carry it? My recommendation is no voiceover.
2. Do you approve the 11-beat order, or should the live challenge come before the intent explanation?
3. Do you want the limits beat kept? It is honest and it is a trust signal, but it is not a hype beat.
4. Any copy changes before the animatic?

The stills are the visual contract. Once you approve them, the next deliverable is the animatic with locked sound, not the final render.
