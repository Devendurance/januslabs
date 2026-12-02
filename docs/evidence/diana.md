# Diana evidence

Real QoreChain Diana testnet transactions, 2 December 2026. Chain ID 9800. EVM RPC `https://evm-testnet.qore.host`, REST `https://api-testnet.qore.host`. Explorer `https://explore.qore.network`.

Local Foundry tests are separate. Nothing in this file is a mock transaction. Every hash below can be looked up on the explorer or through the REST endpoint.

## Phase 0: pqcVerify accepts the janus-v1 format

No transaction is needed for a read-only precompile call. `backend/scripts/phase0-spike.mjs` generated a random ML-DSA-87 key with `@qorechain/pqc` 0.2.3 and signed the 41-byte message `bytes("janus-v1:") + digest`.

- Plain `eth_call` to `0x0000000000000000000000000000000000000a01` returned `0x...01` (true).
- Flipping one message byte returned `0x...00` (false).
- `pqcKeyStatus` for an unregistered account returned `(false, 0, 0x, false)`.
- The SDK-derived qor1 forms match the addresses used here.

This proves the precompile accepts this exact signature scheme over raw bytes. It does not prove anything about mainnet. The precompiles are Diana-only.

## Accounts

| Role | qor1 | 0x |
|---|---|---|
| Deployer, multisig owner B | `qor1pyqqmt7zg5za8xsmvm7jyjcka7pcu2unqefalg` | `0x09000Dafc24505d39A1B66Fd224B16eF838E2B93` |
| Proposer, multisig owner A | `qor1jk50vmmwgsztfecc5mwdsa2hxf8tmu78qy7x59` | `0x95a8f66F6e4404b4E718A6DCD87557324EbdF3c7` |
| Guardian | `qor1ulua0ncfne8qmgz6xl0kux86ea85fjg3ehgrd7` | `0xe7F9D7cF099E4e0DA05A37DF6e18fACf4F44C911` |
| Recovery guardian | `qor1p6ckflgvnd45kftftg4yq70rqgndqwhs708huv` | `0x0eb164FD0c9B6b4B25695a2a4079E30226D03Af0` |
| Ops, multisig owner C | `qor15t97rx5jvg9quhfewjla474pvu4frzd5xzha05` | `0xA2cBE19a92620A0E5D3974bFdafAA1672A9189b4` |
| Relayer | `qor1xyv8tqldjd2md2hrl78dmlxzyagv2qa6v6yqwr` | `0x31187583ed9355B6aAE3ff8eDdFcc22750C503bA` |
| Attacker (drill only) | `qor1yqst0qmrclkj9939ht854galme9hlyvhsct2ft` | `0x2020B78363c7ed229625BACF4aa3BfDe4b7f9197` |

All keys are disposable testnet keys held outside the repository. The guardian and recovery guardian ML-DSA-87 keys are random, encrypted files under `~/.janus/guardian` and `~/.janus/keys/pqc`, never derived from a classical mnemonic.

## PQ key registrations with proof of possession

Each registration was the account's first outgoing transaction. The bootstrap message is classical-only, as QoreChain allows. The REST check afterwards reports `possession_proven: true` and algorithm `dilithium5` (id 1).

| Account | Registration tx |
|---|---|
| Deployer | `C436CB2EC80D6F1FCF1A209A70267D8948EC90E65C5C3C80DDF3BD4608400D19` |
| Guardian | `C527803A82D04ADA7C7CCB4ED3D9F6D494396F1DBE9F850A60963A9A4AD99800` |
| Proposer | `1935EF0FB0598350CF6B773C31957DA239330FDB1F47D5DABFBB96BC7EF7729C` |
| Recovery guardian | `A5B5FDE49DFA89E9B69A21F37F66782E6CB57446BD5F1F9F99BA8EEE94B776FE` |
| Ops | `87AB74FB14AF02157FBA95E7FA3495FE683B20104CEBD49CBCE40796923AB91B` |
| Relayer | `E82C0F5AFBCB21C1D8F4E5EF599CECE6AD37525113B863A117ABEC306C57698E` |
| Attacker | `9871004B230B18EAA16E511C9257511AE9052B554D5D603CC9B4916ED20F487A` |

Guardian registry evidence, redacted pubkey:

