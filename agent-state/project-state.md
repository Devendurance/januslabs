# Project state

Updated 2 Dec 2026, 12:50 UTC.

## Built
- `backend/`: pnpm package with `@qorechain/pqc`, `@qorechain/sdk`, viem, Drizzle-ready.
  - Shared digest module (`src/lib/digest.js`) with TS and Solidity parity proven by FFI test.
  - Encrypted ML-DSA-87 key files, keygen, PoP registration, EVM windows, fund, lens, sign, veto.
  - `src/drill.ts` runs the on-chain attack matrix and writes evidence JSON.
- `contracts/`: Foundry project, 67 tests passing, real ML-DSA-87 signatures through FFI. Coverage 97.28% lines on JanusGate, 100% on QorePQC.
- Diana deployment with all demo contracts, 5 EVM windows, 10,000 jUSD in the vault, and a completed attack drill.
- `web/`: Next.js 16 app built to DESIGN.md and deployed at https://januslabs.vercel.app. Landing page, attack drill with a visual replay, Janus Lens and Janus Watch pages, read API route handlers, real audited-deployment data, mobile menu, compact sticky nav with read progress, sticky CTA, conditions carousel, intent bottom sheet with no sign action. Lenis smooth scroll, IntersectionObserver reveals and a branded scrollbar. The /watch page lists indexed operations, the unreviewed-bytecode alerts, reviewed builds and per-operation verification traces. The /drill page has a no-wallet live challenge: a fresh drain proposal against V2, with read-only execute, forged-key and direct-proxy simulations. Lint, typecheck and build pass. Production API reads Diana live and the Neon index.

## Deployed on Diana (audited source, commit ec0aec3)
- Gate `0x1cEc24a6F662f67dF8c1D762Bb8311343CD447c3` (qor1rnkzffhkvtm8m7xp6a3thqc3xs7dg37rz83ey3)
- Proxy `0x4EDd5b27B8E09633bE06AA096C3bFF7a2efc082A` (qor1fmw4kfacuztr80sx4gykcwll0gh0czp2pdqrm6), now on V2
- Implementation V1 `0x770D9237C83Cfc19ee8aC3559E51c978721447bb`
- Legit V2 `0x76976e32eAbe6F27CdbC9D370E50b9343B6c9621`
- Drain `0x879Ae0980Afa9DFECb19B246B6683CAC4a3DC839`
- Multisig `0x1B9D71705eb75e55a4087E4a0Ff93e086300DC59`
- Demo token `0x65b3eb0B5C304fd98fDd5bB80B5dbF76E3918A05`
- Legit opId `0xe713a63f...5324f` executed, reviewHash `0xa8bc87b4...7a26ba`. Drain opId `0x329407bf...6d2a` vetoed.
- Old pre-audit deployment kept as history in contracts/deployments/diana-v0-preaudit.json.

## Decided
- Product: JanusLabs, Post-Quantum dApp. Bytecode-bound ML-DSA-87 guardian approval for upgrades.
- The gate pins hashes passed at deployment; every use loads the key from `pqcKeyStatus` and checks the pin. This avoids a precompile call in the constructor so Forge can deploy.
- `addProxy` is permissionless for proxies whose EIP-1967 admin is the gate.
- Demo multisig is a 2-of-3 stand-in, labelled as such. Owners: proposer, deployer, ops. Attacker compromises proposer + ops.
- The attack drill runs before the legit upgrade so the legit reviewHash can bind the final commit and QCAI audit report.
- Backend first. Pause before frontend for DESIGN.md update. Done: DESIGN.md is filled in.
- Brand: blue-ink engraving on parchment (Janus Ink #1E36A8, Parchment #F6F1E4, Obsidian #0E101A, gold seam #C9A24A). Type is Newsreader, Geist Light and Geist Mono. Line-art buttons with corner drafting ticks, 0 radius, no shadows. Logo is a Janus double profile drawn as a gate with a gold seam. Full spec in DESIGN.md, art in design/.
- Mobile UX: menu sheet, compact sticky nav with read progress, sticky CTA bar after the hero, swipe carousel for the four conditions, intent bottom sheet with no sign action (signing stays offline in Janus Lens).

## Status table
| Item | Implemented | Local tests | On Diana | Documented |
|---|---|---|---|---|
| Phase 0 pqcVerify spike | yes | n/a | yes, eth_call | diana.md |
| Contracts | yes | 63 passing | yes | contracts/README |
| Guardian tooling | yes | digest parity | yes, registrations and windows | diana.md |
| Diana drill | yes | n/a | yes, 7 txs on audited deploy | diana.md |
| Legit upgrade + review receipt | yes | yes | yes, executed | diana.md, diana-lifecycle.json |
| QCAI stages | Gate S1+S2, Proxy S1, all 85 | n/a | n/a | docs/AUDIT.md |
| Watch + API | yes, /watch UI | typecheck | indexed new gate | diana.md, README |
| Design system | yes | n/a | n/a | DESIGN.md, design/, Figma |
| Video storyboard | yes | n/a | n/a | docs/submission/storyboard.md |
| Frontend | yes | lint, typecheck, build | yes, Vercel | web/README.md, README |
| Live challenge | yes | API tested | yes, fresh proposal | README, diana.md |
