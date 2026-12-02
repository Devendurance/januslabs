# Left off

## Doing
- QCAI done: Stage 1 and Stage 2 on JanusGate, Stage 1 on JanusProxy, all 85/100, all triaged in docs/AUDIT.md. Frontend still paused on DESIGN.md.
- Open decision for user: redeploy the audited JanusGate on Diana (deployed gate predates the NonceExhausted checks) before the legit upgrade.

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
- Frontend after DESIGN.md update.
- Legit upgrade with reviewHash binding final commit + audit, then evidence update.
- Phase 6: stop and ask the user to update DESIGN.md before frontend.

## Known issues
- QCAI Stage 1: 85/100, Medium, 4 findings. Nonce finding fixed with explicit NonceExhausted checks. The other three are documented false positives or info. See docs/AUDIT.md.
- The dashboard second-audit payment failed for the user on JanusProxy despite 300 QOR. Stage 2 may hit the same issue. Ask for the exact cost and error if it does.
- Project page is live at https://build.qorechain.io/p/januslabs. Ship Weeks PQC check badge earned.
- Legit upgrade deliberately not run yet, so reviewHash can bind the audit report.
- There are two vetoed drain ops on chain: 0x56e8... from a first drill run and 0x6357... from the canonical run. Both are harmless and recorded only as drill history.
- Watch/API local only, not deployed to Vercel yet.
- Frontend not started. DESIGN.md is still a stub.