```
GET /qorechain/pqc/v1/account/qor1ulua0ncfne8qmgz6xl0kux86ea85fjg3ehgrd7
{
  "address": "qor1ulua0ncfne8qmgz6xl0kux86ea85fjg3ehgrd7",
  "algorithm_id": 1,
  "algorithm_name": "dilithium5",
  "key_type": "hybrid",
  "possession_proven": true
}
```

The gate pins `keccak256(pubkey)`:

- Guardian: `0x674dc56b41ecc570a1eb2f429d90b6b5b818b4352c215e4242d5bb9b13fc462f`
- Recovery guardian: `0x45ff983e79323ce354879f00b50f7130ac18ab18cb8b4256aa09e7647d2eabc9`

## Current deployment: the audited source

The contracts below were deployed at 14:06 UTC from commit `ec0aec3`, the exact JanusGate source audited in QCAI Stage 2. An earlier deployment from commit `87da1a3` predated the Stage 1 `NonceExhausted` checks. It's kept as history at the end of this file, and it isn't used by the demo or the project page.

Bytecode check:

- JanusProxy runtime bytecode on Diana is identical to the `forge build` output of the audited source.
- JanusGate runtime bytecode on Diana is identical to the `forge build` output, apart from the 480 bytes of immutable slots the constructor fills in (proposer, recovery guardian, delays, max TTL). Every other byte matches.

| Contract | Address | Tx |
|---|---|---|
| JanusDemoMultisig (2-of-3) | `0x1B9D71705eb75e55a4087E4a0Ff93e086300DC59` | `0x00bdd7c630c1ade4d66f02d9a7409c1f148833d6789269daeb09cad261187fd8` |
| JanusGate | `0x1cEc24a6F662f67dF8c1D762Bb8311343CD447c3` | `0x1efe42f87dc92323a5bd13fe933179700b86fc52bd3bfe9200f5ab8e0883cb89` |
| MockjUSD | `0x65b3eb0B5C304fd98fDd5bB80B5dbF76E3918A05` | `0x8f8c6146952cdb59bd0a2210c5166977e840db808d1fd446eb26990b1a1114c3` |
| LendingVaultV1 | `0x770D9237C83Cfc19ee8aC3559E51c978721447bb` | `0xb774c2a1a4146761a55a454381e46ba576b3b11ac57cf33e83621fe98ad65d0f` |
| JanusProxy | `0x4EDd5b27B8E09633bE06AA096C3bFF7a2efc082A` | `0xbab8590597d20406b98407eb441207753087a0b45887f769d85b67edd9855493` |
| Gate proxy registration | JanusProxy | `0xe964637cf8437263a97bb9d7c6265823312d238af608843e5888332ae674fcf4` |
| LendingVaultV2 | `0x76976e32eAbe6F27CdbC9D370E50b9343B6c9621` | `0xdbb06d005acab888fc790e8b7b2e96bcd430ae005a29f7bf1274e3ca05863acb` |
| LendingVaultV2Drain | `0x879Ae0980Afa9DFECb19B246B6683CAC4a3DC839` | `0x9b9e37db823c68548aac28210369aad3127633b94eb5e171c56a7d5da2865ae6` |

qor1 forms for the project page: JanusGate `qor1rnkzffhkvtm8m7xp6a3thqc3xs7dg37rz83ey3`, JanusProxy `qor1fmw4kfacuztr80sx4gykcwll0gh0czp2pdqrm6`, JanusDemoMultisig `qor1rwwhzuz7ka09tfqg0e9ql7f7pp3sphzec0rv07`. Each is the bech32 encoding of the same 20 bytes as the 0x address.

Demo liquidity, 10,000 jUSD deposited into the proxy:

- Approve: `0xe442f0c10656cdbbf63ebd7257181f70b0b1fe755d2bfe50396fde135ef575da`
- Deposit: `0x0c5bf6fed9e17b8ecc0cf02175df0a6c10339efc69c9dbe8e99e3614af8575a2`

## EVM authorisation windows

Window opening is a native-lane `MsgOpenEVMWindow`, hybrid signed with each account's registered ML-DSA-87 key. Contracts were deployed under the deployer's unscoped window before any scoped window existed, because a scoped window refuses contract creation.

