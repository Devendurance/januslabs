// One-off check: SDK-derived qor1 (cosmos) addresses for the local test keys.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { hexToBytes } from 'viem';
import { unifiedAccountFromSeed } from '@qorechain/sdk';

const keys = {
  deployer: process.env.DEPLOYER_KEY_FILE,
  proposer: process.env.PROPOSER_KEY_FILE,
  guardian: process.env.GUARDIAN_CLASSICAL_KEY_FILE,
};
for (const [role, file] of Object.entries(keys)) {
  if (!file) { console.log(role, 'missing path'); continue; }
  const raw = readFileSync(file, 'utf8').trim();
  const acc = unifiedAccountFromSeed(hexToBytes(raw), { legacySeedDerivation: true });
  console.log(role, 'evm', acc.evm, 'qor1', acc.cosmos);
}
