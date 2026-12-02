# QCAI audit triage

Stage 1 ran on 2 December 2026 with the Ethereum (EVM/Solidity) setting.

- Contract: JanusGate, flattened source with QorePQC and both interfaces inlined.
- Report: `docs/audit/qcai-stage1-janusgate.pdf`.
- Security score: 85/100.
- Risk level: Medium.
- Quantum readiness: not scored for the EVM setting. This is expected and does not count against the project.

Stage 2 ran on the updated flattened source after the Stage 1 changes below. JanusProxy got its own Stage 1 report. Every report is in `docs/audit/`.

| Report | Score | Risk | Findings |
|---|---|---|---|
| `qcai-stage1-janusgate.pdf` | 85/100 | Medium | 4 |
| `qcai-stage2-janusgate.pdf` | 85/100 | Medium | 5 |
| `qcai-stage1-janusproxy.pdf` | 85/100 | Medium | 3 |

The QoreChain rules say Stage 2 follows triage of every Stage 1 finding and that zero findings isn't required. The score isn't fed into judging. Jurors read the reports and this file.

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

## Stage 2 result (JanusGate)

Score 85/100, Medium, 5 findings. The score stayed the same because QCAI raised two Stage 1 findings again, even though the Stage 2 source already contains the `NonceExhausted` checks and the comments explaining permissionless execution. QCAI reads pasted source without compiling or running it, and its line numbers don't match the flattened file. Line 290 is the constructor and line 295 is inside it, so each finding below is mapped to the function it describes.

| # | Severity | Finding | Disposition |
|---|---|---|---|
| S2-1 | High | Missing access control on critical functions (`execute`) | Repeat of finding 1. Justified false positive. |
| S2-2 | Medium | Potential reentrancy via external calls (`execute`) | New. Justified false positive, with a new regression test. |
| S2-3 | Medium | Potential overflow in nonce management | Repeat of finding 2. Already fixed in the audited source. |
| S2-4 | Low | Unbounded storage mapping growth (`_operations`) | New. Justified false positive. |
| S2-5 | Info | EIP-1967 compliance | Repeat of finding 4. Covered by `test_ProxyUsesEIP1967Slots`. |

### S2-1. Access control on execute

Same reasoning as finding 1. Execution is permissionless on purpose, and the code comment on `execute` in the audited source says so.

### S2-2. Reentrancy in execute

`execute` follows checks-effects-interactions. It sets `op.executed = true` and bumps the per-proxy nonce before its only external call, `proxy.upgradeToAndCall`. The proxy's implementation slot is also written before the init delegatecall runs. A re-entrant call can't execute the same op, because it's already marked executed. It can't execute another approved op either, because that op's `fromImpl` no longer matches the proxy. The init data itself is part of the guardian-approved intent, so it's reviewed code, not attacker input.

Evidence: `test_ReentrantInitCannotDoubleExecuteOrChainAnotherOp` in `contracts/test/JanusReentrancy.t.sol` upgrades to an implementation whose init function re-enters `execute` twice: once for the same op and once for a second fully approved op. The first attempt reverts `OpNotPending` and the second reverts `FromImplMismatch`. The nonce advances exactly once, and the second op stays dead afterwards.

No reentrancy guard was added. It would cost gas on every call and wouldn't block any path the tests leave open.

### S2-3. Nonce overflow

Already fixed before Stage 2. `NonceExhausted` checks sit in `execute`, `executeRotation` and `executeRecovery`, and `test_NonceExhaustedFailsClosed` covers them. QCAI flagged the line again without noting the check.

### S2-4. Unbounded storage mapping growth

`_operations` is a mapping keyed by `opId`. No function iterates over it, so its size can't make any call more expensive or hit a gas limit. Only the proposer can add entries, and the proposer pays for each one. Cleaning old entries would delete the on-chain audit trail that Janus Watch and the review receipts rely on, so it's kept on purpose.

### S2-5. EIP-1967

Acknowledged and covered by `test_ProxyUsesEIP1967Slots`.

## JanusProxy Stage 1

Score 85/100, Medium, 3 findings. JanusProxy is 80 lines and fully covered by the gate tests.

| # | Severity | Finding | Disposition |
|---|---|---|---|
| P-1 | High | Potential admin privilege escalation via fallback | Justified false positive. Already handled, covered by a test. |
| P-2 | Medium | Reentrancy risk in delegatecall (`upgradeToAndCall`, constructor) | Justified false positive, covered by the new reentrancy test. |
| P-3 | Low | Unbounded return handling in `_bubble` | Justified false positive. |

### P-1. Admin and the fallback

QCAI recommends stopping the admin from calling through the fallback. The fallback already does that: its first line reverts `NotAdmin` when `msg.sender` is the admin. This is the transparent-proxy pattern. The admin, JanusGate, can only call `upgradeToAndCall`, and everyone else can only reach the implementation. The admin is written once in the constructor and nothing can change it.

Evidence: `test_AdminCannotCallThroughProxy` and `test_DirectProxyUpgradeRejected` in `contracts/test/JanusGate.t.sol`.

### P-2. Delegatecall reentrancy

`upgradeToAndCall` only accepts calls from JanusGate. It writes the new implementation before the init delegatecall, and the gate has already marked the op executed. The constructor's delegatecall runs once, at deployment, with init data chosen by the deployer. `test_ReentrantInitCannotDoubleExecuteOrChainAnotherOp` drives a re-entering init through this exact path.

### P-3. Return data in `_bubble`

`_bubble` re-throws the revert data of a failed delegatecall. It has no loop. It's two assembly words, and the cost of large revert data is paid by the caller who triggered the revert. This is the standard OpenZeppelin `Address` bubbling pattern.

## Deployed bytecode and the audited source

The first Diana deployment, from commit `87da1a3`, predated the Stage 1 changes. After Stage 2, the contracts were redeployed from commit `ec0aec3`, which contains exactly the audited JanusGate source.

- JanusProxy runtime bytecode on Diana is identical to the `forge build` output.
- JanusGate runtime bytecode on Diana matches the `forge build` output on every byte outside the 480 bytes of immutable slots that the constructor fills in.

The attack drill and the legitimate upgrade were run on this deployment. The legitimate upgrade's `reviewHash` binds commit `ec0aec3` and the SHA-256 of `qcai-stage2-janusgate.pdf`, so the on-chain execution event points back at this audit. Addresses and tx hashes are in `docs/evidence/diana.md`.

## Changes after Stage 2

- Added `contracts/test/JanusReentrancy.t.sol` covering S2-2 and P-2.
- No contract source changes, so the Stage 2 report still describes the current JanusGate source exactly.

All 67 Foundry tests pass.
