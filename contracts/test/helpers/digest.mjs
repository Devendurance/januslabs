// Bridges the shared TypeScript digest module into Foundry FFI.
// Usage:
//   node digest.mjs intent <json-hex>
//   node digest.mjs digest <chainId> <gate> <epoch> <action> <opHash>
import { actionDigest, upgradeIntentHash } from '../../../backend/src/lib/digest.js';

const [mode, ...args] = process.argv.slice(2);
let out;
if (mode === 'intent') {
  const json = Buffer.from(args[0].replace(/^0x/, ''), 'hex').toString('utf8');
  out = upgradeIntentHash(JSON.parse(json));
} else if (mode === 'digest') {
  const [chainId, gate, guardianEpoch, action, opHash] = args;
  out = actionDigest({ chainId: Number(chainId), gate, guardianEpoch: BigInt(guardianEpoch), action: Number(action), opHash });
} else {
  throw new Error(`unknown mode ${mode}`);
}
process.stdout.write(out);
