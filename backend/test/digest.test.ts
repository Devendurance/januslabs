import { describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ACTION, actionDigest, approvalMessage, reviewHash, upgradeIntentHash } from '../src/lib/digest.js';
import { encryptKeyFile, readKeyFile, writeKeyFile } from '../src/lib/keys.js';
import { mldsa87 } from '@qorechain/pqc';

const intent = {
  proxy: '0x1111111111111111111111111111111111111111',
  opType: 2,
  fromImpl: '0x2222222222222222222222222222222222222222',
  fromCodehash: `0x${'33'.repeat(32)}`,
  toImpl: '0x4444444444444444444444444444444444444444',
  toCodehash: `0x${'55'.repeat(32)}`,
  initDataHash: `0x${'66'.repeat(32)}`,
  reviewHash: `0x${'77'.repeat(32)}`,
  nonce: 3n,
  expiry: 1_900_000_000n,
};

describe('digest module', () => {
  it('hashes the intent deterministically and changes with a field', () => {
    const a = upgradeIntentHash(intent);
    const b = upgradeIntentHash({ ...intent, nonce: 4n });
    expect(a).toMatch(/^0x[0-9a-f]{64}$/);
    expect(a).not.toBe(b);
    expect(upgradeIntentHash({ ...intent })).toBe(a);
  });

  it('binds the action, chain, gate and epoch', () => {
    const base = {
      chainId: 9800,
      gate: '0x9999999999999999999999999999999999999999',
      guardianEpoch: 0n,
      action: ACTION.APPROVE,
      opHash: upgradeIntentHash(intent),
    };
    const d = actionDigest(base);
    expect(actionDigest({ ...base, action: ACTION.VETO })).not.toBe(d);
    expect(actionDigest({ ...base, chainId: 9801 })).not.toBe(d);
    expect(actionDigest({ ...base, guardianEpoch: 1n })).not.toBe(d);
    expect(actionDigest({ ...base, gate: '0x8888888888888888888888888888888888888888' })).not.toBe(d);
  });

  it('builds the exact 41-byte janus-v1 message', () => {
    const digest = actionDigest({
      chainId: 9800,
      gate: '0x9999999999999999999999999999999999999999',
      guardianEpoch: 0n,
      action: ACTION.APPROVE,
      opHash: upgradeIntentHash(intent),
    });
    const message = approvalMessage(digest);
    const bytes = Buffer.from(message);
    expect(bytes.length).toBe(41);
    expect(bytes.subarray(0, 9).toString()).toBe('janus-v1:');
    expect(bytes.subarray(9).toString('hex')).toBe(digest.slice(2));
  });

  it('computes the review hash from a 20-byte commit and 32-byte audit hash', () => {
    const commit = 'ab'.repeat(20);
    const audit = 'cd'.repeat(32);
    expect(reviewHash(commit, audit)).toMatch(/^0x[0-9a-f]{64}$/);
    expect(reviewHash(`0x${commit}`, audit)).toBe(reviewHash(commit, `0x${audit}`));
    expect(() => reviewHash('ab', audit)).toThrow();
    expect(() => reviewHash(commit, 'cd')).toThrow();
  });
});

describe('encrypted key files', () => {
  it('round-trips a real ML-DSA-87 key and rejects a wrong passphrase', () => {
    const dir = mkdtempSync(join(tmpdir(), 'janus-key-'));
    try {
      const path = join(dir, 'guardian.json');
      const { publicKey, secretKey } = mldsa87.keygen();
      const file = encryptKeyFile(secretKey, publicKey, 'guardian', 'correct horse battery');
      writeKeyFile(path, file);
      expect(readFileSync(path, 'utf8')).not.toContain(Buffer.from(secretKey).toString('hex'));

      const loaded = readKeyFile(path, 'correct horse battery');
      expect(Buffer.from(loaded.publicKey).equals(Buffer.from(publicKey))).toBe(true);
      expect(Buffer.from(loaded.secretKey).equals(Buffer.from(secretKey))).toBe(true);
      expect(() => readKeyFile(path, 'wrong passphrase')).toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
