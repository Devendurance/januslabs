import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { alerts, drillAttacks, drillRuns, events, indexerState, operations, reviewedBuilds, verificationTraces } from '../db/schema.js';

const app = new Hono();
app.use('*', cors());

app.get('/health', (c) => c.json({ ok: true, service: 'janus-watch', time: new Date().toISOString() }));

app.get('/api/operations', async (c) => {
  const rows = await db.select().from(operations).orderBy(desc(operations.proposedBlock)).limit(100);
  return c.json({ operations: rows });
});

app.get('/api/operations/:opId', async (c) => {
  const opId = c.req.param('opId');
  const [op] = await db.select().from(operations).where(eq(operations.opId, opId)).limit(1);
  if (!op) return c.json({ error: 'operation not found' }, 404);
  const [opEvents, traces, opAlerts] = await Promise.all([
    db.select().from(events).where(eq(events.opId, opId)).orderBy(events.blockNumber, events.logIndex),
    db.select().from(verificationTraces).where(eq(verificationTraces.opId, opId)).orderBy(desc(verificationTraces.createdAt)),
    db.select().from(alerts).where(eq(alerts.opId, opId)),
  ]);
  return c.json({ operation: op, events: opEvents, traces, alerts: opAlerts });
});

app.get('/api/alerts', async (c) => {
  const rows = await db.select().from(alerts).orderBy(desc(alerts.createdAt)).limit(100);
  return c.json({ alerts: rows });
});

app.get('/api/reviewed-builds', async (c) => {
  const rows = await db.select().from(reviewedBuilds).orderBy(desc(reviewedBuilds.createdAt));
  return c.json({ builds: rows });
});

app.get('/api/drill', async (c) => {
  const [run] = await db.select().from(drillRuns).orderBy(desc(drillRuns.id)).limit(1);
  if (!run) return c.json({ run: null, attacks: [] });
  const attacks = await db.select().from(drillAttacks).where(eq(drillAttacks.runId, run.id)).orderBy(drillAttacks.id);
  return c.json({ run, attacks });
});

app.get('/api/stats', async (c) => {
  const [state] = await db.select().from(indexerState).where(eq(indexerState.id, 'janus-gate')).limit(1);
  const [opCount] = await db.select({ count: sql<number>`count(*)::int` }).from(operations);
  const [alertCount] = await db.select({ count: sql<number>`count(*)::int` }).from(alerts);
  const [buildCount] = await db.select({ count: sql<number>`count(*)::int` }).from(reviewedBuilds);
  return c.json({
    lastIndexedBlock: state?.lastBlock ?? null,
    operations: opCount.count,
    alerts: alertCount.count,
    reviewedBuilds: buildCount.count,
  });
});

const port = Number(process.env.API_PORT ?? 8787);
serve({ fetch: app.fetch, port }, (info) => {
  console.log(`janus read API on http://localhost:${info.port}`);
});
