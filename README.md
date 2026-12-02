<div align="center">

<img src="docs/screenshots/cover.jpg" alt="JanusLabs. Every upgrade faces both ways." width="860" />

<h1>JanusLabs</h1>

<p><em>Quantum-safe approval for every smart-contract upgrade.</em></p>

<p>
  <a href="https://build.qorechain.io/p/januslabs"><img src="https://build.qorechain.io/badge/januslabs.svg" alt="Built on QoreChain" height="20" /></a>
  <a href="https://januslabs.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-januslabs.vercel.app-1E36A8?style=flat-square&amp;labelColor=0E101A" alt="Live demo" height="20" /></a>
  <a href="docs/AUDIT.md"><img src="https://img.shields.io/badge/QCAI_Stage_1_%2B_2-85%2F100-C9A24A?style=flat-square&amp;labelColor=0E101A" alt="QCAI Stage 1 and 2" height="20" /></a>
  <a href="contracts/test"><img src="https://img.shields.io/badge/Tests-67_passing-1E36A8?style=flat-square&amp;labelColor=0E101A" alt="67 Foundry tests passing" height="20" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-4A4D5C?style=flat-square&amp;labelColor=0E101A" alt="MIT License" height="20" /></a>
</p>

<p>
  <a href="#the-problem">The problem</a> ·
  <a href="#how-the-gate-works">How it works</a> ·
  <a href="#the-demo-on-diana">The demo</a> ·
  <a href="#janus-watch">Watch</a> ·
  <a href="#janus-lens">Lens</a> ·
  <a href="#qorechain-features">QoreChain</a> ·
  <a href="#evidence">Evidence</a> ·
  <a href="#tests-and-audit">Tests and audit</a> ·
  <a href="#security-model-and-limits">Limits</a> ·
  <a href="#run-it">Run it</a> ·
  <a href="#gallery">Gallery</a>
</p>

</div>

---

JanusLabs puts an independent ML-DSA-87 guardian in the only path that can upgrade a protected proxy. The protocol's existing multisig still proposes the change. A public delay still runs. Nothing executes until a separately held post-quantum key signs the exact intent, and the chain still matches what that key approved.

| | |
|---|---|
| Live demo | https://januslabs.vercel.app |
| Janus Watch | https://januslabs.vercel.app/watch |
| Attack drill | https://januslabs.vercel.app/drill |
| Janus Lens | https://januslabs.vercel.app/lens |
| Project page | https://build.qorechain.io/p/januslabs |
| Evidence | [docs/evidence/diana.md](docs/evidence/diana.md) |
| Audit | [docs/AUDIT.md](docs/AUDIT.md) |

## The problem

A proxy upgrade can rewrite every rule of a protocol, including who gets paid on withdrawal. In both incidents below, the attacker did not break the cryptography. A valid classical threshold signed a malicious implementation change.

