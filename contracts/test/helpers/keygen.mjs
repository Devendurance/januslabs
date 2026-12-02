// Deterministic ML-DSA-87 keygen for Foundry FFI.
// Usage: node keygen.mjs <32-byte-seed-hex>
// Output: ABI-encoded (bytes secretKey, bytes publicKey), no trailing newline.
import { mldsa87 } from '@qorechain/pqc';

const seedHex = (process.argv[2] ?? '').replace(/^0x/, '');
const seed = seedHex ? Uint8Array.from(Buffer.from(seedHex, 'hex')) : undefined;
const kp = mldsa87.keygen(seed);

const word = (n) => BigInt(n).toString(16).padStart(64, '0');
const enc = (bytes) => {
  const hex = Buffer.from(bytes).toString('hex');
  const padded = Math.ceil(bytes.length / 32) * 32 * 2;
  return word(bytes.length) + hex.padEnd(padded, '0');
};

const secret = enc(kp.secretKey);
const pubkey = enc(kp.publicKey);
const offA = 64;
const offB = 64 + 32 + Math.ceil(kp.secretKey.length / 32) * 32;
process.stdout.write('0x' + word(offA) + word(offB) + secret + pubkey);
