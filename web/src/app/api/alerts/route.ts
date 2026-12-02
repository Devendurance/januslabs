import { connection } from 'next/server';
import { fail, json, sql } from '@/lib/db';

export async function GET() {
  await connection();
  try {
    return json({ alerts: await sql()`select * from alerts order by created_at desc limit 100` });
  } catch (e) {
    return fail(e);
  }
}
