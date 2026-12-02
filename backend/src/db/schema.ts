import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const operations = pgTable('operations', {
  opId: text('op_id').primaryKey(),
  proxy: text('proxy').notNull(),
  opType: integer('op_type').notNull(),
  fromImpl: text('from_impl').notNull(),
  fromCodehash: text('from_codehash').notNull(),
  toImpl: text('to_impl').notNull(),
  toCodehash: text('to_codehash').notNull(),
  initDataHash: text('init_data_hash').notNull(),
  reviewHash: text('review_hash').notNull(),
  nonce: text('nonce').notNull(),
  expiry: text('expiry').notNull(),
  eta: text('eta').notNull(),
  approvedEpoch: text('approved_epoch').notNull().default('0'),
  state: text('state').notNull().default('proposed'),
  reviewStatus: text('review_status').notNull().default('unreviewed'),
  proposedBlock: integer('proposed_block'),
  proposedTx: text('proposed_tx'),
  executedTx: text('executed_tx'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const events = pgTable(
  'events',
  {
    id: serial('id').primaryKey(),
    eventName: text('event_name').notNull(),
    opId: text('op_id'),
    blockNumber: integer('block_number').notNull(),
    blockHash: text('block_hash').notNull(),
    txHash: text('tx_hash').notNull(),
    logIndex: integer('log_index').notNull(),
    payload: jsonb('payload').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('events_tx_log_idx').on(table.txHash, table.logIndex)],
);

export const verificationTraces = pgTable('verification_traces', {
  id: serial('id').primaryKey(),
  opId: text('op_id').notNull(),
  attempt: text('attempt').notNull(),
  signatureHash: text('signature_hash'),
  guardian: text('guardian'),
  registryKeyHash: text('registry_key_hash'),
  pinnedKeyHash: text('pinned_key_hash'),
  keyRegistered: boolean('key_registered'),
  algorithmId: integer('algorithm_id'),
  possessionProven: boolean('possession_proven'),
  pinMatch: boolean('pin_match'),
  verifyResult: text('verify_result').notNull(),
  revertReason: text('revert_reason'),
  txHash: text('tx_hash'),
  source: text('source').notNull().default('chain'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const reviewedBuilds = pgTable(
  'reviewed_builds',
  {
    id: serial('id').primaryKey(),
    label: text('label').notNull(),
    gitCommit: text('git_commit').notNull(),
    compiler: text('compiler').notNull(),
    toImpl: text('to_impl').notNull(),
    codehash: text('codehash').notNull(),
    reviewReportSha256: text('review_report_sha256'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('reviewed_builds_impl_code_idx').on(table.toImpl, table.codehash)],
);

export const drillRuns = pgTable('drill_runs', {
  id: serial('id').primaryKey(),
  chainId: integer('chain_id').notNull(),
  passed: boolean('passed').notNull(),
  note: text('note').notNull().default(''),
  evidencePath: text('evidence_path'),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
});

export const drillAttacks = pgTable('drill_attacks', {
  id: serial('id').primaryKey(),
  runId: integer('run_id')
    .notNull()
    .references(() => drillRuns.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  expected: text('expected').notNull(),
  observed: text('observed').notNull(),
  txHash: text('tx_hash'),
  status: text('status').notNull(),
  blockNumber: integer('block_number'),
});

export const alerts = pgTable(
  'alerts',
  {
    id: serial('id').primaryKey(),
    kind: text('kind').notNull(),
    opId: text('op_id').notNull(),
    severity: text('severity').notNull().default('high'),
    message: text('message').notNull(),
    acknowledged: boolean('acknowledged').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('alerts_kind_op_idx').on(table.kind, table.opId)],
);

export const indexerState = pgTable('indexer_state', {
  id: text('id').primaryKey(),
  lastBlock: integer('last_block').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
