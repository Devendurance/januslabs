# Left off

## Doing
- Phase 5: Janus Watch indexer and read API on Neon/Drizzle.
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

## Next
- Watch indexer: backfill JanusGate events from Diana into Neon.
- Read API for operations, traces, drill results.
- QCAI Stage 1 and 2, docs/AUDIT.md.
- Legit upgrade with reviewHash binding final commit + audit, then evidence update.
- Phase 6: stop and ask the user to update DESIGN.md before frontend.

## Known issues
- Legit upgrade deliberately not run yet, so reviewHash can bind the audit report.
- There are two vetoed drain ops on chain: 0x56e8... from a first drill run and 0x6357... from the canonical run. Both are harmless and recorded only as drill history.
- Watch/API not started. Neon schema empty.
- Frontend not started. DESIGN.md is still a stub.
