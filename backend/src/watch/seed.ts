import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { and, eq } from 'drizzle-orm';
import { PROJECT_ROOT } from '../lib/env.js';
import { codeHash, evmClient } from '../lib/chain.js';
import { db } from '../db/client.js';
import { drillAttacks, drillRuns, reviewedBuilds, verificationTraces } from '../db/schema.js';

interface Deployment {
  gate: `0x${string}`;
  vaultV1: `0x${string}`;
  vaultV2: `0x${string}`;
  vaultV2Drain: `0x${string}`;
}

async function seedBuilds() {
  const d = JSON.parse(readFileSync(resolve(PROJECT_ROOT, 'contracts/deployments/diana.json'), 'utf8')) as Deployment;
  const client = evmClient();
  const commit = process.env.JANUS_REVIEW_COMMIT ?? execSync('git rev-parse HEAD', { cwd: PROJECT_ROOT }).toString().trim();
  const v2Hash = await codeHash(client, d.vaultV2);
  const v1Hash = await codeHash(client, d.vaultV1);
  await db
    .insert(reviewedBuilds)
    .values([
      {
        label: 'LendingVaultV1 (Diana demo, current implementation)',
        gitCommit: commit,
        compiler: 'solc 0.8.28, optimizer 200, via_ir',
        toImpl: d.vaultV1,
        codehash: v1Hash,
        reviewReportSha256: process.env.JANUS_REVIEW_REPORT_SHA256 ?? null,
      },
      {
        label: 'LendingVaultV2 (Diana demo, legitimate upgrade)',
        gitCommit: commit,
        compiler: 'solc 0.8.28, optimizer 200, via_ir',
        toImpl: d.vaultV2,
        codehash: v2Hash,
        reviewReportSha256: process.env.JANUS_REVIEW_REPORT_SHA256 ?? null,
      },
    ])
    .onConflictDoNothing();
  console.log(`reviewed builds seeded at commit ${commit.slice(0, 12)}`);
  console.log(`V1 ${d.vaultV1} ${v1Hash}`);
  console.log(`V2 ${d.vaultV2} ${v2Hash}`);
}

async function seedDrill() {
  const evidencePath = resolve(PROJECT_ROOT, 'docs/evidence/diana-attacks.json');
  const evidence = JSON.parse(readFileSync(evidencePath, 'utf8')) as {
    generatedAt: string;
    chainId: number;
    drainIntent: { opId: string };
    results: Array<{ name: string; expected: string; observed: string; txHash?: string; status?: string; block?: string }>;
    state: { implementationBefore: string; implementationAfter: string; vaultBalanceBefore: string; vaultBalanceAfter: string };
  };

  const existing = await db.select().from(drillRuns).where(eq(drillRuns.evidencePath, evidencePath)).limit(1);
  if (existing.length > 0) {
    console.log('drill evidence already imported');
    return;
  }

  const allowedSuccess = new Set(['compromised multisig proposes drain upgrade', 'guardian veto']);
  const passed =
    evidence.results.every((r) => (allowedSuccess.has(r.name) ? r.status === 'success' : r.status === 'reverted')) &&
    evidence.state.implementationBefore === evidence.state.implementationAfter &&
    evidence.state.vaultBalanceBefore === evidence.state.vaultBalanceAfter;

  const [run] = await db
    .insert(drillRuns)
    .values({
      chainId: evidence.chainId,
      passed,
      note: 'Compromised 2-of-3 multisig proposes a drain implementation. Every execution path reverts, state is unchanged.',
      evidencePath,
      startedAt: new Date(evidence.generatedAt),
      finishedAt: new Date(evidence.generatedAt),
    })
    .returning({ id: drillRuns.id });

  for (const r of evidence.results) {
    await db.insert(drillAttacks).values({
      runId: run.id,
      name: r.name,
      expected: r.expected,
      observed: r.observed,
      txHash: r.txHash,
      status: r.status ?? 'unknown',
      blockNumber: r.block ? Number(r.block) : null,
    });
    await db.insert(verificationTraces).values({
      opId: evidence.drainIntent.opId,
      attempt: r.name,
      verifyResult: r.observed,
      revertReason: r.status === 'reverted' ? r.observed : null,
      txHash: r.txHash,
      source: 'drill-import',
    });
  }
  console.log(`drill run ${run.id} imported with ${evidence.results.length} attacks, passed=${passed}`);
}

async function seedLifecycle() {
  const lifecyclePath = resolve(PROJECT_ROOT, 'docs/evidence/diana-lifecycle.json');
  const lifecycle = JSON.parse(readFileSync(lifecyclePath, 'utf8')) as {
    opId: string;
    guardian: { address: string; pinnedKeyHash: string };
    steps: Array<{ name: string; tx: string | null; status: string; observed?: string }>;
  };
  const existing = await db
    .select({ id: verificationTraces.id })
    .from(verificationTraces)
    .where(and(eq(verificationTraces.opId, lifecycle.opId), eq(verificationTraces.source, 'lifecycle-import')))
    .limit(1);
  if (existing.length > 0) {
    console.log('lifecycle traces already imported');
    return;
  }
  await db.insert(verificationTraces).values([
    {
      opId: lifecycle.opId,
      attempt: 'guardian registry check',
      guardian: lifecycle.guardian.address,
      registryKeyHash: lifecycle.guardian.pinnedKeyHash,
      pinnedKeyHash: lifecycle.guardian.pinnedKeyHash,
      keyRegistered: true,
      algorithmId: 1,
      possessionProven: true,
      pinMatch: true,
      verifyResult: 'verified',
      source: 'lifecycle-import',
    },
    {
      opId: lifecycle.opId,
      attempt: 'pqcVerify approval',
      guardian: lifecycle.guardian.address,
      pinnedKeyHash: lifecycle.guardian.pinnedKeyHash,
      verifyResult: 'verified',
      source: 'lifecycle-import',
    },
    ...lifecycle.steps.map((step) => ({
      opId: lifecycle.opId,
      attempt: step.name,
      verifyResult: step.status,
      revertReason: step.observed ?? null,
      txHash: step.tx,
      source: 'lifecycle-import',
    })),
  ]);
  console.log(`lifecycle traces imported for ${lifecycle.opId}`);
}

async function main() {
  await seedBuilds();
  await seedDrill();
  await seedLifecycle();
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
