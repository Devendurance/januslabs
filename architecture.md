# JanusLabs architecture

This describes the target system. Nothing here is built yet. agent-state/project-state.md tracks what actually exists.

## System view

```mermaid
flowchart LR
  subgraph Classical["Classical control plane (existing)"]
    SAFE["Safe-style multisig\n(demo: JanusDemoMultisig)"]
  end
  subgraph Guardian["Guardian custody (separate machine)"]
    KEY["Random ML-DSA-87 key\nencrypted file, never online"]
    LENS["Janus Lens CLI\nrebuild intent from chain\ncompile reviewed commit\nsign or veto"]
  end
  subgraph Diana["QoreChain Diana (EVM 9800)"]
    GATE["JanusGate\npropose / approve / execute\ncancel / rotate / recover"]
    PROXY["JanusProxy (EIP-1967)\nadmin = JanusGate, immutable"]
    IMPL1["LendingVaultV1"]
    IMPL2["LendingVaultV2 (legit)"]
    EVIL["LendingVaultV2Drain (attack)"]
    VERIFY["pqcVerify 0x..0a01"]
    STATUS["pqcKeyStatus 0x..0a02"]
    REG["PQC key registry\n(guardian account, PoP)"]
  end
  subgraph Backend["Backend (Node, Neon Postgres)"]
    WATCH["Janus Watch indexer\nrecompute digests\nflag unreviewed bytecode"]
    API["Read API for frontend"]
    DB[("Neon")]
  end
  SAFE -- "propose (scoped EVM window\nallowed_targets = JanusGate)" --> GATE
  LENS -- "reads chain" --> GATE
  KEY --> LENS
  LENS -- "signature (any relayer submits)" --> GATE
  GATE -- staticcall --> STATUS
  GATE -- staticcall --> VERIFY
  STATUS --- REG
  GATE -- "upgradeToAndCall (only path)" --> PROXY
  PROXY -. delegatecall .-> IMPL1
  WATCH -- "logs, eth_getCode" --> GATE
  WATCH --> DB --> API
```

## Components

### On chain (Foundry, Solidity 0.8.x)

- `QorePQC` library. Thin fail-closed wrappers around the two precompiles. Uses low-level `staticcall`, requires success and a minimum return length, then decodes. Reverts with a typed error on empty data.
- `JanusGate`. The upgrade controller. Holds the proposer, guardian, recovery guardian, pinned key hashes, guardian epoch, delay settings and per-proxy nonces. Not upgradeable. Owns no funds.
- `JanusProxy`. A minimal EIP-1967 proxy whose admin is set once to JanusGate in the constructor. Only the admin can call `upgradeToAndCall`, and the admin can't call through to the implementation. Implementations have no upgrade functions, so UUPS bypasses don't exist.
- Demo protocol. `LendingVaultV1` holds a demo ERC-20 (`jUSD`, labelled as a demo token) for depositors. `LendingVaultV2` adds a legitimate change. `LendingVaultV2Drain` is the attacker's implementation that redirects withdrawals. `JanusDemoMultisig` is a small 2-of-3 Safe-style stand-in that owns the proposer role, so the drill can show a full classical threshold compromise.

### Off chain (TypeScript, Node 20+, pnpm)

- `janus` CLI, which includes Janus Lens.
  - `guardian keygen` creates a random ML-DSA-87 key with @qorechain/pqc and writes it encrypted to `~/.janus/guardian/`. Never prints the secret.
  - `guardian register` registers the key on the guardian account with proof of possession, using the QoreChain SDK.
  - `lens <opId>` reads the operation from JanusGate, reads the proxy's current implementation slot, fetches both implementations' bytecode, recomputes code hashes, optionally compiles a reviewed git commit and compares, recomputes the digest locally and prints an intent card.
  - `sign <opId>` and `veto <opId>` produce the ML-DSA-87 signature over the digest message. Submission is a separate step that any funded account can do.
  - `window open` opens the scoped EVM window for the proposer or relayer account with `allowed_targets = [JanusGate]`.
  - `drill` runs the attack matrix against Diana and writes each result with its tx hash to `docs/evidence/` and to Neon.