| Account | Scope | Window tx |
|---|---|---|
| Deployer | unscoped, 40 txs | `DE53F35EE3B80958E226944D15A70A32BB6B71651DA1AFE74752447B1AF8C3AE` |
| Relayer | `allowed_targets = [JanusGate]`, 20 txs | `3A50E756030A0A4ECC70C32FBCBBDF22B069A3FDB630DBFEC504B5A1335BA0EA` |
| Attacker | `allowed_targets = [JanusGate, JanusProxy]`, 20 txs | `B7BEA1E729EBED6748DCE9EAB16725665CCDF07A5000091D4027F1D5150C6DD1` |
| Proposer | `allowed_targets = [JanusDemoMultisig]`, 20 txs | `DCB888E9EA725D0C6D4C1E719D21D5E08EAF9CF6812A3F0D4D412E33836AAA48` |

Relayer window REST evidence, taken right after opening:

```
GET /qorechain/pqc/v1/evm_window/qor1xyv8tqldjd2md2hrl78dmlxzyagv2qa6v6yqwr
{"found":true,"live":true,"max_txs":"20","used_txs":"0","allowed_targets":["0x1cec24a6f662f67df8c1d762bb8311343cd447c3"]}
```

The relayer sent the guardian approvals, the veto and every execute through this scoped window. Internal calls from JanusGate to the precompiles aren't transaction targets, so they aren't listed.

## Attack drill

A compromised 2-of-3 multisig (owner A submitted, owner B approved, owner A executed) proposes `LendingVaultV2Drain`. Drain opId `0x329407bfc0b2f0ef7d4949993748d8ce5edfe686d9a86ba94ad2e2fa98ba6d2a`. Raw output: `docs/evidence/diana-attacks.json`.

| Attempt | Expected | Observed | Tx |
|---|---|---|---|
| Compromised multisig proposes the drain implementation | Proposal accepted, no approval | `UpgradeProposed` | `0x43cf1ada466ec8c3b432a78852c195070d2a110f3ee7471d6af50aad6caf8fec` |
| Classical-only execute, no PQ approval | `NotApproved` | `NotApproved` | `0x6337b83806e7d68d6f70830bd99d29b6f52f1abb281f8b6c5b32a674acde5b94` |
| Attacker's own valid ML-DSA-87 key signs the approval digest | `InvalidSignature` | `InvalidSignature` | `0x2a077accbf323afada7bd60abdaff0307b67dcea431ca73b2d45d642e87b274b` |
| Guardian signs a different intent, signature replayed on this one | `InvalidSignature` | `InvalidSignature` | `0x136bace01b8f5f5c416aaef693d8958229750a46a1c400301f52e53eb5040dba` |
| Direct call to the proxy upgrade function | `NotAdmin` | `NotAdmin` | `0x6ffdaaf612551e6328f9bde91a17dc336e94a6a2f28005bfe0af8d7925de12db` |
| Guardian vetoes the attack proposal | Veto accepted | `UpgradeVetoed` | `0x7ec5431627fddaf011d99bca95d82c049db2cbafc3430e858bc13ae60e092880` |
| Execute the vetoed proposal | `OpNotPending` | `OpNotPending` | `0x6573f0a5633f921b70923ede43e8f1f9aeb956c054ae775f67afdcdaadd11a33` |

State before and after the drill: implementation `0x770D9237C83Cfc19ee8aC3559E51c978721447bb`, nonce 0, vault balance 10,000 jUSD, all unchanged.

The multisig is a 2-of-3 stand-in, not Safe. It shows a full classical threshold compromise. The gate refused every path without a valid, exact guardian approval.

## Live challenge on the current proxy

A fresh drain proposal from the compromised multisig is live against the current V2 proxy. It is unapproved and pending.

- opId `0x703af8e54b672d94d66c197518903da4527c2ed3313abc7014600ea27b13bce2`
- Proposal tx `0xbf195c52fa51533774c0ecae824bbef9bd200d0782a2814116e281fc7f7a813c`, block 11156870
- The three read-only `eth_call` checks on the live page return `NotApproved`, `InvalidSignature` and `NotAdmin`.

This is a real proposal and a real current-state read, not a mock. The calls send no transaction. The raw payload is in `web/src/data/live-attack.json`.

## Legitimate lifecycle with a review receipt

The real upgrade from `LendingVaultV1` to `LendingVaultV2`, with `initializeV2(50, treasury)` as init data. opId `0xe713a63f1b72b7b05e26c689206a8c11936e6f741d795dbd48c534f45845324f`. Raw output: `docs/evidence/diana-lifecycle.json`.

