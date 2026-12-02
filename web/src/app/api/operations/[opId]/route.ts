import { connection } from 'next/server';
import { fail, json, sql } from '@/lib/db';

export async function GET(_req: Request, ctx: RouteContext<'/api/operations/[opId]'>) {
  await connection();
  const { opId } = await ctx.params;
  if (!/^0x[0-9a-fA-F]{64}$/.test(opId)) return json({ error: 'opId must be 32 bytes of hex' }, 400);
  try {
    const q = sql();
    const [op] = await q`select * from operations where op_id = ${opId} limit 1`;
    if (!op) return json({ error: 'operation not found' }, 404);
    const [events, traces, alerts] = await Promise.all([
      q`select * from events where op_id = ${opId} order by block_number, log_index`,
      q`select * from verification_traces where op_id = ${opId} order by created_at desc`,
      q`select * from alerts where op_id = ${opId}`,
    ]);
    return json({ operation: op, events, traces, alerts });
  } catch (e) {
    return fail(e);
  }
}
