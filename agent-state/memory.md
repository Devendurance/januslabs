# Memory

- Deadline 2 Dec 2026 23:59 UTC. No submit button, page snapshot is judged.
- Repo github.com/Devendurance/januslabs is public already. Never commit secrets.
- Foundry is at ~/.foundry/bin (add to PATH). Node 24, pnpm 12 installed.
- Neon db `januslabs-db` provisioned via Vercel integration. DATABASE_URL and friends are in .env.local (gitignored). Connection verified, Postgres 18.
- Neon CLI (`neon`) isn't authenticated. Manage the db through Vercel.
- Disposable testnet keys (raw hex, chmod 600) in ~/.janus/keys/{deployer,proposer,guardian}.key. Addresses in ~/.janus/addresses.txt. Key file paths are in .env.local.
  - deployer 0x09000Dafc24505d39A1B66Fd224B16eF838E2B93 / qor1pyqqmt7zg5za8xsmvm7jyjcka7pcu2unqefalg
  - proposer 0x95a8f66F6e4404b4E718A6DCD87557324EbdF3c7 / qor1jk50vmmwgsztfecc5mwdsa2hxf8tmu78qy7x59
  - guardian 0xe7F9D7cF099E4e0DA05A37DF6e18fACf4F44C911 / qor1ulua0ncfne8qmgz6xl0kux86ea85fjg3ehgrd7
- qor1 forms were made by bech32-encoding the EVM (keccak) address. Verify with the QoreChain SDK that a native-lane tx signed by the same secp256k1 key resolves to the same address before relying on it.
- The guardian account's classical key is only for paying fees and registering. Its ML-DSA key must be a separate random key from `janus guardian keygen`, stored in ~/.janus/guardian/.
- Funding plan: user funds the deployer (faucet or QoreX send). Backend agent forwards test QOR to proposer and guardian.
- Precompiles return 0x when inactive. Don't use eth_call state override against them on Diana.
- Scoped EVM windows refuse contract creation. Deploy first.
- A first PQ key registration must be the first tx on a new testnet account.
- QCAI setting is Ethereum (EVM/Solidity), both stages.
- Private brief and research in .private/ (gitignored).
- Verified incidents for copy: Radiant (Rekt, Sygnia quote) and Bybit (FBI PSA, Sygnia). Don't use Radiant DPRK attribution, it's unverified.

- Phase 0 passed on Diana: @qorechain/pqc mldsa87 signature over 41 bytes `janus-v1:` + digest verifies via plain eth_call to 0x..0a01. Tampered message returns false. pqcKeyStatus unregistered shape is (false,0,0x,false).
- qor1 addresses derived by the SDK match the bech32 forms in ~/.janus/addresses.txt.
- Foundry FFI in this version hex-decodes stdout that starts with 0x. `vm.ffi` returns the raw bytes, not hex text, so don't call vm.parseBytes on it.
- Test precompile mocks are etched at 0x..0a01/0x..0a02. FFI signatures are real ML-DSA-87; the verify mock only allowlists exact (pubkey,sig,message) triples.
- JanusGate covers 97.28% lines. `forge coverage` needs `--skip script --ir-minimum`; the deploy script hits stack-too-deep without via_ir.
- OpenZeppelin 5.1.0 installed with --no-git. contracts/lib is gitignored; see contracts/README.md setup.

- Diana deployment (2 Dec 2026): gate 0x97Cdc05b497A5b65DCf23314680E4B7023b3d2BC, proxy 0xFA5d64EEB1C1C688e7E3acA0716429383Af3d051, V1 0x26907dFaeC5Fdc69bFca9b860707dE3c09da6921, V2 0x7f2DC241C4BB589e666f5aaDA35dCc7d86F707D7, drain 0xbB073AE802A08f35828d29896601c139869d7a36, multisig 0x588aa3EE3e4e0B07856c5E37C4B25624fB8B3803, token 0xa9725b050E66F7c153CCbE1039c0EefE3Ac6e270.
- Gate constructor takes pinned key hashes, not precompile reads. Forge script simulation has no precompiles.
- Guardian key hash 0x674dc56b41ecc570a1eb2f429d90b6b5b818b4352c215e4242d5bb9b13fc462f. Recovery 0x45ff983e79323ce354879f00b50f7130ac18ab18cb8b4256aa09e7647d2eabc9.
- All testnet accounts have PQ keys registered with possession_proven true. Each registration was the account's first outgoing tx.
- EVM windows: maxTxs 20-30, blocks 2500. Scoped windows refuse contract creation, so deploy first.
- The drill's first run left a vetoed op 0x56e8..., the canonical run is 0x6357.... Both harmless.
- QCAI is browser-only. The user must run it with the Ethereum (EVM/Solidity) setting.
- The legit upgrade is postponed until after QCAI so reviewHash can bind the audit report SHA-256.

