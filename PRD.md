# JanusLabs PRD

Status: approved for build planning, 2 December 2026. Category: QoreChain Build Before Q-Day, Post-Quantum dApp. Deadline 2 December 2026, 23:59 UTC.

## One line

JanusLabs makes every smart-contract upgrade prove two things before it can run: that the classical governance asked for it, and that an independently held ML-DSA-87 guardian approved the exact bytecode it reviewed.

## The customer

The CTO or security lead of an established EVM lending protocol. They run upgradeable proxies, a Safe-style multisig, a timelock and external audits, and they hold millions in user deposits. They've done the standard things right. Their remaining fear is that the authority trusted to change the protocol becomes the attacker's way in.

## The problem

The most dangerous action in DeFi is the upgrade. Whoever can replace a proxy's implementation can rewrite every rule, including who gets paid on withdrawal. Today that power sits behind classical signatures only.

Two real incidents show how that fails:

- Radiant Capital, October 2024, over $53M lost. Attackers compromised at least 3 signers of a 3-of-11 multisig, took ownership of the pool provider and upgraded the lending pool implementation. Radiant's post-mortem, as quoted by Sygnia, says the Safe front end "displayed legitimate transaction data while malicious transactions were signed and executed in the background." Sources: https://rekt.news/radiant-capital-rekt2/ and https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/
- Bybit, 21 February 2025, about $1.5B, attributed by the FBI to DPRK (https://www.ic3.gov/PSA/2025/PSA250226). Modified Safe{Wallet} JavaScript showed signers a normal transaction while the signed payload was a DELEGATECALL that, per Sygnia, effectively replaced the cold wallet's implementation with one that let the attacker sweep funds.

In both cases nobody broke the cryptography. A valid classical threshold signed a malicious implementation change because every signer trusted the same proposer interface. Timelocks only delay, and governance vetoes only help if someone notices and reacts in time. Quantum computers will make this worse, since a cryptographically relevant quantum computer can forge the classical signatures outright.

## What JanusLabs adds

JanusLabs sits in the only path that can upgrade a protected proxy. An upgrade executes only when all of these hold:

1. The protocol's existing classical authority (Safe, governance or timelock) proposed it. JanusLabs doesn't replace those.
2. The public delay has passed.
3. An independent guardian, whose ML-DSA-87 key was randomly generated and is held apart from every classical admin key, signed the exact upgrade intent. The contract loads that key from QoreChain's `pqcKeyStatus` registry, checks registration, algorithm and proof of possession, and verifies the signature with the `pqcVerify` precompile.
4. The chain still matches what the guardian approved, re-checked at execution: the proxy's current implementation and its code hash, the new implementation's code hash, the init calldata hash, the nonce, the expiry, the chain and the gate.

## Why this is different

Other entries in this category gate who can move money or loosen a parameter. JanusLabs gates who can change the code, and four features follow from that focus.

- Janus faces both ways. The approval binds the version being replaced and the version replacing it, by address and by code hash. If anything about either side changes between signing and execution, the approval is dead.
- The guardian signs bytecode, not a transaction. Janus Lens, the guardian's offline tool, rebuilds the intent from chain on its own, compiles the reviewed source commit, checks the deployed code hash matches the build, and shows a plain-language intent card. The guardian never signs what the proposer's UI shows them. That's the exact failure in Radiant and Bybit.
- Review receipts. Every approval carries a review hash binding the reviewed git commit and the audit report. The execution event records it, so anyone can prove the code running on chain is the code that was reviewed.
- Registry key pinning with honest recovery. The gate pins the guardian's registered key hash. If the key in QoreChain's registry changes underneath it, approvals fail closed until a JanusLabs rotation runs. Rotation and lost-key recovery are PQ-signed and delayed. There's no classical-only override.

## Users and jobs

| User | Job |
|---|---|
| Protocol governance (Safe, timelock, DAO) | Propose upgrades exactly as today. Execute after delay and approval. |
| Guardian (security lead or security council, separate custody) | Review the build, inspect the intent in Janus Lens, sign or veto with ML-DSA-87. |
| Recovery guardian (second independent PQ key) | Replace a lost guardian through a long, public, PQ-signed recovery. |
| Watcher (anyone) | Get alerted when a queued upgrade points at bytecode that matches no reviewed build. |
| Judge or auditor | Replay the attack drill and check every result against a real Diana tx hash. |

## Goals

- A working end-to-end lifecycle on Diana: propose, guardian approve, delay, execute, plus veto and rotation.
- A live attack drill on Diana where a full classical threshold compromise tries a malicious upgrade and is refused, with real tx hashes and unchanged state.
- A Foundry adversarial suite covering the full attack matrix in TRD.md.
- Both QCAI audit stages with every Stage 1 finding mapped in docs/AUDIT.md.
- Clear docs for the who, the problem and the limits, and a 3-minute video.

## Non-goals

- Replacing Safe, timelocks or governance.
- A generic PQ modifier library, vault, escrow or wallet.
- Real Safe contract integration in the demo. The demo uses a small Safe-style multisig stand-in and says so.
- Mainnet support. The PQ precompiles are Diana-only.
- Protecting actions that don't go through JanusGate.

## Anti-goals (failure even if it technically works)

- Any claim a judge can't check against code, a test or a Diana tx.
- A bypass path, however obscure, around JanusGate.
- Calling the guardian key independent when it's derived from a classical admin's mnemonic.
- Using incident facts we haven't sourced, such as the Radiant attribution.
- Reading like "an OnlyPQ modifier on upgradeTo." The story is the upgrade lifecycle and bytecode-bound review.

## Honest limits (ship these in the README)

- If the guardian's ML-DSA key is stolen or coerced, JanusLabs stops adding protection for that guardian.
- If the guardian reviews malicious code and approves it, JanusLabs executes it. JanusLabs makes the guardian's decision binding and exact. It can't make it correct.
- A compromised classical authority can still propose, which is noisy but harmless, and can still cancel, which is a denial-of-service. The recovery guardian exists for that case.
- Only proxies whose admin is JanusGate are covered.

## Success for the hackathon

- Works as described: every lifecycle step and every attack in the drill has a Diana tx hash.
- QoreChain usage: `pqcVerify`, `pqcKeyStatus`, registered key with PoP, scoped EVM window, @qorechain/pqc and SDK, QCAI two-stage, create-qorechain-dapp if its template fits.
- PQ correctness: fail-closed precompile calls, registry key with pinning, full intent binding, no bypass, rotation.
- Originality: the only upgrade-specific, bytecode-bound PQ approval lifecycle in the field.
- Clarity: real customer, real incidents, honest limits, a video that shows the attack failing on chain.
- Stretch award: Best AI-Native Build via AI_USAGE.md.
