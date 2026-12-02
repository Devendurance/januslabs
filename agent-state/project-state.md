# Project state

Updated 2 Dec 2026, 12:50 UTC.

## Built
- `backend/`: pnpm package with `@qorechain/pqc`, `@qorechain/sdk`, viem, Drizzle-ready.
  - Shared digest module (`src/lib/digest.js`) with TS and Solidity parity proven by FFI test.
  - Encrypted ML-DSA-87 key files, keygen, PoP registration, EVM windows, fund, lens, sign, veto.
  - `src/drill.ts` runs the on-chain attack matrix and writes evidence JSON.
- `contracts/`: Foundry project, 66 tests passing, real ML-DSA-87 signatures through FFI. Coverage 97.28% lines on JanusGate, 100% on QorePQC.
- Diana deployment with all demo contracts, 5 EVM windows, 10,000 jUSD in the vault, and a completed attack drill.

## Deployed on Diana
- Gate `0x97Cdc05b497A5b65DCf23314680E4B7023b3d2BC`
- Proxy `0xFA5d64EEB1C1C688e7E3acA0716429383Af3d051`
- Implementation V1 `0x26907dFaeC5Fdc69bFca9b860707dE3c09da6921`
- Legit V2 `0x7f2DC241C4BB589e666f5aaDA35dCc7d86F707D7`
- Drain `0xbB073AE802A08f35828d29896601c139869d7a36`
- Multisig `0x588aa3EE3e4e0B07856c5E37C4B25624fB8B3803`
- Demo token `0xa9725b050E66F7c153CCbE1039c0EefE3Ac6e270`

## Decided
- Product: JanusLabs, Post-Quantum dApp. Bytecode-bound ML-DSA-87 guardian approval for upgrades.
- The gate pins hashes passed at deployment; every use loads the key from `pqcKeyStatus` and checks the pin. This avoids a precompile call in the constructor so Forge can deploy.
- `addProxy` is permissionless for proxies whose EIP-1967 admin is the gate.
- Demo multisig is a 2-of-3 stand-in, labelled as such. Owners: proposer, deployer, ops. Attacker compromises proposer + ops.
- The attack drill runs before the legit upgrade so the legit reviewHash can bind the final commit and QCAI audit report.
- Backend first. Pause before frontend for DESIGN.md update.

## Status table
| Item | Implemented | Local tests | On Diana | Documented |
|---|---|---|---|---|
| Phase 0 pqcVerify spike | yes | n/a | yes, eth_call | diana.md |
| Contracts | yes | 63 passing | yes | contracts/README |
| Guardian tooling | yes | digest parity | yes, registrations and windows | diana.md |
| Diana drill | yes | n/a | yes, 7 txs | diana.md |
| QCAI stages | Stage 1 done, Stage 2 pending | n/a | n/a | docs/AUDIT.md |
| Watch + API | no | no | read-only | architecture |
