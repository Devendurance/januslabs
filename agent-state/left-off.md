# Left off

## Doing
- Frontend is built, verified and deployed at https://januslabs.vercel.app. The live challenge, Watch pages, replay, Lenis, reveals and README are done.
- Film script v2 is written at docs/submission/script-v2.md. It opens with Bybit ($1.5B, Safe multisig, valid signatures) and Radiant ($53M), explains the screen/transaction gap, then turns to Janus. The full 12-frame board and contact sheet are in docs/submission/script-v2/. The screen recording and highlight plan is in the doc. A 22.8s real Playwright capture of the live page is at docs/submission/recording-test/drill-live-test.mp4. Daniel is locked. Waiting for board, caption and recording-plan approval before any video render.

## Done
- Phase 0 passed on Diana. pqcVerify accepts the 41-byte `janus-v1:` format and rejects tampering.
- Contracts, 63 Foundry tests, 97.28% lines on JanusGate.
- Full Diana deployment. Gate `0x97Cdc05b497A5b65DCf23314680E4B7023b3d2BC`, proxy `0xFA5d64EEB1C1C688e7E3acA0716429383Af3d051`.
- All accounts registered with PoP. Five EVM windows open, including a relayer scoped to the gate.
- 10,000 jUSD deposited into the vault.
- Attack drill executed on Diana with real revert txs and unchanged state. See docs/evidence/diana.md.
- Guardian CLI: keygen (encrypted), register, window open/status, lens, sign, veto, fund, digest parity tests.
- Phase 2 committed, deployment evidence captured.
- Phase 5: Neon schema migrated, Watch backfilled 3 operations and 7 events, 3 unreviewed-bytecode alerts, drill imported with passed=true. Read API on port 8790 locally.

## Next
- Get approval on the full 12-frame board, the caption rail and the screen recording/highlight plan. Read docs/submission/script-v2.md, view docs/submission/script-v2/contact-sheet.jpg, and watch docs/submission/recording-test/drill-live-test.mp4.
- After approval: lock the real music track and hero foley, record every screen beat from the production site, build the animatic with the highlight brackets, then the final 2:45 render.
- Update the project page: live URL, audited gate/proxy qor1 addresses, cover docs/submission/cover.png, kits and AI-native option. Mention the live no-wallet challenge.
- Install the QoreChain Build GitHub App on the repo.
- QCAI 85 is not a rubric input. Do not redeploy to chase it. A third run on the same source will likely repeat 85 and does not replace the bound Stage 2 report.
- User: update project page addresses from docs/PROJECT_PAGE.md (gate and proxy qor1 changed).
- Submission assets: cover image, video, project page fields, GitHub app, final secret scan.

## Known issues
- ElevenLabs Starter has 24,762 characters left of 40,000, reset 19 Dec 2026 20:47 UTC. The full VO is 1,471 chars. Voice tests used about 1,670 credits. Daniel is locked. The API key is stored globally at ~/.config/opencode/.env with 600 perms, sourced by env.sh, .bashrc, .profile and systemd drop-ins for t3code.service and opencode-v2.service.
- A fresh drain proposal 0x703af8e5... is pending on the current V2 proxy for the live challenge. It is unapproved and unreviewed. It expires in about 23 hours. Leave it pending for judges; do not veto it.
- The live challenge uses read-only eth_call through /api/simulate. It returns NotApproved, InvalidSignature and NotAdmin. No wallet and no transactions.
- QCAI Stage 1: 85/100, Medium, 4 findings. Nonce finding fixed with explicit NonceExhausted checks. The other three are documented false positives or info. See docs/AUDIT.md.
- The dashboard second-audit payment failed for the user on JanusProxy despite 300 QOR. Stage 2 may hit the same issue. Ask for the exact cost and error if it does.
- Project page is live at https://build.qorechain.io/p/januslabs. Ship Weeks PQC check badge earned.
- Old pre-audit deployment (gate 0x97Cd..., proxy 0xFA5d...) is history only, records in *-v0-preaudit.json.
- Watch/API local only, not deployed to Vercel yet.
- Frontend is built. Landing, drill and lens pages use the audited Diana deployment. Desktop 1440 and mobile 390 screenshots match the previews. Interactions pass: menu Escape/back/swipe, sticky CTA direction, carousel keyboard, intent sheet Escape/drag.
