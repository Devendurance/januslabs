# QCAI audit runbook

QCAI is QoreChain's Contract Auditor in the dashboard, not a build.qorechain.io project page feature. URL: https://dashboard.qorechain.io/audit

The docs: https://docs.qorechain.io/dashboard/contract-auditor

## Stage 1

1. Open https://dashboard.qorechain.io/audit and sign in with QoreX on Testnet.
2. Blockchain: choose Ethereum (EVM/Solidity). Do not choose QoreChain (CosmWasm + PQC). Auto-detect may work, but the Solidity setting is the required one.
3. Name: `JanusGate Stage 1`.
4. Paste the entire contents of `docs/audit/JanusGate.sol`. This is the Forge-flattened source: JanusGate, QorePQC and both interfaces in one file, with no external imports.
5. Run Security Audit, confirm the dialog, then Export PDF.
6. Save the PDF as `docs/audit/qcai-stage1-janusgate.pdf`.
7. Optional second report: repeat with `docs/audit/JanusProxy.sol`, name `JanusProxy Stage 1`, save as `docs/audit/qcai-stage1-janusproxy.pdf`. Done.

The first audit each UTC day is free. Extra audits on testnet cost test QOR. Mainnet waits until the next UTC day.

## Stage 2

After the Stage 1 findings are triaged and any code or test changes are committed, flatten the fixed source again and run the same audit. Save as `docs/audit/qcai-stage2-janusgate.pdf`. Stage 2 must use the same Ethereum (EVM/Solidity) setting.

## Notes

- QCAI reads pasted source only. It does not compile, test or trace execution. Findings can be wrong. Each finding is triaged in `docs/AUDIT.md` as fixed, covered by a regression test, or a justified false positive.
- The flattened files are generated with `forge flatten`, run from `contracts/`. Regenerate them after any contract change.
- Do not paste secrets. The source is public in the repository.
- Keep the report private or make it public after the deadline. Public reports never show the owner name.

## Stage 3 (optional)

The JanusGate source has not changed since Stage 2. Use the same `docs/audit/JanusGate.sol` and the same Ethereum (EVM/Solidity) setting. A third run is likely to repeat 85/100 because the findings are design decisions and false positives, not unaddressed bugs.

The on-chain review receipt `0xa8bc87b4...7a26ba` binds the Stage 2 PDF, SHA-256 `c104fcff...db273`. A Stage 3 PDF does not replace it unless the gate is redeployed and the legitimate upgrade is rerun with a new review hash. Run Stage 3 only as a sanity check, not to chase the score.
