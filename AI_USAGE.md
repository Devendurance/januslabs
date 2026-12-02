# AI usage

JanusLabs was built in one day with an AI coding agent inside the repository. The agent wrote code, tests, deployment scripts, documentation and the frontend. The human set the product direction, wrote the design system, ran the QCAI audits and reviewed the result.

## What the AI did

- Wrote the Foundry contracts: JanusGate, JanusProxy, QorePQC, the demo vaults, the drain implementation and the 2-of-3 stand-in multisig.
- Wrote the 67 Foundry tests, including the TRD attack matrix, rotation, recovery, veto, proxy bypass and reentrancy. Local signatures are real ML-DSA-87 signatures generated through FFI.
- Wrote the TypeScript backend: encrypted key files, proof-of-possession registration, EVM windows, Janus Lens, sign and veto commands, the on-chain drill, the digest parity module and the vitest tests.
- Wrote the Neon schema, Drizzle migrations, Janus Watch indexer, read API and the evidence capture scripts.
- Deployed to Diana, registered the test accounts, opened the windows, ran the attack drill and the legitimate upgrade.
- Wrote the Next.js frontend to the design system and the Figma previews, including the mobile menu, sticky nav, carousel and intent sheet.
- Wrote this documentation set.

## What the human did

- Chose the product, category and security model.
- Made the key architectural calls: bytecode-bound approval, random guardian key, permissionless execution after approval, rotation and recovery.
- Wrote DESIGN.md and produced the art and Figma previews.
- Funded the testnet accounts.
- Ran QCAI Stage 1, Stage 2 and the JanusProxy audit in the browser.
- Reviewed the output and set the build order.

## How the claims were checked

Nothing in the submission relies on the model's confidence. Each claim has one of these:

- A Foundry or vitest test.
- A real Diana transaction hash in `docs/evidence/diana.md`.
- The QCAI reports in `docs/audit/` and the finding mapping in `docs/AUDIT.md`.
- A bytecode comparison between the deployed gate and the audited source.
- An explicit limitation in the README and the threat model.

The AI made mistakes during the build. Examples: an early gate constructor read the precompile during Forge's local simulation, which cannot work, so the pinned hashes became constructor arguments. A nonce check was first written against the wrong counter and fixed. The mobile drag-to-dismiss handlers read stale React state and were fixed with refs. The design preview comparison caught a three-line mobile hero, a missing parchment gate arch on the blue card and an over-washed hero. These are recorded in the git history, not hidden.

## Tools and models

- Claude coding agent (Anthropic) for the main implementation.
- DeepSeek V4.1 Flash through OpenCode for the continuation after the Claude subscription ended mid-build.
- QoreChain documentation, the QoreChain SDK, `@qorechain/pqc`, the QCAI Contract Auditor and the QoreChain Build project page.
- Foundry, viem, Drizzle, Neon, Next.js, Playwright.

## Limits

The AI can be wrong. The QCAI reports are source-only and can be wrong too. The test suite and the on-chain evidence are the parts to trust. Treat the audit mapping and the honest limits in the README as the boundary of what this project claims.
