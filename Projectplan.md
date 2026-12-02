# JanusLabs project plan

Planning finished at 11:40 UTC on 2 December 2026. The deadline is 23:59 UTC the same day, so about 12 hours remain. Times below are UTC targets. If a phase slips, cut from the bottom of the stretch list, never from evidence, tests or submission assets.

## Phases

| # | Phase | Target | Exit criteria |
|---|---|---|---|
| 0 | Risk spike | 11:45-12:45 | A random @qorechain/pqc ML-DSA-87 key signs `janus-v1:` + 32 bytes, and a plain `eth_call` to `0x...0a01` on Diana returns true. A tampered message returns false. `create-qorechain-dapp` inspected and a decision recorded. Foundry project scaffolded. |
| 1 | Contracts | 12:45-15:00 | QorePQC, JanusGate, JanusProxy, demo vault V1, V2, V2Drain, demo multisig, jUSD. Full TRD test matrix passing with FFI-generated real signatures. Coverage report. Commit. |
| 2 | Guardian tooling | 15:00-16:00 | `janus guardian keygen`, `guardian register` (PoP on Diana), `lens`, `sign`, `veto`, `window open`. Digest parity tests between TS and Solidity. |
| 3 | Diana deployment and drill | 16:00-17:15 | Contracts deployed, guardian registered with PoP, scoped window opened, drill run, legit upgrade executed. Every tx hash in `docs/evidence/diana.md`. |
| 4 | QCAI audit | 17:15-18:15 | Stage 1 PDF, every finding triaged with a fix, test or justified false positive, Stage 2 PDF, `docs/AUDIT.md`. |
| 5 | Janus Watch and API | 18:15-19:15 | Neon schema migrated, indexer backfills Diana events, unreviewed-bytecode alert works, read API returns operations, traces and drill results. |
| 6 | Pause for frontend input | 19:15 | Stop. Ask the user to update DESIGN.md and give frontend instructions. |
| 7 | Frontend | 19:30-21:45 | Built to DESIGN.md. Shows lifecycle, intent card, verification trace, drill with real tx links. Deployed on Vercel. |
| 8 | Submission | 21:45-23:30 | README, threat model, AI_USAGE.md, LICENSE, cover image, video, project page fields, qor1 addresses, kits declared, GitHub Build app installed, final secret scan. |
| 9 | Buffer | 23:30-23:59 | Nothing new. Re-run Check on the project page. |

## Phase 0 detail (do this first, it decides everything)

1. `pnpm init` a backend package, install `@qorechain/pqc`, `@qorechain/sdk` and `viem`. Check the real exported API names against the installed package, since docs only showed `mldsa.keygen/sign/verify`.
2. Generate a throwaway random key in memory. Sign the 41-byte message. ABI-encode a `pqcVerify` call and send a plain `eth_call` to Diana without a state-override argument. Expect `true`. Flip one byte and expect `false`.
3. If it fails, try the obvious variants (context string, prehash, deterministic vs hedged) and record the result in agent-state/memory.md. If nothing works within 45 minutes, tell the user before continuing.
4. Run `npx create-qorechain-dapp` in `/tmp` or the scratchpad, inspect the EVM template, decide whether `contracts/` starts from it.
5. `forge init contracts --no-git`, pin solc, commit.

## User actions needed

These need you, not the agent. The earlier the better.

| When | Action |
|---|---|
| Now | Accept Neon marketplace terms at https://vercel.com/endy-s-winning-szn/~/integrations/accept-terms/neon?source=cli so the agent can create the `januslabs-db` database. |
| Before phase 3 | Decide which accounts to use. The plan needs a deployer, a proposer or relayer (multisig signer keys can be local test keys) and a dedicated guardian account. Fund the deployer and guardian from the faucet, or send test QOR from your wallet. Put key file paths in `.env.local`, never in chat. |
| Phase 3 | The guardian account's ML-DSA key must be the random one from `janus guardian keygen`, registered with PoP as that account's first PQ registration. Don't use a QoreX-derived key for the guardian. |
| Phase 4 | Run QCAI twice in the browser with the Ethereum (EVM/Solidity) setting, unless the agent finds a way to run it, and drop the PDFs in `docs/audit/`. |
| Phase 6 | Update DESIGN.md and give frontend direction. |
| Phase 8 | Record or approve the video, set the project page fields, install the QoreChain Build GitHub app on the repo, tick the AI-native option. |

## Risk register

| Risk | Impact | Mitigation |
|---|---|---|
| pqcVerify rejects @qorechain/pqc signatures over raw bytes | Fatal | Phase 0 first. Try variants. Escalate within 45 minutes. |
| Can't register a random key with PoP for the guardian account | Core story weakens | Use `qorechaind tx pqc gen-key` and `register-key-v2` CLI path, or SDK `buildRegisterPqcKeyMsg` with an explicit keypair. Registration must be the account's first tx, so use a fresh account. |
| Scoped window refuses deploys | Blocks phase 3 | Deploy first with an unscoped window, then open the scoped one. |
| Diana RPC flaky | Delays evidence | Use the second node endpoints. Retry with backoff. |
| QCAI is slow or browser-only | Delays phase 4 | Start Stage 1 as soon as contracts are frozen, even while tooling continues. |
| Time | Missing deliverables | Frontend is the flex phase. Video can be recorded from the CLI drill and explorer if the frontend isn't ready. |
| Repo is already public | Leaked secrets would be public immediately | `.gitignore` covers `.env*`, `.private/`, key files. Run a secret scan before every push. |

## Stretch list (only if ahead of schedule)

1. Fuzz and invariant tests beyond the required set.
2. Janus Lens reproducible-build check that compiles the reviewed commit and compares runtime code hashes.
3. Second protected action type, for example a critical parameter change routed through the same lifecycle.
4. An AI-assisted bytecode diff summary in Lens, clearly marked advisory, for the AI-native story.
