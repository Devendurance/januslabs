# Threat model

Scope: JanusGate, JanusProxy, the demo vaults and multisig, the guardian key custody model, the QoreChain registry, and the off-chain Lens and Watch tools. Diana testnet only. No mainnet claim.

## Assets

- The authority to change a protected proxy's implementation.
- User funds held by the proxy, 10,000 demo jUSD in the drill.
- The guardian's ML-DSA-87 private key.
- The integrity of the reviewed intent and the review receipt.
- Liveness: a legitimate upgrade must be executable after the delay.

## Adversaries and mitigations

### 1. A compromised classical authority

The attacker controls the multisig threshold or the proposer interface. They can propose a malicious implementation and call execute.

Mitigations: execution requires an approval from the guardian key, bound to the full intent and the current epoch. The guardian key is not in the multisig. The drill shows this path reverting `NotApproved`. The attacker can still propose, which is noisy, and can cancel, which is a denial of service.

Residual risk: the attacker can spam proposals and cancellations. They cannot change code without the guardian.

### 2. A tampered proposer UI

The signers see a benign transaction while the payload changes the implementation, as in Radiant and Bybit.

Mitigations: Janus Lens rebuilds the intent from chain on its own. It checks the current implementation, both code hashes, the compiled artifact, the init data hash and the review receipt before the guardian signs. The guardian signs the reconstructed intent, not the proposer's UI.

Residual risk: the guardian's machine and build toolchain must be trustworthy. A compromised Lens build could show the wrong card.

### 3. A malicious or mistaken guardian

The guardian reviews malicious code and signs it, or is tricked into signing.

Mitigations: the approval is exact. It cannot be widened or replayed onto another intent. Rotation and recovery are separate, delayed, PQ-signed actions. The veto path lets the guardian stop a queued upgrade.

Residual risk: JanusLabs makes the guardian's decision binding. It cannot make the decision correct.

### 4. Theft or coercion of the guardian key

The ML-DSA-87 key is extracted from the guardian machine, or the guardian is forced to sign.

Mitigations: the key is randomly generated, encrypted at rest outside the repository, and never derived from a classical mnemonic. It is separate from every classical admin key. Rotation and recovery exist for planned and lost-key cases.

Residual risk: a stolen or coerced key can approve a malicious upgrade for that guardian. This is an explicit limit.

### 5. Registry substitution

The key registered for the guardian account changes without a JanusLabs rotation, or an attacker supplies their own key to the gate.

Mitigations: the gate never accepts a caller-supplied key. It loads the key from `pqcKeyStatus`, requires registration, algorithm 1, a 2592-byte key and proof of possession, and compares `keccak256(pubkey)` to the pinned hash. A mismatch reverts `GuardianKeyDrift`.

Residual risk: a compromised registry that returns the pinned key with a valid signature from a stolen secret is indistinguishable from the real guardian. That is the key theft case.

### 6. Replay and cross-domain signatures

An approval is reused for another op, another chain, another gate or another action.

Mitigations: the digest binds the domain tag, chain ID, gate address, guardian epoch, action constant and the full intent hash. Approval, veto, rotation, recovery and recovery cancellation use different constants. Rotation bumps the epoch, so old approvals stop counting. Tests cover cross-op, cross-action, cross-chain and cross-gate reuse.

### 7. Reentrancy through init data

The new implementation's initializer calls back into the gate or the proxy during `upgradeToAndCall`.

Mitigations: `execute` sets `op.executed` and bumps the nonce before the external call. The proxy writes the new implementation before the init delegatecall. A re-entering init cannot execute the same op or chain another approved op. `test_ReentrantInitCannotDoubleExecuteOrChainAnotherOp` covers both attempts.

Residual risk: the init code is part of the approved intent. The guardian is expected to review it.

### 8. Precompile outage or malformed return data

The precompile is inactive, reverts, or returns `0x`. A naive wrapper might decode empty data as false or true.

Mitigations: `QorePQC` uses low-level staticcalls and checks both success and a minimum return length. It reverts `PrecompileUnavailable` on a failed or short call. Tests etch an empty precompile and assert the failure.

Residual risk: the gate cannot upgrade while the precompile is unavailable. That is fail-closed.

### 9. Denial of service and front-running

A proposer cancels a legitimate upgrade. A relayer withholds an approval. Gas spikes delay execution.

Mitigations: the proposer is the existing classical authority and already has cancel power. The guardian can veto. Anyone can relay an approval and anyone can execute after the delay, so no single relayer can block a valid upgrade. Expiry and nonce rules keep stale intents dead.

Residual risk: a malicious proposer can cancel repeatedly. Recovery and governance changes are outside this demo's scope.

### 10. Supply chain and demo components

The demo token, vault and multisig are not production contracts. OpenZeppelin is used for the token and initializer.

Mitigations: the demo is labelled as a demo. The multisig is a 2-of-3 stand-in, not Safe. The token has no value. The gate and proxy are the security-critical code and are covered by the audit and tests.

Residual risk: a real deployment needs a reviewed token, a real governance integration and an operational key ceremony.

## Out of scope

- Mainnet deployment. The PQ precompiles are Diana-only.
- Real Safe integration and Safe modules.
- A compromised guardian endpoint or a compromised build machine.
- A cryptographically relevant quantum computer breaking ML-DSA-87. That is the assumption the scheme is built on.
- Privacy of the proposal metadata. Upgrade intents are public on chain.
