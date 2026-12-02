// Shared JanusLabs hashing. Plain JS so the same file is used by the CLI, the
// vitest suite and the Foundry FFI parity test.
import { concat, encodeAbiParameters, keccak256, toBytes } from 'viem';

export const DOMAIN_TAG = keccak256(toBytes('JANUSLABS_UPGRADE_V1'));

export const ACTION = Object.freeze({
  APPROVE: 1,
  VETO: 2,
  ROTATE: 3,
  RECOVERY: 4,
  CANCEL_RECOVERY: 5,
});

export const OP_TYPE = Object.freeze({ UPGRADE: 1, UPGRADE_AND_CALL: 2 });

const INTENT_COMPONENTS = [
  { name: 'proxy', type: 'address' },
  { name: 'opType', type: 'uint8' },
  { name: 'fromImpl', type: 'address' },
  { name: 'fromCodehash', type: 'bytes32' },
  { name: 'toImpl', type: 'address' },
  { name: 'toCodehash', type: 'bytes32' },
  { name: 'initDataHash', type: 'bytes32' },
  { name: 'reviewHash', type: 'bytes32' },
  { name: 'nonce', type: 'uint64' },
  { name: 'expiry', type: 'uint64' },
];

const ROTATION_COMPONENTS = [
  { name: 'newGuardian', type: 'address' },
  { name: 'newKeyHash', type: 'bytes32' },
  { name: 'nonce', type: 'uint64' },
  { name: 'expiry', type: 'uint64' },
];

/** keccak256(abi.encode(UpgradeIntent)) */
export function upgradeIntentHash(intent) {
  return keccak256(encodeAbiParameters([{ type: 'tuple', components: INTENT_COMPONENTS }], [intent]));
}

/** keccak256(abi.encode(RotationIntent)) */
export function rotationIntentHash(intent) {
  return keccak256(encodeAbiParameters([{ type: 'tuple', components: ROTATION_COMPONENTS }], [intent]));
}

/** keccak256(abi.encode(DOMAIN_TAG, chainid, gate, epoch, action, opHash)) */
export function actionDigest({ chainId, gate, guardianEpoch, action, opHash }) {
  return keccak256(
    encodeAbiParameters(
      [
        { type: 'bytes32' },
        { type: 'uint256' },
        { type: 'address' },
        { type: 'uint64' },
        { type: 'uint8' },
        { type: 'bytes32' },
      ],
      [DOMAIN_TAG, BigInt(chainId), gate, BigInt(guardianEpoch), Number(action), opHash],
    ),
  );
}

/** The exact 41 bytes signed by the guardian: "janus-v1:" + digest. */
export function approvalMessage(digest) {
  return concat([toBytes('janus-v1:'), toBytes(digest)]);
}

/** keccak256(abi.encodePacked(gitCommit20, auditSha256)) */
export function reviewHash(gitCommitHex, auditReportSha256Hex) {
  const commit = gitCommitHex.replace(/^0x/, '');
  const audit = auditReportSha256Hex.replace(/^0x/, '');
  if (commit.length !== 40) throw new Error('git commit must be 20 bytes (40 hex chars)');
  if (audit.length !== 64) throw new Error('audit report hash must be 32 bytes (64 hex chars)');
  return keccak256(concat([`0x${commit}`, `0x${audit}`]));
}

export function intentFromOperation(op) {
  return {
    proxy: op.proxy,
    opType: Number(op.opType),
    fromImpl: op.fromImpl,
    fromCodehash: op.fromCodehash,
    toImpl: op.toImpl,
    toCodehash: op.toCodehash,
    initDataHash: op.initDataHash,
    reviewHash: op.reviewHash,
    nonce: BigInt(op.nonce),
    expiry: BigInt(op.expiry),
  };
}
