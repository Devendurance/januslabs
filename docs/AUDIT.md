# QCAI audit triage

Stage 1 ran on 2 December 2026 with the Ethereum (EVM/Solidity) setting.

- Contract: JanusGate, flattened source with QorePQC and both interfaces inlined.
- Report: `docs/audit/qcai-stage1-janusgate.pdf`.
- Security score: 85/100.
- Risk level: Medium.
- Quantum readiness: not scored for the EVM setting. This is expected and does not count against the project.

Stage 2 is run after the changes below, on the updated flattened source. Its report will be saved alongside Stage 1.

## Findings

| # | Severity | Finding | Location | Disposition |
|---|---|---|---|---|
| 1 | High | Missing access control on critical functions | `execute` | Justified false positive |
| 2 | Medium | Potential overflow in nonce management | `nonces` | Fixed, with a regression test |
| 3 | Low | Potential race condition in rotation execution | `executeRotation` | Justified false positive |
| 4 | Info | Compliance with EIP-1967 | `addProxy` | Acknowledged, covered by a test |

## 1. Missing access control on execute

QCAI recommends restricting `execute` to an authorized caller. This is deliberate.

`execute` is permissionless. The authorization is the guardian's ML-DSA-87 approval, which binds the full intent, the guardian epoch, the chain and the gate address, plus the public delay and the state re-checks at execution. The caller only pays gas and submits bytes that cannot change the approved intent. Restricting the caller would add a liveness dependency, because a proposer that is offline or compromised could stop a legitimate upgrade from completing, without adding any security. A compromised proposer can already propose, which the PRD lists as noisy but harmless.

Evidence:

- `test_LegitimateUpgrade`: propose, approve, delay, execute.
- `test_AnyoneCanExecuteAfterApproval`: an unrelated keeper executes a valid upgrade.
- `test_ClassicalOnlyCompromiseIsRejected`: execute without approval reverts `NotApproved`.
- `test_DelayNotElapsedRejected`: execute before the delay reverts.
- `test_StaleOperationAfterAnotherUpgradeRejected`: execution re-checks the current implementation.
- `test_SignatureReusedForAnotherOpRejected`: an approval cannot move to another intent.
- `test_WrongChainIdDigestRejected`, `test_WrongGateAddressDigestRejected`: the signature is bound to chain and gate.

## 2. Potential overflow in nonce management

Fixed. `execute`, `executeRotation` and `executeRecovery` now revert with `NonceExhausted` before incrementing a `uint64` nonce at its maximum. Solidity 0.8 checked arithmetic already reverted on overflow, so this does not change behaviour. It makes the limit explicit and removes the ambiguity.

Evidence: `test_NonceExhaustedFailsClosed` sets the per-proxy nonce to `type(uint64).max`, proposes and approves a valid intent, then asserts execution reverts `NonceExhausted` and the implementation is unchanged.

A nonce can only reach that value after 2^64 successful upgrades of the same proxy, which is not reachable in practice.

## 3. Potential race condition in rotation execution

Justified false positive. `executeRotation` makes no call to untrusted code. The only external read is `_pinnedKey`, a `staticcall` to `pqcKeyStatus`, which cannot mutate state or reenter. The pending rotation is marked executed before the guardian state changes. The function is atomic, and a second call reverts with `NoPendingRotation`.

Evidence:

- `test_RotationBumpsEpochAndInvalidatesApprovals`: propose, delay, execute, epoch bump, old approvals invalid.
- `test_ExecuteRotationWithoutProposal`: no pending rotation reverts.
- `test_RotationToWrongKeyHashRejected`: the new key must match its pin.
- `test_RegistryDriftRejected`: a registry change without a rotation fails closed.

## 4. EIP-1967 compliance

Acknowledged. JanusProxy stores the implementation at `0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc` and the admin at `0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103`.

Evidence: `test_ProxyUsesEIP1967Slots` reads both slots directly, checks them before and after an upgrade, and confirms the admin stays fixed to JanusGate.

## Changes after Stage 1

- Added `NonceExhausted` and explicit nonce checks in `execute`, `executeRotation` and `executeRecovery`.
- Documented the permissionless execution model and the absence of an untrusted external call in `executeRotation`.
- Added regression tests for permissionless execution, nonce exhaustion and the EIP-1967 slots.
- Regenerated `docs/audit/JanusGate.sol` with `forge flatten`.

All 66 Foundry tests pass after the changes.

## Stage 2 result

Pending the Stage 2 run on the updated source. Add the score, risk level and any new findings here.
