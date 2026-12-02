import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { ML_DSA_87 } from './algorithms.js';

const KDF = { name: 'scrypt', N: 32768, r: 8, p: 1, keylen: 32 };
const CIPHER = 'aes-256-gcm';

export interface KeyFile {
  version: 1;
  role: string;
  algorithm: 'ML-DSA-87';
  publicKey: string;
  createdAt: string;
  kdf: { name: string; N: number; r: number; p: number; salt: string };
  cipher: { name: string; iv: string; tag: string; ciphertext: string };
}

export function defaultPassphrasePath(): string {
  return resolve(homedir(), '.janus/passphrase');
}

export function resolvePassphrase(create = false): string {
  const fromEnv = process.env.JANUS_KEY_PASSPHRASE;
  if (fromEnv && fromEnv.length >= 12) return fromEnv;
  const file = defaultPassphrasePath();
  if (existsSync(file)) {
    const value = readFileSync(file, 'utf8').trim();
    if (value.length >= 12) return value;
  }
  if (create) {
    const value = randomBytes(32).toString('base64url');
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    writeFileSync(file, value, { mode: 0o600 });
    chmodSync(file, 0o600);
    return value;
  }
  throw new Error(
    `No key passphrase. Set JANUS_KEY_PASSPHRASE or keep one at ${file}. ` +
      'Keygen creates one automatically.',
  );
}

function deriveKey(passphrase: string, salt: Buffer): Buffer {
  return scryptSync(passphrase, salt, KDF.keylen, { N: KDF.N, r: KDF.r, p: KDF.p, maxmem: 128 * 1024 * 1024 });
}

export function encryptKeyFile(secretKey: Uint8Array, publicKey: Uint8Array, role: string, passphrase: string): KeyFile {
  if (secretKey.length !== 4896) throw new Error(`secret key must be 4896 bytes, got ${secretKey.length}`);
  if (publicKey.length !== 2592) throw new Error(`public key must be 2592 bytes, got ${publicKey.length}`);
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = deriveKey(passphrase, salt);
  const cipher = createCipheriv(CIPHER, key, iv);
  const ciphertext = Buffer.concat([cipher.update(secretKey), cipher.final()]);
  return {
    version: 1,
    role,
    algorithm: 'ML-DSA-87',
    publicKey: `0x${Buffer.from(publicKey).toString('hex')}`,
    createdAt: new Date().toISOString(),
    kdf: { name: KDF.name, N: KDF.N, r: KDF.r, p: KDF.p, salt: salt.toString('base64') },
    cipher: { name: CIPHER, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64') },
  };
}

export function writeKeyFile(path: string, file: KeyFile): void {
  const target = resolve(path);
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  writeFileSync(target, `${JSON.stringify(file, null, 2)}\n`, { mode: 0o600 });
  chmodSync(target, 0o600);
}

export function readKeyFile(path: string, passphrase: string): { file: KeyFile; publicKey: Uint8Array; secretKey: Uint8Array } {
  const file = JSON.parse(readFileSync(resolve(path), 'utf8')) as KeyFile;
  if (file.version !== 1 || file.algorithm !== 'ML-DSA-87') throw new Error(`${path} is not a JanusLabs ML-DSA-87 key file`);
  const salt = Buffer.from(file.kdf.salt, 'base64');
  const key = deriveKey(passphrase, salt);
  const decipher = createDecipheriv(CIPHER, key, Buffer.from(file.cipher.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(file.cipher.tag, 'base64'));
  const secretKey = Buffer.concat([decipher.update(Buffer.from(file.cipher.ciphertext, 'base64')), decipher.final()]);
  if (secretKey.length !== ML_DSA_87.secretKeyLength) throw new Error('decrypted secret key has the wrong length');
  return {
    file,
    publicKey: Buffer.from(file.publicKey.replace(/^0x/, ''), 'hex'),
    secretKey: new Uint8Array(secretKey),
  };
}
