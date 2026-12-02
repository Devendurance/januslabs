'use client';

import { useEffect, useState } from 'react';

export type ChainStatus = {
  live: boolean;
  block: number | null;
  implementation: string | null;
  nonce: number | null;
};

/** Live read of Diana through /api/chain. Falls back to "not live" on any error. */
export function useChainStatus(): ChainStatus | null {
  const [status, setStatus] = useState<ChainStatus | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/chain')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((s: ChainStatus) => {
        if (!cancelled) setStatus(s);
      })
      .catch(() => {
        if (!cancelled) setStatus({ live: false, block: null, implementation: null, nonce: null });
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return status;
}
