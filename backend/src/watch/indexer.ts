import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { and, eq } from 'drizzle-orm';
import { PROJECT_ROOT, optionalEnv } from '../lib/env.js';
import { evmClient, gateAddress, readOperation } from '../lib/chain.js';
import { db } from '../db/client.js';
import { alerts, events, indexerState, operations, reviewedBuilds } from '../db/schema.js';
import { gateEvents } from './events.js';

const CHUNK = 2000;
const POLL_MS = 12_000;

interface Deployment {
  chainId: number;
  gate: `0x${string}`;
  deployBlock: number;
}

function deployment(): Deployment {
  return JSON.parse(readFileSync(resolve(PROJECT_ROOT, 'contracts/deployments/diana.json'), 'utf8')) as Deployment;
}

function jsonSafe(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? v.toString() : v)));
}

async function insertEvent(log: {
  eventName: string;
  args: unknown;
  blockNumber: bigint | null;
  blockHash: string | null;
  transactionHash: string | null;
  logIndex: number | null;
}): Promise<boolean> {
  const inserted = await db
    .insert(events)
    .values({
      eventName: log.eventName,
      opId: (log.args as Record<string, unknown>)?.opId as string | undefined,
      blockNumber: Number(log.blockNumber ?? 0),
      blockHash: log.blockHash ?? '',
      txHash: log.transactionHash ?? '',
      logIndex: log.logIndex ?? 0,
      payload: jsonSafe(log.args) as object,
    })
    .onConflictDoNothing()
    .returning({ id: events.id });
  return inserted.length > 0;
}

async function onProposed(opId: string, txHash: string, blockNumber: number) {
  const client = evmClient();
  const gate = gateAddress(deployment().gate);
  const op = await readOperation(client, gate, opId as `0x${string}`);
  if (!op.exists) return;

  const reviewed = await db
    .select({ id: reviewedBuilds.id })
    .from(reviewedBuilds)
    .where(and(eq(reviewedBuilds.toImpl, op.toImpl), eq(reviewedBuilds.codehash, op.toCodehash)))
    .limit(1);
  const reviewStatus = reviewed.length > 0 ? 'reviewed' : 'unreviewed';

  await db
    .insert(operations)
    .values({
      opId,
      proxy: op.proxy,
      opType: op.opType,
      fromImpl: op.fromImpl,
      fromCodehash: op.fromCodehash,
      toImpl: op.toImpl,
      toCodehash: op.toCodehash,
      initDataHash: op.initDataHash,
      reviewHash: op.reviewHash,
      nonce: op.nonce.toString(),
      expiry: op.expiry.toString(),
      eta: op.eta.toString(),
      approvedEpoch: op.approvedEpoch.toString(),
      state: op.executed ? 'executed' : op.cancelled ? 'cancelled' : op.vetoed ? 'vetoed' : op.approved ? 'approved' : 'proposed',
      reviewStatus,
      proposedBlock: blockNumber,
      proposedTx: txHash,
    })
    .onConflictDoUpdate({
      target: operations.opId,
      set: {
        proxy: op.proxy,
        opType: op.opType,
        fromImpl: op.fromImpl,
        fromCodehash: op.fromCodehash,
        toImpl: op.toImpl,
        toCodehash: op.toCodehash,
        initDataHash: op.initDataHash,
        reviewHash: op.reviewHash,
        nonce: op.nonce.toString(),
        expiry: op.expiry.toString(),
        eta: op.eta.toString(),
        reviewStatus,
        updatedAt: new Date(),
      },
    });

  if (reviewStatus === 'unreviewed') {
    await db
      .insert(alerts)
      .values({
        kind: 'unreviewed_bytecode',
        opId,
        severity: 'high',
        message: `Proposed implementation ${op.toImpl} with code hash ${op.toCodehash} matches no reviewed build.`,
      })
      .onConflictDoNothing();
  }
}

async function handleLog(log: {
  eventName: string;
  args: unknown;
  blockNumber: bigint | null;
  blockHash: string | null;
  transactionHash: string | null;
  logIndex: number | null;
}) {
  const fresh = await insertEvent(log);
  if (!fresh) return;

  const args = log.args as Record<string, unknown>;
  const opId = args.opId as string | undefined;
  if (!opId) return;

  if (log.eventName === 'UpgradeProposed') {
    await onProposed(opId, log.transactionHash ?? '', Number(log.blockNumber ?? 0));
  } else if (log.eventName === 'UpgradeApproved') {
    await db
      .update(operations)
      .set({ state: 'approved', approvedEpoch: String(args.guardianEpoch ?? '0'), updatedAt: new Date() })
      .where(eq(operations.opId, opId));
  } else if (log.eventName === 'UpgradeExecuted') {
    await db
      .update(operations)
      .set({ state: 'executed', executedTx: log.transactionHash ?? '', updatedAt: new Date() })
      .where(eq(operations.opId, opId));
  } else if (log.eventName === 'UpgradeCancelled') {
    await db.update(operations).set({ state: 'cancelled', updatedAt: new Date() }).where(eq(operations.opId, opId));
  } else if (log.eventName === 'UpgradeVetoed') {
    await db.update(operations).set({ state: 'vetoed', updatedAt: new Date() }).where(eq(operations.opId, opId));
  }
}

export async function backfillOnce(): Promise<{ from: number; to: number; processed: number } | null> {
  const d = deployment();
  const client = evmClient();
  const gate = gateAddress(d.gate);
  const latest = Number(await client.getBlockNumber());
  const state = await db.select().from(indexerState).where(eq(indexerState.id, 'janus-gate')).limit(1);
  const start = state.length > 0 ? state[0].lastBlock + 1 : d.deployBlock;
  if (start > latest) return null;

  let processed = 0;
  for (let from = start; from <= latest; from += CHUNK) {
    const to = Math.min(from + CHUNK - 1, latest);
    const logs = await client.getLogs({
      address: gate,
      events: gateEvents,
      fromBlock: BigInt(from),
      toBlock: BigInt(to),
    });
    for (const log of logs) {
      await handleLog(log as never);
      processed += 1;
    }
    await db
      .insert(indexerState)
      .values({ id: 'janus-gate', lastBlock: to })
      .onConflictDoUpdate({ target: indexerState.id, set: { lastBlock: to, updatedAt: new Date() } });
  }
  return { from: start, to: latest, processed };
}

export async function watch(): Promise<void> {
  console.log(`janus watch: gate ${deployment().gate}, deploy block ${deployment().deployBlock}`);
  for (;;) {
    try {
      const result = await backfillOnce();
      console.log(result ? `indexed ${result.from}-${result.to}, ${result.processed} events` : 'up to date');
    } catch (error) {
      console.error('indexer error:', error instanceof Error ? error.message : error);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const once = process.argv.includes('--once') || optionalEnv('JANUS_WATCH_ONCE') === '1';
  if (once) {
    backfillOnce()
      .then((r) => console.log(r ? `indexed ${r.from}-${r.to}, ${r.processed} events` : 'up to date'))
      .catch((e) => {
        console.error(e);
        process.exitCode = 1;
      });
  } else {
    watch().catch((e) => {
      console.error(e);
      process.exitCode = 1;
    });
  }
}
