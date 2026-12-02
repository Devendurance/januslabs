# JanusLabs contracts

Foundry project for the JanusLabs upgrade gate and the demo protocol it protects. Solidity 0.8.28, OpenZeppelin 5.1.0 for the demo token and initializer.

## What is here

| Path | Purpose |
|---|---|
| `src/JanusGate.sol` | The gate. Propose, PQ approve, delay, execute, cancel, veto, rotate, recover. |
| `src/JanusProxy.sol` | Minimal EIP-1967 proxy. Admin is fixed to the gate. |
| `src/libraries/QorePQC.sol` | Fail-closed wrappers for `pqcVerify` and `pqcKeyStatus`. |
| `src/demo/` | Lending vault V1, legitimate V2, attacker V2Drain, 2-of-3 stand-in multisig, demo jUSD. |
| `test/` | 61 tests, real ML-DSA-87 signatures generated through FFI. |
| `script/Deploy.s.sol` | Full Diana deployment, writes `deployments/diana.json`. |

The demo protocol is deliberately small. JanusLabs is the gate, not the lending logic.

## Setup

```bash
cd contracts
forge install foundry-rs/forge-std --no-git
forge install OpenZeppelin/openzeppelin-contracts@v5.1.0 --no-git
pnpm install
forge build
forge test
```

`ffi = true` is required because the tests ask a Node helper to produce real ML-DSA-87 signatures. The local precompile mocks accept only triples generated that way. They do not implement ML-DSA themselves.

## Coverage

```bash
forge coverage --report summary --skip script --ir-minimum
```

Last run: 97.28% lines, 91.97% statements, 70% branches on `JanusGate`; 100% lines on `QorePQC`. The uncovered gate lines are unreachable defensive branches and constructor guards.

## Deploying to Diana

Both guardian accounts must already have a registered ML-DSA-87 key with proof of possession. The gate pins their key hashes in the constructor.

```bash
forge script script/Deploy.s.sol \
  --rpc-url qorechain_testnet \
  --private-key "$(cat ~/.janus/keys/deployer.key)" \
  --broadcast
```

Environment names: `GUARDIAN_ADDRESS`, `RECOVERY_GUARDIAN_ADDRESS`, `MULTISIG_OWNER_A/B/C`, optional `DRAIN_ATTACKER_ADDRESS`, `JANUS_UPGRADE_DELAY`, `JANUS_ROTATION_DELAY`, `JANUS_RECOVERY_DELAY`, `JANUS_MAX_TTL`.

Precompiles are Diana-only: `pqcVerify` at `0x0000000000000000000000000000000000000a01`, `pqcKeyStatus` at `0x0000000000000000000000000000000000000a02`.

## Design notes

- The guardian public key is always loaded from `pqcKeyStatus(guardian)`. The gate never accepts a caller-supplied key.
- The pinned hash must match, and the registry entry must be registered, algorithm 1 and possession-proven with a 2592-byte key. A registry change without a JanusLabs rotation fails with `GuardianKeyDrift`.
- Approval, veto, rotation, recovery and recovery-cancel each sign a different action constant under the same domain. An approval cannot be replayed as a veto.
- The digest binds chain ID, gate address, guardian epoch and the full intent hash. Rotation bumps the epoch, so old approvals stop counting.
- Execution re-checks the proxy implementation, both code hashes, the init data hash, delay and expiry. Rejections leave the implementation and vault balances unchanged.
- `addProxy` is permissionless for proxies whose EIP-1967 admin is this gate. Registering a proxy grants no upgrade power. Every upgrade still needs the full lifecycle.
- The gate is not upgradeable and owns no funds.
