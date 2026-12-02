import { neon } from '@neondatabase/serverless';

/** Read-only queries against the Janus Watch index in Neon. Same tables and
 *  shapes as backend/src/api/server.ts. */
export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  return neon(url);
}

export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'cache-control': 'public, s-maxage=30, stale-while-revalidate=120' },
  });
}

export function fail(error: unknown) {
  console.error(error);
  return Response.json({ error: 'index unavailable' }, { status: 503 });
}