- Neon schema is migrated with drizzle-kit. Tables: operations, events, verification_traces, reviewed_builds, drill_runs, drill_attacks, alerts, indexer_state. Never use drizzle push.
- Watch backfill starts at deployment.deployBlock 11146753. Indexer state id is 'janus-gate'. The reviewed V1/V2 builds are seeded at commit 87da1a3.
- The read API runs on port 8790 locally because 8787 is occupied by another process. Endpoints: /health, /api/operations, /api/operations/:opId, /api/alerts, /api/reviewed-builds, /api/drill, /api/stats.
- QCAI has no discoverable public URL in the docs or build site. The user must locate it from the project page or My space.
- The next hard gate is DESIGN.md. Do not start web/ before the user updates it.

- QCAI is the Contract Auditor at https://dashboard.qorechain.io/audit, not a build.qorechain.io feature. It audits pasted source only, one contract at a time.
- QCAI Stage 1 JanusGate: 85/100, Medium, 4 findings. High execute access control is a deliberate false positive. Medium nonce overflow is fixed with NonceExhausted checks. Low rotation race is a false positive (staticcall only). Info EIP-1967 is covered by a slot test. See docs/AUDIT.md.
- Flatten with `forge flatten src/JanusGate.sol -o ../docs/audit/JanusGate.sol` after any contract change.
- The user's second audit attempt on JanusProxy did not go through despite 300 QOR. The first audit each UTC day is free. Ask for the displayed Audit Cost and error if Stage 2 fails.
- QCAI Stage 2 JanusGate also 85/100: it repeats Stage 1 findings regardless of fixes and its line numbers don't match the flattened file. Don't chase the score. Map findings in docs/AUDIT.md.
- Current Diana deployment is from ec0aec3, the audited source. Old 87da1a3 deployment is history only.
- Deploy: export env from deployments json, `forge script script/Deploy.s.sol --rpc-url qorechain_testnet --private-key $(cat ~/.janus/keys/deployer.key) --broadcast --slow`. Open the deployer's unscoped window first.
- Chain time lags wall clock a few seconds. Wait for block timestamp > eta before execute, or it reverts DelayNotElapsed.
- Neon is a cache. To re-index a new gate: truncate tables, `pnpm seed` with JANUS_REVIEW_COMMIT and JANUS_REVIEW_REPORT_SHA256, then `pnpm watch:once`.
- Lens: `pnpm janus lens <opId> --artifact ... --review-commit ... --review-audit ... --export file`, then `pnpm janus sign --intent file --out sig`.

- Figma file for the brand: https://www.figma.com/design/m79A23yc3Buddd8rCE5Kai (Starter plan). Starter allows only 3 pages per file, so desktop and mobile share the Landing page as separate sections. The Figma MCP has a call cap on Starter, so don't rely on it. Use the PNGs in design/05-figma-previews/.
- Figma variables: collection "Janus / Color" (16 colours) and "Janus / Space". Components: Button / Line-Art (Solid, Line, On Obsidian), Eyebrow, Card / Condition, Logo / Lockup / Ink and Parchment.
- design/tools/make_assets.py regenerates the engraved and ASCII art. Moodboard references and original photos are deliberately not in the repo.

