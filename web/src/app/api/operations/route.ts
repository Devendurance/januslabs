import { connection } from 'next/server';
import { fail, json, sql } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    const rows = await sql()`select * from operations order by proposed_block desc nulls last limit 100`;
    return json({ operations: rows });
  } catch (e) {
    return fail(e);
  }
}
