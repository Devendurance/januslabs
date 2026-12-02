import { connection } from 'next/server';
import { fail, json, sql } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    return json({ builds: await sql()`select * from reviewed_builds order by created_at desc` });
  } catch (e) {
    return fail(e);
  }
}