Review receipt: `reviewHash = keccak256(gitCommit || sha256(auditReport))` = `0xa8bc87b4f7ab5136b40ec84a15e75572fd0b9ac4aa8ab65bc39c02f3bc7a26ba`, binding commit `ec0aec3eb64fb9a8a17c1f85418eb931f1b28b8c` and `docs/audit/qcai-stage2-janusgate.pdf` (SHA-256 `c104fcffec47238837e870e661630d9eb536b41d6af23bc4dc677aed895db273`).

| Step | Tx | Result |
|---|---|---|
| Multisig owner A submits the propose call | `0xebb6e783be15a0b19da41e91070d429b8b4d16b27f0f110524eecb5abc6e5b83` | success |
| Multisig owner B approves | `0x81fe8a200ba6566701110ed9ac68db59e8ac3b8538a000be47f3aae9b0c126b0` | success |
| Multisig executes, gate emits `UpgradeProposed` | `0xd32823d0fa6ded6614425de9b6a5dab57819082ac6b32eb6dec4b16cec0c76a9` | success |
| Janus Lens rebuilds the intent from chain | none, read-only | no blockers, see `docs/evidence/lens-legit-upgrade.txt` |
| Guardian signs the exported intent offline, relayer submits `approve` | `0x60f19462c8d54b325ae65bb31681f098361810e3567de0e0384e85aebd409b61` | success |
| Execute before the 120 second delay | `0x05ab0ed2ddeb46ab5df67bf23542f75055238dbe1349f37282707677cf9428d6` | reverted `DelayNotElapsed` |
| Execute after the delay | `0xd748892890d26cea2a4d644c67a482123d73a804dc9571f3659039d120cfac28` | success, `UpgradeExecuted` |

Lens checked, before the guardian signed: the opId recomputes from the on-chain intent, the proxy admin is the gate, the current implementation and its code hash match `fromImpl`, the new implementation's on-chain code hash matches the compiled `LendingVaultV2` artifact, the review hash matches the commit and audit report, and the guardian's registered key is ML-DSA-87 with proof of possession and matches the gate's pin.

The `UpgradeExecuted` event in the execute tx carries `fromImpl`, `toImpl`, `toCodehash 0xc80ed904...12601b` and `reviewHash 0xa8bc87b4...7a26ba`.

State before and after: implementation `0x770D...47bb` to `0x7697...9621`, `version()` 1.0.0 to 2.0.0, nonce 0 to 1, vault balance 10,000 jUSD before and after.

## Janus Watch

The Neon index was rebuilt from block 11150530 for the new gate. It holds 2 operations (the vetoed drain and the executed upgrade), 6 events, 2 reviewed builds bound to commit `ec0aec3`, the 7 drill attempts and 1 alert. The alert flags the drain proposal's code hash as matching no reviewed build, which is the intended behaviour.

## Earlier deployment (history only)

At 12:40 UTC the same contracts were deployed from commit `87da1a3`, before the Stage 1 fix: gate `0x97Cdc05b497A5b65DCf23314680E4B7023b3d2BC`, proxy `0xFA5d64EEB1C1C688e7E3acA0716429383Af3d051`. The same drill ran there with the same results. Its records are in `contracts/deployments/diana-v0-preaudit.json` and `docs/evidence/diana-attacks-v0-preaudit.json`. It was replaced so that the deployed gate is the audited source.

## Reproduce

- Contracts and tests: `contracts/README.md`.
- Phase 0 spike: `cd backend && node scripts/phase0-spike.mjs` with `.env.local` loaded.
- Attack drill: `cd backend && pnpm drill`.
- Lens on the legitimate op: `cd backend && JANUS_GATE_ADDRESS=0x1cEc24a6F662f67dF8c1D762Bb8311343CD447c3 pnpm janus lens 0xe713a63f1b72b7b05e26c689206a8c11936e6f741d795dbd48c534f45845324f --artifact ../contracts/out/LendingVaultV2.sol/LendingVaultV2.json --review-commit ec0aec3eb64fb9a8a17c1f85418eb931f1b28b8c --review-audit c104fcffec47238837e870e661630d9eb536b41d6af23bc4dc677aed895db273`