- Radiant Capital, October 2024, over $53M lost. At least 3 signers of a 3-of-11 multisig were compromised. The lending-pool implementation was upgraded while the Safe front end displayed legitimate transaction data. [Rekt](https://rekt.news/radiant-capital-rekt2/), [Sygnia](https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/).
- Bybit, February 2025, about $1.5B. Modified Safe{Wallet} JavaScript showed signers a normal transaction while the signed payload was a DELEGATECALL that, per Sygnia, effectively replaced the cold wallet's implementation. [FBI](https://www.ic3.gov/PSA/2025/PSA250226), [Sygnia](https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/).

Timelocks only delay. Governance vetoes only help if someone notices in time. JanusLabs adds a second, independent decision before the code can change.

## How the gate works

1. The existing classical authority proposes an upgrade intent. The intent names the proxy, the current implementation and its code hash, the new implementation and its code hash, the init calldata hash, a review receipt hash, the nonce and an expiry.
2. The intent waits for a public delay.
3. The guardian reviews the code with Janus Lens, an offline-first CLI. Lens rebuilds the intent from chain, checks the current implementation and the new bytecode hash, compares the reviewed build, recomputes the digest, and exports a signing file.
4. The guardian signs the 41-byte message `janus-v1:` plus the digest with a random ML-DSA-87 key. Any relayer can submit the signature.
5. The gate loads the guardian's registered public key from `pqcKeyStatus`, checks registration, algorithm 1, proof of possession and the pinned key hash, then verifies the signature with `pqcVerify`.
6. At execution the gate re-checks the proxy implementation, both code hashes, the init data hash, the nonce, the expiry and the guardian epoch. If anything moved, the approval is dead.

The digest binds the chain ID, the gate address, the guardian epoch and an action constant. Approval, veto, rotation, recovery and recovery cancellation all use different constants, so a signature for one action cannot be replayed as another. A rotation bumps the epoch, so every old approval stops counting.

Execution is permissionless after approval and the delay. That is deliberate: the authorization is the guardian signature bound to the exact intent, not the caller. Restricting `execute` to the proposer would add a liveness dependency without adding security. QCAI flagged this as a high finding and the reasoning is documented in [docs/AUDIT.md](docs/AUDIT.md).

<p align="center">
  <img src="docs/screenshots/operation-trace.jpg" alt="Janus Watch verification trace for the executed V1 to V2 upgrade" width="100%" />
</p>
<p align="center"><sub>The executed operation in Janus Watch. The registry check, the pqcVerify approval, the delay revert and the execution are real Diana records. The trace is read from the index, the chain and the evidence files.</sub></p>

## The demo on Diana

Chain ID 9800. Testnet only. The PQ precompiles are not on mainnet.

Audited deployment, from commit `ec0aec3`:

| Contract | Address |
|---|---|
| JanusGate | `0x1cEc24a6F662f67dF8c1D762Bb8311343CD447c3` |
| JanusProxy | `0x4EDd5b27B8E09633bE06AA096C3bFF7a2efc082A` |
| LendingVaultV1 | `0x770D9237C83Cfc19ee8aC3559E51c978721447bb` |
| LendingVaultV2 | `0x76976e32eAbe6F27CdbC9D370E50b9343B6c9621` |
| LendingVaultV2Drain | `0x879Ae0980Afa9DFECb19B246B6683CAC4a3DC839` |
| JanusDemoMultisig (2-of-3 stand-in) | `0x1B9D71705eb75e55a4087E4a0Ff93e086300DC59` |
| jUSD demo token | `0x65b3eb0B5C304fd98fDd5bB80B5dbF76E3918A05` |

The attack drill gives two of the three multisig keys to the attacker. They propose `LendingVaultV2Drain`, then try every path around the guardian.

The live challenge at `/drill` is a fresh proposal against the current V2 proxy, not a replay. A judge can press three buttons. Each one is a read-only `eth_call` against Diana. Execute returns `NotApproved`. A forged guardian signature returns `InvalidSignature`. A direct proxy upgrade returns `NotAdmin`. No wallet, no transaction, no keys. The recorded drill below it ran on V1 before the legitimate upgrade, and the replay walks those transactions one at a time.

<p align="center">
  <img src="docs/screenshots/live-attack.jpg" alt="Live no-wallet attack challenge on JanusLabs" width="100%" />
</p>
<p align="center"><sub>The live challenge. The fresh drain proposal is unapproved and unreviewed. The three read-only attempts on the current V2 proxy are refused.</sub></p>

<p align="center">
  <img src="docs/screenshots/drill-replay.jpg" alt="JanusLabs attack drill replay showing a refused classical-only execute" width="100%" />
</p>
<p align="center"><sub>The replay in progress. The classical-only execute is refused with NotApproved. The live read at the bottom shows the proxy is on V2 after the legitimate upgrade.</sub></p>

| Attempt | Result | Transaction |
|---|---|---|
| Compromised multisig proposes the drain implementation | `UpgradeProposed`, no approval | `0x43cf1ada466ec8c3b432a78852c195070d2a110f3ee7471d6af50aad6caf8fec` |
| Classical-only execute | reverted `NotApproved` | `0x6337b83806e7d68d6f70830bd99d29b6f52f1abb281f8b6c5b32a674acde5b94` |
| Attacker's own valid ML-DSA-87 key | reverted `InvalidSignature` | `0x2a077accbf323afada7bd60abdaff0307b67dcea431ca73b2d45d642e87b274b` |
| Guardian signs a different intent, signature replayed | reverted `InvalidSignature` | `0x136bace01b8f5f5c416aaef693d8958229750a46a1c400301f52e53eb5040dba` |
| Direct proxy upgrade | reverted `NotAdmin` | `0x6ffdaaf612551e6328f9bde91a17dc336e94a6a2f28005bfe0af8d7925de12db` |
| Guardian veto | `UpgradeVetoed` | `0x7ec5431627fddaf011d99bca95d82c049db2cbafc3430e858bc13ae60e092880` |
| Execute after veto | reverted `OpNotPending` | `0x6573f0a5633f921b70923ede43e8f1f9aeb956c054ae775f67afdcdaadd11a33` |

The implementation, the proxy nonce and the 10,000 jUSD vault balance were unchanged after the drill.

The legitimate lifecycle runs on the same gate. opId `0xe713a63f1b72b7b05e26c689206a8c11936e6f741d795dbd48c534f45845324f`.

- Proposal through the multisig: `0xd32823d0fa6ded6614425de9b6a5dab57819082ac6b32eb6dec4b16cec0c76a9`
- Offline guardian approval, submitted by the relayer: `0x60f19462c8d54b325ae65bb31681f098361810e3567de0e0384e85aebd409b61`
- Early execute before the 120 second delay: `0x05ab0ed2ddeb46ab5df67bf23542f75055238dbe1349f37282707677cf9428d6`, reverted `DelayNotElapsed`
- Execute after the delay: `0xd748892890d26cea2a4d644c67a482123d73a804dc9571f3659039d120cfac28`, `UpgradeExecuted`

The execution event carries `toCodehash 0xc80ed90429f69c48e407f94566166b0ba301a2b7165af4f185ddaa12ba12601b` and `reviewHash 0xa8bc87b4f7ab5136b40ec84a15e75572fd0b9ac4aa8ab65bc39c02f3bc7a26ba`. That review hash binds commit `ec0aec3eb64fb9a8a17c1f85418eb931f1b28b8c` and the QCAI Stage 2 report `docs/audit/qcai-stage2-janusgate.pdf` (SHA-256 `c104fcffec47238837e870e661630d9eb536b41d6af23bc4dc677aed895db273`).

Full hashes, qor1 addresses, registration transactions and window records are in [docs/evidence/diana.md](docs/evidence/diana.md).

## Janus Watch

Janus Watch follows JanusGate events, recomputes each proposed intent and checks whether the target code hash matches a reviewed build. It stores the index in Neon and exposes it through the Next.js API. The live page shows the three operations, the two unreviewed-bytecode alerts on the drain proposals, the two reviewed builds and the per-operation verification trace.

<p align="center">
  <img src="docs/screenshots/watch-desktop.jpg" alt="Janus Watch operations, alerts and reviewed builds" width="820" />
</p>
<p align="center"><sub>The live Watch page. The fresh challenge is pending and unreviewed, the earlier drain is vetoed and unreviewed, and the legitimate upgrade is executed and reviewed against commit ec0aec3 and the QCAI Stage 2 report.</sub></p>

The indexer is restart-safe: it stores the last processed block and processes events idempotently. The chain is the source of truth. Neon is a cache and an evidence log for the UI.

## Janus Lens

Lens is a command-line tool, not a web wallet. It reads the proposal from chain, checks the current implementation, both code hashes, the compiled artifact and the review receipt, and exports the intent for a machine that never goes online. The browser never signs.

<p align="center">
  <img src="docs/screenshots/lens-desktop.jpg" alt="Janus Lens page with the executed intent card and CLI instructions" width="100%" />
</p>
<p align="center"><sub>The Lens page shows the executed intent and the exact offline signing flow used for the Diana upgrade.</sub></p>

## Mobile

The site is designed at 390px, not squeezed into it. The menu is a full-screen parchment sheet with roman-numeral links. The conditions become a scroll-snap carousel with a pager. The Q-Day intent card opens a draggable bottom sheet with all seven fields and no sign action.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-menu.jpg" alt="Mobile menu sheet" width="240" /></td>
    <td align="center"><img src="docs/screenshots/mobile-conditions.jpg" alt="Mobile conditions carousel" width="240" /></td>
    <td align="center"><img src="docs/screenshots/mobile-intent.jpg" alt="Mobile intent bottom sheet" width="240" /></td>
  </tr>
  <tr>
    <td align="center"><sub>State A. Menu, current page in italic ink.</sub></td>
    <td align="center"><sub>State B. Compact nav, progress line, sticky CTA.</sub></td>
    <td align="center"><sub>State C. Intent sheet, seven fields, copy only.</sub></td>
  </tr>
</table>

## QoreChain features

- `pqcVerify` at `0x0000000000000000000000000000000000000a01` and `pqcKeyStatus` at `0x0000000000000000000000000000000000000a02`, called with low-level staticcalls. Both fail closed on a failed call or short return data.
- Registered guardian and recovery guardian ML-DSA-87 keys with proof of possession. The guardian key is random, not derived from a classical mnemonic, and encrypted at rest outside the repository.
- A scoped EVM authorisation window for the relayer with `allowed_targets = [JanusGate]`.
- `@qorechain/pqc` for ML-DSA-87 key generation, signing and verification. `@qorechain/sdk` and `@qorechain/evm` for proof-of-possession registration, hybrid signing and EVM windows.
- QCAI Contract Auditor, two stages on JanusGate and Stage 1 on JanusProxy.
- The `create-qorechain-dapp` Foundry template was inspected and its project layout and EVM window helper informed the build. The contracts are original.

## Evidence

| Item | Link |
|---|---|
| Diana evidence, every tx and qor1 address | [docs/evidence/diana.md](docs/evidence/diana.md) |
| Raw attack drill output | [docs/evidence/diana-attacks.json](docs/evidence/diana-attacks.json) |
| Raw legitimate lifecycle | [docs/evidence/diana-lifecycle.json](docs/evidence/diana-lifecycle.json) |
| Lens output for the legitimate upgrade | [docs/evidence/lens-legit-upgrade.txt](docs/evidence/lens-legit-upgrade.txt) |
| QCAI Stage 1 report | [docs/audit/qcai-stage1-janusgate.pdf](docs/audit/qcai-stage1-janusgate.pdf) |
| QCAI Stage 2 report | [docs/audit/qcai-stage2-janusgate.pdf](docs/audit/qcai-stage2-janusgate.pdf) |
| QCAI JanusProxy Stage 1 | [docs/audit/qcai-stage1-janusproxy.pdf](docs/audit/qcai-stage1-janusproxy.pdf) |
| Finding mapping | [docs/AUDIT.md](docs/AUDIT.md) |
| Threat model | [docs/threat-model.md](docs/threat-model.md) |

## Tests and audit

- 67 Foundry tests, including the full TRD attack matrix, rotation, recovery, veto, proxy bypass and a reentrancy test. Local tests use real ML-DSA-87 signatures generated through FFI. The local precompile mocks only allow exact signature triples produced that way.
- 97.28% line coverage on JanusGate and 100% on QorePQC at the Stage 1 commit. The current suite adds the reentrancy and nonce tests.
- Digest parity between the TypeScript module and Solidity is proved by a Foundry FFI test.
- Backend digest and key-file tests with vitest.
- QCAI Stage 1 and Stage 2 on JanusGate, and Stage 1 on JanusProxy, all 85/100 Medium. The score did not improve between stages. Every finding is fixed, covered by a regression test, or documented as a justified false positive in [docs/AUDIT.md](docs/AUDIT.md).
- The deployed JanusGate runtime bytecode matches the audited source outside the constructor immutables. JanusProxy is byte for byte identical.

## Security model and limits

- If the guardian's ML-DSA-87 key is stolen or the guardian is coerced, JanusLabs stops adding protection for that guardian.
- If the guardian reviews malicious code and signs it, the gate executes it. JanusLabs makes the guardian's decision exact and binding. It cannot make the decision correct.
- A compromised classical authority can still propose upgrades. That is noisy but harmless. It can also cancel, which is a denial of service. The recovery guardian exists for that case.
- Only proxies whose EIP-1967 admin is JanusGate are covered. `addProxy` is permissionless for such proxies and grants no upgrade power.
- The demo multisig is a 2-of-3 stand-in for a Safe, not Safe itself. It has none of Safe's modules, guards or UI protections.
- The PQ precompiles are active on Diana testnet only. Do not claim mainnet support.
- The browser never signs. Guardian signing happens offline in Janus Lens.

## Run it

Contracts:

```bash
cd contracts
forge install foundry-rs/forge-std --no-git
forge install OpenZeppelin/openzeppelin-contracts@v5.1.0 --no-git
pnpm install
forge test
```

Backend:

```bash
cd backend
pnpm install
pnpm typecheck
pnpm test
pnpm janus lens <opId> --gate <gate> --artifact ../contracts/out/LendingVaultV2.sol/LendingVaultV2.json
pnpm drill
```

The CLI needs the variables listed in `.env.example`, with key file paths and the Diana RPC. Secrets never go in the repository.

Frontend:

```bash
cd web
pnpm install
pnpm dev
```

Set `DATABASE_URL` for the read API. `DIANA_EVM_RPC` defaults to the public testnet endpoint. The live demo is at https://januslabs.vercel.app.

## Gallery

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/landing-desktop.jpg" alt="JanusLabs landing page at 1440" width="560" /></td>
    <td align="center"><img src="docs/screenshots/qday-intent.jpg" alt="Q-Day section with the real executed intent card and ASCII Janus" width="560" /></td>
  </tr>
  <tr>
    <td align="center"><sub>The landing page. Hero art, orbit, axis lines, nodes and the lifecycle ticker.</sub></td>
    <td align="center"><sub>The Q-Day intent card uses the real executed operation, not a placeholder.</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/operation-full.jpg" alt="Full Janus Watch operation page with intent, events and traces" width="560" /></td>
    <td align="center"><img src="docs/screenshots/mobile-hero.jpg" alt="JanusLabs mobile hero at 390" width="240" /></td>
  </tr>
  <tr>
    <td align="center"><sub>The full operation page: intent, events and verification traces.</sub></td>
    <td align="center"><sub>The mobile hero at 390px. The two-line headline and the three-step ticker.</sub></td>
  </tr>
</table>

## AI usage

The build used an AI coding agent for implementation, tests, deployment and documentation. The human set the product direction and design system, ran QCAI, and reviewed the result. The details are in [AI_USAGE.md](AI_USAGE.md).

## Incident sources

- Radiant Capital: https://rekt.news/radiant-capital-rekt2/ and https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/
- Bybit: https://www.ic3.gov/PSA/2025/PSA250226 and https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/

Only facts verified from those sources are used. The Radiant DPRK attribution is not used.

## License

MIT. See [LICENSE](LICENSE).

## Credits

OpenZeppelin Contracts 5.1.0 for the demo token and initializer. Newsreader, Geist and Geist Mono for the frontend type. The `create-qorechain-dapp` Foundry template for the project layout and the EVM window helper pattern. The JanusLabs design system and art are original to this project.
