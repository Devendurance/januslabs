# Project state

Updated 2 Dec 2026, 13:35 UTC.

## Built
- `backend/`: pnpm package with `@qorechain/pqc` 0.2.3, `@qorechain/sdk` 0.14.0, viem.
- `backend/scripts/phase0-spike.mjs`: real Diana evidence that a random ML-DSA-87 key signs `janus-v1:` + 32 bytes and the precompile returns true, and false when one byte changes.
- `contracts/`: Foundry project, 61 tests passing, real signatures through FFI. Coverage 97.28% lines on JanusGate, 100% on QorePQC.
  - QorePQC fail-closed wrappers, JanusGate lifecycle, JanusProxy, LendingVaultV1/V2/V2Drain, JanusDemoMultisig, MockjUSD.
  - `script/Deploy.s.sol` deploys the full demo and writes `deployments/diana.json`.

## Decided
- Product: JanusLabs, Post-Quantum dApp category. Upgrade gate with bytecode-bound ML-DSA-87 guardian approval. See PRD.md.
- Stack: Foundry contracts, TypeScript backend (viem, @qorechain/pqc, @qorechain/sdk, Drizzle, Neon), Next.js frontend later on Vercel.
- Guardian signs raw bytes `janus-v1:` + 32-byte digest with @qorechain/pqc. Proven on Diana.
- Guardian key is random, not mnemonic-derived, stored encrypted outside the repo.
- Demo uses a Safe-style 2-of-3 stand-in multisig, labelled as such.
- Gate config fixed at deployment. Guardian key moves only through PQ-signed rotation or recovery.
- `addProxy` is permissionless for proxies whose EIP-1967 admin is the gate. It grants no upgrade power.
- Backend first. Pause before frontend for DESIGN.md update.

## Status table
| Item | Implemented | Local tests | On Diana | Documented |
|---|---|---|---|---|
| Phase 0 pqcVerify spike | yes | n/a | yes, eth_call | memory |
| Contracts | yes | 61 passing | no | contracts/README |
| Guardian tooling | no | no | no | TRD |
| Diana drill | no | n/a | no | no |
| QCAI stages | no | n/a | n/a | no |
| Watch + API | no | no | no | architecture |
