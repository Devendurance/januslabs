# Memory

- Deadline 2 Dec 2026 23:59 UTC. No submit button, page snapshot is judged.
- Repo github.com/Devendurance/januslabs is public already. Never commit secrets.
- Foundry is at ~/.foundry/bin (add to PATH). Node 24, pnpm 12 installed.
- Vercel project `januslabs` is linked (.vercel, gitignored). Neon integration blocked until the user accepts marketplace terms. Then run `vercel integration add neon --name januslabs-db --plan free_v3` and `vercel env pull .env.local`.
- Neon CLI (`neon`) isn't authenticated and needs a browser. Use the Vercel integration path.
- Precompiles return 0x when inactive. Don't use eth_call state override against them on Diana.
- Scoped EVM windows refuse contract creation. Deploy first.
- A first PQ key registration must be the first tx on a new testnet account.
- QCAI setting is Ethereum (EVM/Solidity), both stages.
- Private brief and research in .private/ (gitignored).
- Verified incidents for copy: Radiant (Rekt, Sygnia quote) and Bybit (FBI PSA, Sygnia). Don't use Radiant DPRK attribution, it's unverified.
