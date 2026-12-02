'use client';

import { useChainStatus } from './useChainStatus';

/** Reads the proxy's implementation live from Diana and names it. */
export function LiveProxy({ v1, v2 }: { v1: string; v2: string }) {
  const s = useChainStatus();
  if (!s) return <p className="note">Reading the proxy from Diana…</p>;
  if (!s.live || !s.implementation) return <p className="note">Diana RPC unreachable right now. The evidence below is unchanged.</p>;
  const impl = s.implementation.toLowerCase();
  const name = impl === v2.toLowerCase() ? 'LendingVaultV2' : impl === v1.toLowerCase() ? 'LendingVaultV1' : 'an unknown implementation';
  return (
    <p className="note">
      Live from Diana at block {s.block?.toLocaleString('en-US')}: the proxy runs {name} ({s.implementation}), gate nonce{' '}
      {s.nonce}.
    </p>
  );
}
