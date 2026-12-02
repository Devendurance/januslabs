'use client';

import { useState } from 'react';
import Link from 'next/link';
import liveAttack from '@/data/live-attack.json';
import { short, txUrl } from '@/lib/evidence';
import { useChainStatus } from './useChainStatus';

type Action = 'execute' | 'foreign' | 'proxy';

type Result = { action: Action; ok: boolean; reason: string; block?: number };

const ACTIONS: Array<{ key: Action; label: string; detail: string }> = [
  {
    key: 'execute',
    label: 'Try to execute the drain',
    detail: 'The gate checks the guardian approval before the delay. It has none.',
  },
  {
    key: 'foreign',
    label: 'Forge a guardian signature',
    detail: 'A fresh foreign ML-DSA-87 key signs the exact digest and tries to approve.',
  },
  {
    key: 'proxy',
    label: 'Upgrade the proxy directly',
    detail: 'An EOA calls the proxy upgrade function, bypassing the gate.',
  },
];

export function LiveAttack() {
  const [busy, setBusy] = useState<Action | null>(null);
  const [results, setResults] = useState<Partial<Record<Action, Result>>>({});
  const chain = useChainStatus();

  const run = async (action: Action) => {
    setBusy(action);
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ opId: liveAttack.opId, action }),
      });
      const body = (await res.json()) as Result;
      setResults((current) => ({ ...current, [action]: { ...body, action } }));
    } catch {
      setResults((current) => ({
        ...current,
        [action]: { action, ok: false, reason: 'Diana read failed' },
      }));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="live-attack">
      <div className="live-attack-head">
        <span>( Live challenge · fresh proposal on the current proxy )</span>
        <span className="live-pill">UNREVIEWED</span>
      </div>

      <div className="live-attack-body">
        <div className="live-attack-copy">
          <p className="replay-eyebrow">( Fresh attack, not a replay )</p>
          <h3>A new drain proposal is live. Try to get it past the gate.</h3>
          <p className="replay-copy">
            The compromised 2-of-3 multisig proposed this against the current V2 proxy. Every check on the right is a
            read-only <code>eth_call</code> against Diana. No wallet, no transaction, no keys.
          </p>
          <p className="live-attack-meta">
            opId <Link className="tx" href={`/watch/${liveAttack.opId}`}>{short(liveAttack.opId, 10, 8)}</Link>
            {' · '}block {liveAttack.blockNumber}
            {' · '}
            <a className="tx" href={txUrl(liveAttack.executeTx)} target="_blank" rel="noreferrer">proposal tx</a>
          </p>
          <p className="live-attack-live">
            {chain?.live && chain.implementation
              ? `Live proxy: ${short(chain.implementation, 10, 8)} · gate nonce ${chain.nonce}. The drain has not moved it.`
              : 'Reading the live proxy from Diana...'}
          </p>
        </div>

        <div className="live-attack-actions">
          {ACTIONS.map((action) => {
            const result = results[action.key];
            return (
              <div className="live-action" key={action.key}>
                <button
                  type="button"
                  className="btn btn-line"
                  disabled={busy !== null}
                  onClick={() => run(action.key)}
                >
                  <span>{busy === action.key ? 'Checking...' : action.label}</span>
                </button>
                <p>{action.detail}</p>
                {result ? (
                  <div className={`live-result ${result.ok ? 'ok' : 'refused'}`}>
                    <strong>{result.ok ? 'CALL SUCCEEDED' : result.reason}</strong>
                    <span>read-only at block {result.block?.toLocaleString('en-US') ?? 'unknown'}</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="live-attack-foot">
        Read-only simulations. The state is checked at the current Diana block. This is a real proposal, not a mock.
      </div>
    </div>
  );
}
