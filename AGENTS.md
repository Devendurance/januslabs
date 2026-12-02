# CRITICAL RULES - MUST FOLLOW

- Auto-log meaningful rules to the project’s AGENTS.md.
- Auto-commit and push after every meaningful checkpoint.
- Auto-clean temporary files and build clutter.
- Keep the repository in a recoverable state.

## WRITING

- Never use em dashes. Use commas, periods, hyphens, or rewrite the sentence.
- Do not use the “It’s not X, it’s Y” correction pattern. State the correct point directly.
- Avoid choppy writing. Keep the flow natural.
- Avoid semicolons in casual replies. Use periods or normal conjunctions.
- Remove stock transitions like “however,” “furthermore,” “it’s worth noting,” and “in conclusion.”
- Use contractions in casual contexts. Say “don’t” instead of “do not.”
- Use simple words. Say “use” instead of “utilize,” “start” instead of “commence,” and “find out” instead of “ascertain.”
- Avoid mid-sentence ellipses unless you’re writing deliberate dialogue.
- Avoid parenthetical asides when the idea can fit naturally into the sentence.
- Use colons sparingly. Don’t label every paragraph or list.
- Remove chatbot filler like “Great question,” “I hope this helps,” “Let me know if,” “Here is a,” and “Let’s dive in.”
- Do not use emojis unless the user clearly wants that style. (This is specific to me, you can leave it if you like to use emojis tho)
- Do not use bold text for emphasis in normal prose.
- Challenge weak reasoning. Flag unsupported claims. Do not agree just to be polite.

## RESPONSES

- Keep responses concise and to the point unless the user asks otherwise.

## AGENT STATE

- Long-running project state lives in agent-state/:
  - project-state.md tracks what’s been built, the architecture, and important decisions.
  - memory.md tracks durable facts, conventions, and gotchas.
  - left-off.md tracks the current task, what’s done, what’s next, and known issues.
- At the start of every session, read all three files before doing anything else.
- Update them at every meaningful checkpoint: feature finished, decision made, bug found, direction changed.
- Keep them short. Bullets, not essays. left-off.md must always answer: what are we doing, what’s done, what’s next.
- When the session gets compacted or messy, a new session resumes from these files.

## CONTEXT MANAGEMENT

- When the active agent session approaches roughly 250,000 consumed context tokens, proactively compact or summarize the working context before continuing. Do this before context degradation becomes noticeable.
- Preserve the current objective, repository truth, completed checkpoints and commit hashes, architectural and product decisions, unresolved blockers, relevant environment variable names but never secret values, important implementation invariants, tests and verification state, and the exact next action.
- Do not over-compress implementation-critical details.
- After compaction, continue from the preserved state rather than re-auditing the entire repository.

## PLANNING MODE

- Always ask clarifying questions.
- Never assume the design, tech stack, or features.


## CHANGE / EDIT MODE

- After completing features, whether large or small, always run commands such as lint, type check, and next build to check code quality.

## DATABASE SCHEMA CHANGES

- Whenever you make changes to the database schema, ALWAYS run db:generate then db:migrate.
- NEVER run drizzle push.

## TESTING

- Use any testing tools and libraries available to the project to test your changes.
- Never assume your changes work; always test.
- If the project does not have any testing tools, scripts, MCP tools, or similar resources available for testing, ask the user whether testing should be skipped.

## UI DESIGN

- Always follow or reference the UI design system when creating or reviewing components or pages.
- Design System: @DESIGN.md

---

# JANUSLABS PROJECT RULES

These were logged from the planning session on 2 December 2026. Add new ones here as they come up.

## Read first

- Read agent-state/ (all three files), then PRD.md, TRD.md, architecture.md and Projectplan.md before writing code.
- The full hackathon brief lives at `.private/JANUSLABS_HACKATHON_AGENT_BRIEF.md` and research notes at `.private/research.md`. Both are gitignored on purpose because they contain competitor analysis and the retired working name. Never commit them.

## Naming

- The product is JanusLabs. Never use the old working name "PQUpgrade" in code, docs, commits or UI.

## Build order

- Backend first. Contracts, tests, Diana evidence, guardian tooling and the indexer/API must be complete before any frontend work.
- Before starting the frontend, stop and ask the user to update DESIGN.md and give more instructions. Don't start the frontend without that.
- Kill the riskiest unknown first. Phase 0 proves that an @qorechain/pqc signature from a randomly generated key verifies through the real `pqcVerify` precompile on Diana. Nothing else matters if that fails.

## Evidence and honesty

- No fake data, mock transaction hashes or simulated balances presented as real. Label local tests and real Diana transactions separately.
- Every claim in README, PRD or the project page needs a test, a source line, a Diana tx hash, an audit report or an explicit limitation.
- Never claim mainnet precompile support. `pqcVerify` and `pqcKeyStatus` are Diana-only.
- Never claim protection against theft of the guardian ML-DSA key, or of a mnemonic that derives it. The guardian key must be randomly generated and stored apart from every classical admin key.
- Incident references (Radiant, Bybit) only use facts verified from cited sources. Keep source URLs next to the claim.

## Security invariants (contracts)

- Never accept a caller-supplied public key. The guardian key always comes from `pqcKeyStatus(guardian)` and must match the pinned key hash.
- Require `registered == true`, `algorithmId == 1` and `possessionProven == true`.
- Fail closed when a precompile call fails or returns too little data. Never decode empty return data.
- Precompile addresses are written in lowercase: `0x0000000000000000000000000000000000000a01` and `0x0000000000000000000000000000000000000a02`.
- The proxy can only be upgraded by JanusGate. No UUPS upgrade function in implementations, no alternate admin path, no classical-only override.
- Approvals bind the full intent, including both code hashes, and are re-checked at execution.
- Don't use `eth_call` with a state-override argument against the PQ precompiles on Diana. It returns `0x`.
- Deploy contracts before opening a target-scoped EVM window. Scoped windows refuse contract creation.

## Brand and UI

- DESIGN.md is the source of truth for UI. Art comes from `design/`. Never ship unprocessed photos, and run new imagery through `design/tools/make_assets.py`.
- Buttons are line-art: 0 radius, 1px stroke, 8px corner drafting ticks. No drop shadows anywhere.
- Gold `#C9A24A` marks only the post-quantum moment: seam, PQ-SIGN step, verified signature.
- Never put a sign action in the web UI. Guardian signing happens offline in Janus Lens.

## Secrets

- Never print, commit or log private keys, mnemonics, guardian key files, recovery codes or `.env*` files. `.env.example` holds variable names only.
- Guardian key files live outside the repo (default `~/.janus/guardian/`) and are encrypted at rest.
- Use disposable testnet keys only.

## Git

- Commit and push to `origin main` after each checkpoint with a clear message. Run tests before committing contract changes.
