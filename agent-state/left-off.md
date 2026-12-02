# Left off

## Doing
- DESIGN.md is now filled in on branch `design/brand-system` (not merged to main yet). It holds the full design system, with art in `design/`. Waiting for the user to review and merge, then the frontend can start.
- Paused at the Phase 6 frontend gate. User is creating the build.qorechain.io project page to unlock QCAI. Waiting on DESIGN.md and QCAI Stage 1.
- User action pending: run QCAI Stage 1 in the browser with the Ethereum (EVM/Solidity) setting and drop the PDF in docs/audit/.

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
- Merge `design/brand-system` once the user approves, then start web/ against DESIGN.md.
- Frontend must use real Diana addresses and hashes from docs/evidence/diana.md. The Figma intent cards use placeholder hex values.
- Once the project exists, find QCAI on the project page. Stage 1 with Ethereum (EVM/Solidity), PDF into docs/audit/.
- QCAI Stage 2 after fixes, docs/AUDIT.md.
- Frontend after DESIGN.md update.
- Legit upgrade with reviewHash binding final commit + audit, then evidence update.
- Phase 6: stop and ask the user to update DESIGN.md before frontend.

## Known issues
- Legit upgrade deliberately not run yet, so reviewHash can bind the audit report.
- There are two vetoed drain ops on chain: 0x56e8... from a first drill run and 0x6357... from the canonical run. Both are harmless and recorded only as drill history.
- Watch/API local only, not deployed to Vercel yet.
- Frontend not started. DESIGN.md is ready on `design/brand-system`.
