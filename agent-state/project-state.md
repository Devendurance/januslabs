# Project state

Updated 2 Dec 2026, 11:45 UTC.

## Built
- Nothing yet. Repo has planning docs only.

## Decided
- Product: JanusLabs, Post-Quantum dApp category. Upgrade gate with bytecode-bound ML-DSA-87 guardian approval. See PRD.md.
- Stack: Foundry contracts, TypeScript backend (viem, @qorechain/pqc, @qorechain/sdk, Drizzle, Neon), Next.js frontend later on Vercel.
- Guardian signs raw bytes `janus-v1:` + 32-byte digest with @qorechain/pqc. Not QoreX signArbitrary. Pending Phase 0 proof.
- Guardian key is random, not mnemonic-derived, stored encrypted outside the repo.
- Demo uses a Safe-style 2-of-3 stand-in multisig, labelled as such.
- Backend first. Pause before frontend for DESIGN.md update.

## Status table
| Item | Implemented | Local tests | On Diana | Documented |
|---|---|---|---|---|
| Phase 0 pqcVerify spike | no | no | no | no |
| Contracts | no | no | no | TRD |
| Guardian tooling | no | no | no | TRD |
| Diana drill | no | n/a | no | no |
| QCAI stages | no | n/a | n/a | no |
| Watch + API | no | no | no | architecture |
