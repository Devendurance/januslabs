import { connection } from 'next/server';
import { contracts } from '@/lib/evidence';

const RPC = process.env.DIANA_EVM_RPC ?? 'https://evm-testnet.qore.host';

async function rpc(method: string, params: unknown[]) {
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(6000),
    cache: 'no-store',
  });
  const body = (await res.json()) as { result?: string; error?: { message: string } };
  if (!body.result) throw new Error(body.error?.message ?? `${method} failed`);
  return body.result;
}

/** Live read from Diana: latest block, the proxy's current implementation and
 *  the gate's nonce for the proxy. */
export async function GET() {
  await connection();
  try {
    const proxyWord = contracts.proxy.slice(2).toLowerCase().padStart(64, '0');
    const [block, impl, nonce] = await Promise.all([
      rpc('eth_blockNumber', []),
      // implementation()
      rpc('eth_call', [{ to: contracts.proxy, data: '0x5c60da1b' }, 'latest']),
      // nonces(address)
      rpc('eth_call', [{ to: contracts.gate, data: `0x7ecebe00${proxyWord}` }, 'latest']),
    ]);
    return Response.json(
      {
        live: true,
        chainId: 9800,
        block: Number(BigInt(block)),
        implementation: `0x${impl.slice(-40)}`,
        nonce: Number(BigInt(nonce)),
      },
      { headers: { 'cache-control': 'public, s-maxage=15, stale-while-revalidate=60' } },
    );
  } catch {
    return Response.json({ live: false, block: null, implementation: null, nonce: null }, { status: 200 });
  }
}
