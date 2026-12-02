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

## EVM authorisation windows

Funding and window opening are native-lane messages. The scoped window is the relayer's, narrowed to JanusGate. Contract creation was done under an unscoped deployer window before the scoped window was opened.

| Account | Scope | Window tx |
|---|---|---|
| Deployer | unscoped, 30 txs | `FA8908E52D2D8880B842884DD0599E21168E6711458B72D154FCBF21362EC7B3` |
| Relayer | `allowed_targets = [JanusGate]`, 20 txs | `C000DACCB4CF3C3A70CC8F12E59F9CD8CB8CA5E9491618B9A4AD8A4F27B8D39B` |
| Attacker | `allowed_targets = [JanusGate, JanusProxy]`, 20 txs | `4AABB87760ECA7986DAD721E785D94818FBB8B4625E0BB187CD854D93366AA13` |
| Proposer | `allowed_targets = [JanusDemoMultisig]`, 20 txs | `3B28C8357A7E9D3B9054622FB72FE97D03DC1867BEB95BFAA32B4EAB26992DAC` |
| Ops | `allowed_targets = [JanusDemoMultisig]`, 20 txs | `22FC793F74415B5345B9511010E71DBDBB4AD9CE6AC7001D207C917B2A52CBBA` |

Relayer window REST evidence:

```
GET /qorechain/pqc/v1/evm_window/qor1xyv8tqldjd2md2hrl78dmlxzyagv2qa6v6yqwr
{
  "found": true,
  "live": true,
  "max_txs": "20",
  "used_txs": "6",
  "remaining_blocks": "2322",
  "allowed_targets": ["0x97cdc05b497a5b65dcf23314680e4b7023b3d2bc"]
}
```

The relayer sent the guardian approvals, the veto and the execute attempts through this scoped window. Internal calls from JanusGate to the precompiles are not transaction targets and do not need to be listed.

## Deployment

| Contract | Address | Tx |
|---|---|---|
| JanusDemoMultisig (2-of-3) | `0x588aa3EE3e4e0B07856c5E37C4B25624fB8B3803` | `0x1031b7b0bdb1bb2549c11186e8bc3e2afdaf05e67d5c5f4090ff0cdfb87bcfa8` |
| JanusGate | `0x97Cdc05b497A5b65DCf23314680E4B7023b3d2BC` | `0x6b0ecf2079fc9e91ea90bf75e38ee95f34449e0ea3114376cb884df720bc84dc` |
| MockjUSD | `0xa9725b050E66F7c153CCbE1039c0EefE3Ac6e270` | `0x59687e2b8f5df60fcc0ea4abd1260d8cdd3e33f14eba4cdcd04d78846bd2a460` |
| LendingVaultV1 | `0x26907dFaeC5Fdc69bFca9b860707dE3c09da6921` | `0xefc365eb1c04a0a1befa870e6311dde394edb3c6dd87dc8eca835b82dffcd4b3` |
| JanusProxy | `0xFA5d64EEB1C1C688e7E3acA0716429383Af3d051` | `0xfa7c9db9243e5815711e9d6f7206ed42c6bb67d06cad5ab88cab18b8c47c4612` |
| Gate proxy registration | JanusProxy | `0x127f87480bf3ad7226c7ad7891f8112014e900867ba8a6cd5ebd8b902edd45b6` |
| LendingVaultV2 | `0x7f2DC241C4BB589e666f5aaDA35dCc7d86F707D7` | `0x0362b886209a34cff151cf0bd4062071864505d6744918b2f8e734ccf99040d0` |
| LendingVaultV2Drain | `0xbB073AE802A08f35828d29896601c139869d7a36` | `0x2cab52ac5c15531a4ff9c809dade072e22fd516029f281568aa23fa1fb5e581c` |

Demo liquidity: 10,000 jUSD deposited into the proxy.

- Approve: `0xe89b1024ccbd305a706e1e20bcc7b36ed88daf3ed7105788dacbe79248ee4892`
- Deposit: `0x0429f38ed0437c55b22f0d4d17c58a7522aae3d0900cdd2749f81d922f8476f2`

## Attack drill

Three drain intents were proposed while building and testing the drill. The canonical one is opId `0x635741bfee5a73741a3a1d7eba3cf8ab50df7fb76f0de1279ea913864d81bf53`, proposed by the compromised 2-of-3 multisig (owner A submitted, owner B approved, owner A executed). All three were vetoed and none executed. The attacker and relayer then attempted every path that should fail.

| Attempt | Expected | Observed | Tx |
|---|---|---|---|
| Compromised multisig proposes the drain implementation | Proposal accepted, no approval | `UpgradeProposed` | `0x7e3f53da81563dc2a188bac9a31fd60488f42be23e7b1e8040696328a26d3b18` |
| Classical-only execute, no PQ approval | `NotApproved` | `NotApproved` | `0x16a163fe6e7a684c3b04b42cad917594a1772732d9b3c0f72de781f41631e3fb` |
| Attacker's own valid ML-DSA-87 key signs the approval digest | `InvalidSignature` | `InvalidSignature` | `0x46beee4568900825f80134ab9538f32c8df8040c5c0c50a654f5de69d60f92c6` |
| Guardian signs a different intent, signature replayed on this one | `InvalidSignature` | `InvalidSignature` | `0xe3ac9628a47ed984d41ee8f00c7067a723590f1fa2c18eebd98c2c5a6b4ba11c` |
| Direct call to the proxy upgrade function | `NotAdmin` | `NotAdmin` | `0x35c91d3fb6b0634a492fa74a177556c65080370ffb1c52ac169ca42efaba488a` |
| Guardian vetoes the attack proposal | Veto accepted | `UpgradeVetoed` | `0xe2ef13d48a867f8fa1280eb7d887ca57870a10165c9d3b273c64ca705dbb1ed2` |
| Execute the vetoed proposal | `OpNotPending` | `OpNotPending` | `0xfb2850ab0bcb817977c213fab8dd156dba4d03b7e54448eb3e1a62c843d731ba` |

State before and after:

- Implementation: `0x26907dFaeC5Fdc69bFca9b860707dE3c09da6921` before and after.
- Proxy nonce: 0 before and after.
- Vault jUSD balance: 10,000 before and after.

The multisig itself is a 2-of-3 stand-in, not Safe. It shows a full classical threshold compromise. The gate refused every path without a valid, exact guardian approval.

## Legitimate lifecycle

Pending the QCAI audit. The legitimate upgrade will bind the final reviewed commit and the audit report hash in `reviewHash`, then run propose, approve, delay and execute. This section will be updated with the real tx hashes before submission.

## Reproduce

- Contracts and tests: `contracts/README.md`.
- Phase 0 spike: `cd backend && node scripts/phase0-spike.mjs` with `.env.local` loaded.
- Attack drill: `cd backend && pnpm drill`.
- Raw drill JSON: `docs/evidence/diana-attacks.json`.
