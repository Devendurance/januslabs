import { connection } from 'next/server';
import { fail, json, sql } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const q = sql();
    const [[state], [ops], [alerts], [builds]] = await Promise.all([
      q`select last_block from indexer_state where id = 'janus-gate' limit 1`,
      q`select count(*)::int as count from operations`,
      q`select count(*)::int as count from alerts`,
      q`select count(*)::int as count from reviewed_builds`,
    ]);
    return json({
      lastIndexedBlock: state?.last_block ?? null,
      operations: ops.count,
      alerts: alerts.count,
      reviewedBuilds: builds.count,
    });
  } catch (e) {
    return fail(e);
  }
}
