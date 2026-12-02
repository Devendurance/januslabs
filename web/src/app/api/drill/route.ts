import { connection } from 'next/server';
import { fail, json, sql } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const q = sql();
    const [run] = await q`select * from drill_runs order by id desc limit 1`;
    if (!run) return json({ run: null, attacks: [] });
    const attacks = await q`select * from drill_attacks where run_id = ${run.id} order by id`;
    return json({ run, attacks });
  } catch (e) {
    return fail(e);
  }
}