- Frontend is Next.js 16 in web/. Fonts are Newsreader, Geist and Geist Mono via next/font. All copy and data come from src/data/*.json synced from contracts/deployments/diana.json and docs/evidence.
- Do not add a sign action in the web UI. Signing is offline in Janus Lens.
- Dev indicator is disabled in next.config.ts. Keep it off for clean screenshots.
- The hero art uses a light parchment wash plus a 920x700 radial halo. The closing and menu figures use janus-seam-engraved.jpg. The footer art uses opacity 0.9 with a 140px parchment fade.
- Mobile touch targets: footer links are 44px tall. Source links and the tx link use 44px pseudo-element hit areas to keep the layout compact. Copy buttons are 44px.
- Intent sheet and menu dismiss use refs for drag/touch delta; state alone is stale on pointerup/touchend.
- Screenshot states: menu on /lens (Janus Lens italic current), conditions carousel at card 03, intent sheet over Q-Day. Preview PNGs are in design/05-figma-previews.

- Drill replay is a client component on /drill. It steps through the recorded attacks, links every tx, and shows the live proxy via /api/chain. It is labelled as a replay, not a new on-chain run.
- Lenis 1.3.30 is initialised in SmoothScroll with autoRaf. Menu and intent sheet dispatch janus:lock-scroll / janus:unlock-scroll. The sheet has data-lenis-prevent. Reduced motion disables Lenis and reveal.
- RevealOnScroll observes [data-reveal] and adds reveal-enabled only in the browser. The README uses docs/screenshots/*.jpg from the live site.

- Live challenge: fresh drain proposal 0x703af8e54b672d94d66c197518903da4527c2ed3313abc7014600ea27b13bce2 at block 11156870 on the V2 proxy. It is pending and unreviewed. /api/simulate does read-only eth_calls and returns NotApproved, InvalidSignature and NotAdmin. No wallet. Do not veto it before judging.
- QCAI score is not part of the five-criterion rubric. The brief says jurors read reports. Highest verified public score is 85 (Ebb, Canary, ours). Do not redeploy just for the score; it would invalidate the bound Stage 2 review receipt.

- Video storyboard reference study: 118.6s, 1280x720, 30fps, 8 hard cuts, 117.5 BPM, -14.4 LUFS, 64% percussive, 8/8 cuts on onsets. Take the narrative mechanics, not the white/pink/terminal look.
- Film script v2: 12 beats, 2:45, 1920x1080. Opens with Bybit ($1.5B, 21 Feb 2025, Safe multisig, valid signatures) and Radiant ($53M, 16 Oct 2024), explains the screen/transaction gap, then turns to Janus. Doc: docs/submission/script-v2.md. Full 12-frame board, contact sheet and caption rails: docs/submission/script-v2/. Old 11-beat board is superseded.
- Caption system: fixed 86px bottom rail, solid scene base, 1px top rule, Geist 22px, Geist Mono for numbers, 4x4 seam marker. No floating subtitles. No video rendered until the user approves the stills.
- Screen recording plan: beats 06-10 are real Playwright captures, not stills. /#qday intent, /drill live clicks, /drill#replay pause+hover, /drill#trace scroll, /watch scroll. Highlights are 1px brackets drawn in the edit: gold for verified, terracotta for refused. Test clip: docs/submission/recording-test/drill-live-test.mp4 (22.8s, 1920x1080, 30fps).
- ElevenLabs Starter: 24,762 chars left of 40,000, reset 19 Dec 2026 20:47 UTC. Full VO is 1,471 chars, about 1,500 credits per take. Voice tests in docs/submission/vo-tests/. Daniel (British broadcaster) is locked.
- ElevenLabs key is global at ~/.config/opencode/.env (600). env.sh exports it; .bashrc, .profile and systemd drop-ins for t3code.service and opencode-v2.service source it. Never print the key. The current shell tool is non-login bash, so source env.sh if ELEVENLABS_API_KEY is unset.
- Sound design: no stock whooshes. Every transition is a designed, cause-based layer (click, typewriter, impact, chime) tied to a visible action. Music: "Overriding Concern" by Kevin MacLeod, CC BY 4.0. No AI-synth SFX. Voice: ElevenLabs Daniel.
- Final cut: docs/submission/final/januslabs-film-01.mp4 (editorial, superseded). Motion cut: docs/submission/motion-film.html rendered frame-by-frame with Playwright; product beats use docs/submission/motion-assets/beat-06..10.mp4. Music: Long Time Coming, Kevin MacLeod, CC BY 4.0. Motion test: docs/submission/motion-test-01.mp4. 22s. Local MP4s are untracked until approval. Credits: docs/submission/credits.md.
- Video must use real screen recordings from https://januslabs.vercel.app and real foley/music, no AI-synth. Fonts and colors from DESIGN.md.
