# Project page copy

Initial fields for https://build.qorechain.io/projects/new. Update the video, cover and audit links before the deadline.

## Name

JanusLabs

## Tagline

Quantum-safe approval for every smart-contract upgrade.

## Category

Post-Quantum dApp

## Description

Smart-contract upgrades are the most dangerous action in DeFi. Whoever can replace a proxy's implementation can rewrite every rule, including who gets paid. Radiant Capital and Bybit both lost funds to malicious upgrades signed by legitimate key holders. The cryptography held. The approval process failed.

JanusLabs adds an independent ML-DSA-87 guardian to the only path that can upgrade a protected proxy. The protocol's existing multisig still proposes the upgrade. A public delay still runs. But nothing executes until a separately held post-quantum key signs the exact intent: both implementations, both code hashes, the init data hash, the nonce, the chain and the gate. Janus Lens rebuilds that intent from chain, checks the deployed bytecode and shows the guardian what they are signing. If anything changes between approval and execution, the approval dies.

The demo on QoreChain Diana shows a compromised 2-of-3 multisig proposing a drain implementation. Every execution path is refused, the implementation never changes and the vault keeps its balance. The live site also has a no-wallet live challenge: a fresh drain proposal against the current V2 proxy, with three read-only calls that return NotApproved, InvalidSignature and NotAdmin. Then the real upgrade runs: the multisig proposes, Janus Lens verifies the bytecode against the compiled build and the review receipt, the guardian signs offline, an early execute is refused, and after the delay the vault moves to V2 with its 10,000 jUSD intact. The execution event records a review hash that binds the audited git commit and the QCAI report. The same gate also supports guardian veto, key rotation and lost-key recovery, all PQ-signed and delayed.

## How it's made

Solidity 0.8.28 and Foundry for JanusGate, an EIP-1967 JanusProxy, a demo lending vault and a 2-of-3 stand-in multisig. JanusGate calls QoreChain's `pqcVerify` and `pqcKeyStatus` precompiles with low-level staticcalls and fails closed on empty return data. The guardian key is loaded from the registry, checked against a pinned hash, and required to be registered, algorithm 1 and possession-proven.

TypeScript backend with viem, `@qorechain/pqc`, `@qorechain/sdk`, Drizzle and Neon. The `janus` CLI generates an encrypted random ML-DSA-87 guardian key, registers it with proof of possession, opens scoped EVM windows, rebuilds intents in Janus Lens, and signs or vetoes offline. Janus Watch indexes gate events into Neon and alerts when a proposed code hash matches no reviewed build. A read API serves the frontend.

The frontend is Next.js 16 on Vercel. It renders the live gate state from Diana and the Neon index, so the intent card and the drill rows carry the real audited deployment addresses and transaction hashes rather than placeholders. It is deployed at https://januslabs.vercel.app.

67 Foundry tests use real ML-DSA-87 signatures generated through FFI. The deployed JanusGate is the exact source audited in QCAI Stage 2, checked byte for byte apart from constructor immutables. The Diana drill records real reverted transactions for the classical-only path, a foreign key, an altered intent and a direct proxy upgrade, and the legitimate lifecycle records every step from proposal to execution. Every claim is backed by a test or a Diana transaction hash in docs/evidence/diana.md, and every QCAI finding is mapped in docs/AUDIT.md.

## Repository

https://github.com/Devendurance/januslabs

## Live demo

https://januslabs.vercel.app

## Testnet addresses

- Guardian: `qor1ulua0ncfne8qmgz6xl0kux86ea85fjg3ehgrd7`
- Deployer: `qor1pyqqmt7zg5za8xsmvm7jyjcka7pcu2unqefalg`
- Relayer with the scoped window: `qor1xyv8tqldjd2md2hrl78dmlxzyagv2qa6v6yqwr`
- JanusGate: `qor1rnkzffhkvtm8m7xp6a3thqc3xs7dg37rz83ey3` (0x1cEc24a6F662f67dF8c1D762Bb8311343CD447c3)
- JanusProxy: `qor1fmw4kfacuztr80sx4gykcwll0gh0czp2pdqrm6` (0x4EDd5b27B8E09633bE06AA096C3bFF7a2efc082A)

## Kits to tick

- `@qorechain/pqc`
- `@qorechain/sdk`
- `@qorechain/evm`
- `create-qorechain-dapp` (the Foundry template was inspected and its layout adopted)
- QoreChain precompiles: `pqcVerify`, `pqcKeyStatus`
- Scoped EVM authorisation window
- QCAI audit, two stages on JanusGate plus JanusProxy Stage 1

Tick only what is in the repository. Do not claim mainnet precompile support.

## Ship Weeks

First contract with a PQC check: the badge was earned with the first deployment's gate tx `0x6b0ecf2079fc9e91ea90bf75e38ee95f34449e0ea3114376cb884df720bc84dc`. The current audited gate was deployed in `0x1efe42f87dc92323a5bd13fe933179700b86fc52bd3bfe9200f5ab8e0883cb89`.

## Submission fields later

- Cover image: `docs/submission/cover.png` (1440x810, 16:9).
- Video: under 3 minutes, show the attack failing and the legitimate upgrade succeeding with real tx links. Shot list and narration: `docs/submission/video-script.md`.
- QCAI Stage 1 and Stage 2 PDFs: `docs/audit/`.
- Install the QoreChain Build GitHub App on the repository.
- Tick the AI-native option. The build used an AI coding agent; the human set the direction, design and audit. See AI_USAGE.md.