- Janus Watch. An indexer that follows JanusGate events, recomputes each digest, checks every proposed code hash against the `reviewed_builds` table and raises an alert for unreviewed bytecode. Stores everything in Neon through Drizzle.
- Read API. Route handlers that serve operations, verification traces, drill results and evidence to the frontend. Deployed on Vercel with the frontend later.

### Frontend (later, after DESIGN.md is updated)

Next.js on Vercel. Upgrade timeline, intent card, verification trace, live drill console that shows real Diana txs. Not designed yet.

## Upgrade lifecycle

```mermaid
sequenceDiagram
  participant Gov as Classical governance
  participant Gate as JanusGate
  participant Lens as Janus Lens (guardian)
  participant Reg as pqcKeyStatus
  participant V as pqcVerify
  participant P as JanusProxy
  Gov->>Gate: propose(intent)
  Gate-->>Gate: check fromImpl == current, code hashes match, nonce, expiry
  Gate-->>Gov: opId, eta = now + delay
  Lens->>Gate: read op, read chain, compile reviewed commit
  Lens-->>Lens: show intent card, guardian signs digest
  Lens->>Gate: approve(opId, signature) via any relayer
  Gate->>Reg: pqcKeyStatus(guardian)
  Reg-->>Gate: registered, alg 1, pubkey, PoP
  Gate-->>Gate: keccak(pubkey) == pinned hash
  Gate->>V: pqcVerify(pubkey, sig, message)
  V-->>Gate: true
  Note over Gate: wait until eta
  Gov->>Gate: execute(opId)
  Gate-->>Gate: re-check impl, both code hashes, epoch, expiry
  Gate->>P: upgradeToAndCall(toImpl, initData)
  Gate-->>Gov: UpgradeExecuted(opId, ..., reviewHash)
```

The attack path is the same, minus the guardian. The attacker controls the multisig, proposes `LendingVaultV2Drain` and calls `execute`. JanusGate reverts with `NotApproved`. A forged or foreign-key signature reverts in `approve`. Calling the proxy directly reverts because only JanusGate is admin.

## Rotation and recovery

- Planned rotation. The current guardian PQ-signs a rotation intent naming the new guardian account and its key hash. After the rotation delay anyone can execute it. The guardian epoch goes up, so every approval signed in the old epoch stops counting, and queued operations need re-approval.
- Lost-key recovery. The recovery guardian, a second independent PQ key in separate custody, PQ-signs a recovery intent. It runs after a long recovery delay that is public on chain. The current guardian can cancel it with a PQ signature during the delay. The classical proposer can't rotate or recover alone.
- Registry drift. If the key registered for the guardian account in QoreChain changes and no longer matches the pinned hash, approvals fail with `GuardianKeyDrift` until a JanusLabs rotation pins the new key.

## Data stored in Neon (backend)

- `operations`, one row per opId with intent fields, state and tx hashes.
- `events`, raw decoded JanusGate events with block and tx hash.
- `verification_traces`, per approval attempt: key status fields, pin check, pqcVerify result, revert reason.
- `reviewed_builds`, git commit, compiler settings, creation and runtime code hash, review report hash.
- `drill_runs` and `drill_attacks`, each attack's name, expected result, actual result and tx hash.
- `alerts`, unreviewed bytecode or mismatched digests found by Janus Watch.

The chain is always the source of truth. Neon is a cache and evidence log for the UI.

## Repository layout (target)

```
contracts/          Foundry project: src/, test/, script/
backend/            TypeScript: cli/ (janus + lens + drill), watch/, db/ (drizzle), api/
web/                Next.js frontend (later)
docs/               threat-model.md, evidence/, audit/, AUDIT.md
agent-state/        project-state.md, memory.md, left-off.md
```
