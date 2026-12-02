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
