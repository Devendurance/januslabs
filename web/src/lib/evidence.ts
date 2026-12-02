import deployment from '@/data/deployment.json';
import attacks from '@/data/attacks.json';
import lifecycle from '@/data/lifecycle.json';
import lens from '@/data/lens.json';

/** Everything on this site comes from real Diana evidence committed in the repo:
 *  contracts/deployments/diana.json and docs/evidence/*.json (synced into src/data). */

export const EXPLORER = 'https://explore.qore.network';
export const REPO = 'https://github.com/Devendurance/januslabs';
export const PROJECT_PAGE = 'https://build.qorechain.io/p/januslabs';

export const txUrl = (hash: string) => `${EXPLORER}/tx/${hash}`;
export const addressUrl = (address: string) => `${EXPLORER}/address/${address}`;
export const repoUrl = (path = '') => (path ? `${REPO}/blob/main/${path}` : REPO);

export function short(value: string, head = 6, tail = 4): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

export function utc(seconds: number): string {
  const d = new Date(seconds * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export const contracts = {
  gate: deployment.gate,
  proxy: deployment.proxy,
  multisig: deployment.multisig,
  vaultV1: deployment.vaultV1,
  vaultV2: deployment.vaultV2,
  drain: deployment.vaultV2Drain,
  token: deployment.token,
  guardian: deployment.guardian,
  sourceCommit: deployment.sourceCommit,
  deployTx: deployment.deployTx,
};

const { intent, reviewReceipt, guardian } = lifecycle;
const approveStep = lifecycle.steps.find((s) => s.name.includes('relayer submits approve'));
const executeStep = lifecycle.steps.find((s) => s.name.startsWith('execute after'));

export type IntentField = {
  key: string;
  /** What the card shows. */
  display: string;
  /** Label and value in the mobile intent sheet. */
  sheetKey: string;
  sheetDisplay: string;
  /** What COPY puts on the clipboard. Null for the signature row. */
  copy: string | null;
  verified?: boolean;
};

/** The executed V1 to V2 upgrade on Diana, opId 0xe713…324f. */
export const legitIntent = {
  opId: lifecycle.opId,
  title: 'LendingVault upgrade to V2',
  status: 'EXECUTED ON DIANA',
  approveTx: approveStep?.tx ?? null,
  executeTx: executeStep?.tx ?? null,
  fields: [
    {
      key: 'proxy',
      display: `${short(lifecycle.proxy)}  LendingVault`,
      sheetKey: 'proxy',
      sheetDisplay: short(lifecycle.proxy),
      copy: lifecycle.proxy,
    },
    {
      key: 'current impl',
      display: `${short(intent.fromImpl)} · codehash ${short(intent.fromCodehash)}`,
      sheetKey: 'current impl → codehash',
      sheetDisplay: `${short(intent.fromImpl)} → ${short(intent.fromCodehash)}`,
      copy: `${intent.fromImpl} ${intent.fromCodehash}`,
    },
    {
      key: 'new impl',
      display: `${short(intent.toImpl)} · codehash ${short(intent.toCodehash)}`,
      sheetKey: 'new impl → codehash',
      sheetDisplay: `${short(intent.toImpl)} → ${short(intent.toCodehash)}`,
      copy: `${intent.toImpl} ${intent.toCodehash}`,
    },
    {
      key: 'init calldata',
      display: `keccak ${short(intent.initDataHash)}`,
      sheetKey: 'init calldata',
      sheetDisplay: `keccak ${short(intent.initDataHash)}`,
      copy: intent.initDataHash,
    },
    {
      key: 'review receipt',
      display: `git ${reviewReceipt.gitCommit.slice(0, 7)} · audit QCAI stage 2`,
      sheetKey: 'review receipt',
      sheetDisplay: `git ${reviewReceipt.gitCommit.slice(0, 7)} · QCAI stage 2`,
      copy: reviewReceipt.reviewHash,
    },
    {
      key: 'nonce · expiry',
      display: `${intent.nonce} · ${utc(intent.expiry)}`,
      sheetKey: 'nonce · expiry',
      sheetDisplay: `${intent.nonce} · ${utc(intent.expiry)}`,
      copy: `${intent.nonce} ${intent.expiry}`,
    },
    {
      key: 'signature',
      display: 'ML-DSA-87 · pqcVerify ✓ · key pinned',
      sheetKey: 'signature',
      sheetDisplay: 'ML-DSA-87 · pqcVerify ✓ · key pinned',
      copy: null,
      verified: true,
    },
  ] satisfies IntentField[],
  newImpl: intent.toImpl,
  newCodehash: intent.toCodehash,
  reviewHash: reviewReceipt.reviewHash,
  gitCommit: reviewReceipt.gitCommit,
  auditSha256: reviewReceipt.auditReportSha256,
  guardian: guardian.address,
  pinnedKeyHash: guardian.pinnedKeyHash,
  digest: guardian.digest,
  state: lifecycle.state,
  steps: lifecycle.steps,
};

export type DrillResult = {
  name: string;
  expected: string;
  observed: string;
  txHash?: string;
  status?: string;
  block?: string;
};

export const drill = {
  generatedAt: attacks.generatedAt,
  opId: attacks.drainIntent.opId,
  results: attacks.results as DrillResult[],
  state: attacks.state,
  multisig: attacks.multisig,
  refused: (attacks.results as DrillResult[]).filter((r) => r.status === 'reverted').length,
};

export const lensOutput = lens.output;
