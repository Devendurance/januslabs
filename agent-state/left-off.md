# Left off

## Doing
- QCAI done: Stage 1 and Stage 2 on JanusGate, Stage 1 on JanusProxy, all 85/100, all triaged in docs/AUDIT.md. DESIGN.md and the design/ kit are merged in from `design/brand-system`. The frontend can start.
- Redeployed the audited source (ec0aec3) on Diana, reran the drill, ran the legit upgrade with a review receipt. Evidence in docs/evidence/diana.md.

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
- Frontend (Phase 7): build web/ to DESIGN.md, using the previews in design/05-figma-previews/ for desktop 1440 and mobile 390. Use real data from the read API and docs/evidence/diana.md (audited deploy), never the placeholder hashes in the Figma intent cards.
- README.md is still the 11-byte stub. Write it (submission requirement).
- User: update project page addresses from docs/PROJECT_PAGE.md (gate and proxy qor1 changed).
- Phase 6 done: DESIGN.md is filled in.

## Known issues
- QCAI Stage 1: 85/100, Medium, 4 findings. Nonce finding fixed with explicit NonceExhausted checks. The other three are documented false positives or info. See docs/AUDIT.md.
- The dashboard second-audit payment failed for the user on JanusProxy despite 300 QOR. Stage 2 may hit the same issue. Ask for the exact cost and error if it does.
- Project page is live at https://build.qorechain.io/p/januslabs. Ship Weeks PQC check badge earned.
- Old pre-audit deployment (gate 0x97Cd..., proxy 0xFA5d...) is history only, records in *-v0-preaudit.json.
- Watch/API local only, not deployed to Vercel yet.
- Frontend not started. DESIGN.md is ready.
