# JanusLabs TRD

Technical requirements for the backend build. Read PRD.md for the why and architecture.md for the component map. Items marked "builder's call" can be decided during implementation without asking.

## Network

| Item | Value |
|---|---|
| Native chain ID | `qorechain-diana` |
| EVM chain ID | `9800` |
| EVM RPC | `https://evm-testnet.qore.host` (cross-check: `https://evm-testnet-2.qore.host`) |
| REST | `https://api-testnet.qore.host` |
| Explorer | `https://explore.qore.network` |
| Faucet | `https://dashboard.qorechain.io/faucet` (one claim per 24h) |
| pqcVerify | `0x0000000000000000000000000000000000000a01` |
| pqcKeyStatus | `0x0000000000000000000000000000000000000a02` |

Precompiles are active on Diana only. Write the addresses in lowercase.

## Stack

- Contracts: Foundry (forge 1.x installed at `~/.foundry/bin`), Solidity 0.8.x with a pinned version. OpenZeppelin contracts allowed for ERC-20 and storage slot helpers, credited in README.
- Backend: TypeScript on Node 20+, pnpm. viem for EVM, `@qorechain/pqc` for ML-DSA-87, `@qorechain/sdk` for key registration and EVM windows, Drizzle ORM with Neon Postgres (`@neondatabase/serverless`), commander or similar for the CLI (builder's call).
- Starter: run `npx create-qorechain-dapp` in a scratch folder and inspect the EVM Solidity template. Adopt it as the base for `contracts/` if it's Foundry and doesn't fight this design. Either way record what was used in README, because the platform checks starter usage.
- Database: Neon via the Vercel marketplace integration, env var `DATABASE_URL`. Migrations with `db:generate` then `db:migrate`. Never `drizzle push`.

## Precompile wrappers

```solidity
interface IQorePQC {
    function pqcVerify(bytes calldata pubkey, bytes calldata signature, bytes calldata message)
        external view returns (bool valid);
    function pqcKeyStatus(address account)
        external view returns (bool registered, uint8 algorithmId, bytes memory pubkey, bool possessionProven);
}
```

- Call both with low-level `staticcall`. Revert `PrecompileUnavailable()` if the call fails or returns fewer bytes than the minimum ABI size: 32 for pqcVerify, 128 for pqcKeyStatus.
- Require `registered`, `algorithmId == 1`, `possessionProven` and `pubkey.length == 2592`.
- Require `signature.length == 4627` before calling pqcVerify.
- Never send value to the precompiles.

## Upgrade intent and digest

```solidity
struct UpgradeIntent {
    address proxy;
    uint8   opType;        // 1 = UPGRADE, 2 = UPGRADE_AND_CALL
    address fromImpl;
    bytes32 fromCodehash;
    address toImpl;
    bytes32 toCodehash;
    bytes32 initDataHash;  // keccak256(initData), keccak256("") when empty
    bytes32 reviewHash;    // keccak256(gitCommit || auditReportSha256), see below
    uint64  nonce;         // per-proxy, must equal gate.nonces(proxy)
    uint64  expiry;        // unix seconds
}
```

- `opId = keccak256(abi.encode(intent))`.
- Digest: `keccak256(abi.encode(DOMAIN_TAG, block.chainid, address(gate), guardianEpoch, OP_UPGRADE_APPROVE, opId))` with `DOMAIN_TAG = keccak256("JANUSLABS_UPGRADE_V1")`. Veto, rotation and recovery use their own action constants so a signature for one action can't be replayed as another.
- Message signed by the guardian and passed to pqcVerify: `bytes.concat(bytes("janus-v1:"), digest)`, 41 bytes. The guardian signs these raw bytes with `@qorechain/pqc` `mldsa.sign`. QoreX `signArbitrary` isn't used for the guardian, because it adds the `qorechain-msg-v1|` prefix and the guardian key is offline anyway.
- Phase 0 must confirm on Diana that a signature over these exact bytes from a random @qorechain/pqc key verifies through the precompile. If pqcVerify turns out to expect a context string or a prehash, change the format here and in Lens, and record why.
- `reviewHash`: Lens computes it as `keccak256(abi.encodePacked(gitCommitSha1Bytes20, auditReportSha256))`. Builder's call on the exact encoding, but it must be documented and reproducible.

## JanusGate behaviour

- `propose(UpgradeIntent)` only from `proposer`. Checks: proxy is registered with the gate, `fromImpl` equals the proxy's current implementation, `extcodehash(fromImpl) == fromCodehash`, `extcodehash(toImpl) == toCodehash`, `toImpl` has code, nonce is current, expiry is in the future and within `maxTtl`. Stores the op with `eta = block.timestamp + upgradeDelay`. Emits `UpgradeProposed`.
- `approve(opId, signature)` from anyone. Loads the guardian key via pqcKeyStatus, checks the pin, verifies the signature over the current-epoch digest, records `approvedEpoch`. Emits `UpgradeApproved`. Rejects already-approved, cancelled, executed or expired ops.
- `execute(opId)` from anyone (builder's call: restrict to proposer if the multisig demo reads better). Requires approval in the current epoch, `block.timestamp >= eta`, not expired. Re-checks the current implementation, both code hashes and `initDataHash` against the supplied init data. Bumps the proxy nonce, calls `proxy.upgradeToAndCall`. Emits `UpgradeExecuted(opId, proxy, fromImpl, toImpl, toCodehash, reviewHash)`.
- `cancel(opId)` from the proposer, or `veto(opId, signature)` with a guardian PQ signature over the veto action. Emits `UpgradeCancelled` or `UpgradeVetoed`.
- `proposeRotation`, `executeRotation`, `proposeRecovery`, `executeRecovery`, `cancelRecovery` as described in architecture.md. Every rotation bumps `guardianEpoch` and stores the new pinned key hash. The pin is read from pqcKeyStatus at rotation time and must match the hash in the signed intent.
- Config changes (delay, maxTtl, proposer, adding a proxy) go through the same PQ-approved path or are fixed at deployment. Builder's call which, but no classical-only path may weaken the gate.
- Custom errors for every rejection so tests and the drill can assert the exact reason.

## Delays

- Demo values on Diana: upgrade delay 120 seconds, rotation delay 180 seconds, recovery delay 300 seconds, maxTtl 1 day. Production guidance in README: 48 hours, 72 hours, 7 days.

## Foundry test matrix

Local tests mock the precompiles with `vm.etch`. The mock verifier accepts only (pubkey, sig, message) triples that the test generated with real ML-DSA-87 through FFI to a Node helper, so the mock can't be fooled by a made-up signature. Real precompile behaviour is proven on Diana, not locally. Say this in README.

Required cases, each asserting the custom error and that proxy state is unchanged:

1. Legitimate upgrade: propose, approve, wait, execute. Implementation changes, event has reviewHash.
2. Classical-only: multisig proposes and executes with no PQ approval. `NotApproved`.
3. Foreign key: attacker signs with their own valid ML-DSA key. Rejected because the key comes from the registry.
4. Guardian not registered. Rejected.
5. Registered without proof of possession. Rejected.
6. Wrong algorithm ID. Rejected.
7. Wrong pubkey or signature length. Rejected.
8. Invalid signature bytes. Rejected.
9. Altered toImpl. Rejected at propose or execute.
10. Altered toCodehash, and the swap case where the code at toImpl differs at execution from the approved hash. Rejected.
11. Altered fromImpl or fromCodehash, including the proxy being upgraded by another op first. Rejected at execute.
12. Altered initData. Rejected.
13. Wrong chain ID and wrong gate address in the signed digest. Rejected.
14. Replay: approve the same op twice, execute twice, reuse a signature for another opId, reuse an approval signature as a veto. Rejected.
15. Nonce reuse after execution. Rejected.
16. Expired op, and expiry beyond maxTtl. Rejected.
17. Delay not elapsed. Rejected.
18. Precompile missing or returning `0x`. `PrecompileUnavailable`.
19. Direct proxy upgrade from attacker, multisig or proposer. Rejected. Implementation has no upgrade function.
20. Rotation bumps the epoch, so old approvals stop counting and queued ops need re-approval.
21. Registry drift: the registry key changes without a JanusLabs rotation. `GuardianKeyDrift`.
22. Recovery: the recovery guardian replaces a lost guardian after the delay, the current guardian can cancel, and the proposer alone can't recover.
23. Guardian veto stops a queued op.
24. Rejected attempts leave vault balances and the implementation unchanged.

Add fuzz tests on intent fields (any single-field change invalidates the approval) and an invariant that the proxy implementation only changes through `execute`. Target 100% line coverage on JanusGate and QorePQC.

## Diana evidence (real txs, recorded in docs/evidence/diana.md)

- Deploy txs for every contract, addresses in qor1 and 0x form.
- Guardian account key registration with PoP, plus the REST check showing `possession_proven`.
- Scoped EVM window open tx for the proposer or relayer account with `allowed_targets = [JanusGate]`, plus the REST query.
- The drill: at least classical-only execute, foreign-key approve, altered-hash approve and direct proxy upgrade, each a reverted tx with its hash. Then the legitimate propose, approve and execute.
- Implementation slot and vault balances read before and after.

## Backend requirements

- Secrets come from env vars or encrypted key files outside the repo. `.env.example` lists names only: `DATABASE_URL`, `DIANA_EVM_RPC`, `DIANA_REST`, `DEPLOYER_KEY_FILE`, `PROPOSER_KEY_FILE`, `GUARDIAN_KEY_DIR`, `JANUS_GATE_ADDRESS` and similar.
- Lens must work fully offline for signing, given an op exported as JSON, so the guardian machine can stay air-gapped. Reading chain data is a separate online step.
- The indexer must be restart-safe: store the last processed block and process idempotently.
- Lint and typecheck must pass. Unit tests with vitest for digest computation, which must match Solidity byte for byte, and for Lens comparisons.

## Audit and docs deliverables

- QCAI Stage 1 and Stage 2 with the Ethereum (EVM/Solidity) setting. PDFs in `docs/audit/`, mapping in `docs/AUDIT.md`.
- `docs/threat-model.md`, README, `AI_USAGE.md`, MIT LICENSE.
