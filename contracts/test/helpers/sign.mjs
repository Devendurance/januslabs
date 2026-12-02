// Real ML-DSA-87 signing for Foundry FFI.
// Usage: node sign.mjs <secret-hex> <message-hex>
// Output: raw signature hex, no trailing newline.
import { mldsa87 } from '@qorechain/pqc';

const hex = (s) => Uint8Array.from(Buffer.from(s.replace(/^0x/, ''), 'hex'));
const secret = hex(process.argv[2]);
const message = hex(process.argv[3]);
const sig = mldsa87.sign(secret, message);
process.stdout.write('0x' + Buffer.from(sig).toString('hex'));
