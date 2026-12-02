# JanusLabs

Quantum-safe approval for every smart-contract upgrade.

Live demo: https://januslabs.vercel.app

Project page: https://build.qorechain.io/p/januslabs

JanusLabs puts an independent ML-DSA-87 guardian in the only path that can upgrade a protected proxy. The protocol's existing multisig still proposes the change. A public delay still runs. Nothing executes until a separately held post-quantum key signs the exact intent, and the chain still matches what that key approved.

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

## The demo on QoreChain Diana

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

The attack drill gives two of the three multisig keys to the attacker. They propose `LendingVaultV2Drain`, then try every path around the guardian. Each row below is a real Diana transaction.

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

Full hashes, qor1 addresses, registration transactions and window records are in [docs/evidence/diana.md](docs/evidence/diana.md). The live watch page at https://januslabs.vercel.app/watch shows the index, the unreviewed-bytecode alert and the operation trace straight from Neon.

## QoreChain features used

- `pqcVerify` at `0x0000000000000000000000000000000000000a01` and `pqcKeyStatus` at `0x0000000000000000000000000000000000000a02`, called with low-level staticcalls. Both fail closed on a failed call or short return data.
- Registered guardian and recovery guardian ML-DSA-87 keys with proof of possession. The guardian key is random, not derived from a classical mnemonic, and encrypted at rest outside the repository.
- A scoped EVM authorisation window for the relayer with `allowed_targets = [JanusGate]`.
- `@qorechain/pqc` for ML-DSA-87 key generation, signing and verification. `@qorechain/sdk` and `@qorechain/evm` for proof-of-possession registration, hybrid signing and EVM windows.
- QCAI Contract Auditor, two stages on JanusGate and Stage 1 on JanusProxy.
- The `create-qorechain-dapp` Foundry template was inspected and its project layout and EVM window helper informed the build. The contracts are original.

## Repository

```
contracts/          Foundry project: gate, proxy, demo vaults, multisig, tests, deploy script
backend/            TypeScript CLI (janus + Lens), Watch indexer, Drizzle schema, read API
web/                Next.js frontend, deployed on Vercel
docs/               evidence, audit, threat model, project page copy
agent-state/        session state, decisions and gotchas
```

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

## Tests and audit

- 67 Foundry tests, including the full TRD attack matrix, rotation, recovery, veto, proxy bypass and a reentrancy test. Local tests use real ML-DSA-87 signatures generated through FFI. The local precompile mocks only allow exact signature triples produced that way.
- 97.28% line coverage on JanusGate and 100% on QorePQC at the Stage 1 commit. The current suite adds the reentrancy and nonce tests.
- Digest parity between the TypeScript module and Solidity is proved by a Foundry FFI test.
- Backend digest and key-file tests with vitest.
- QCAI Stage 1 and Stage 2 on JanusGate, and Stage 1 on JanusProxy, all 85/100 Medium. Every finding is fixed, covered by a regression test, or documented as a justified false positive in [docs/AUDIT.md](docs/AUDIT.md). The score did not improve between stages; the findings did get resolved.
- The deployed JanusGate runtime bytecode matches the audited source outside the constructor immutables. JanusProxy is byte for byte identical.

## Security model and honest limits

See [docs/threat-model.md](docs/threat-model.md) for the full threat model.

- If the guardian's ML-DSA-87 key is stolen or the guardian is coerced, JanusLabs stops adding protection for that guardian.
- If the guardian reviews malicious code and signs it, the gate executes it. JanusLabs makes the guardian's decision exact and binding. It cannot make the decision correct.
- A compromised classical authority can still propose upgrades. That is noisy but harmless. It can also cancel, which is a denial of service. The recovery guardian exists for that case.
- Only proxies whose EIP-1967 admin is JanusGate are covered. `addProxy` is permissionless for such proxies and grants no upgrade power.
- The demo multisig is a 2-of-3 stand-in for a Safe, not Safe itself. It has none of Safe's modules, guards or UI protections.
- The PQ precompiles are active on Diana testnet only. Do not claim mainnet support.
- The browser never signs. Guardian signing happens offline in Janus Lens.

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
