import { connection } from 'next/server';

export async function GET() {
  await connection();
  return Response.json({ ok: true, service: 'janus-read-api', time: new Date().toISOString() });
}
