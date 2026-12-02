'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LineButton } from '@/components/LineButton';
import { short, txUrl } from '@/lib/evidence';

type Operation = {
  op_id: string;
  proxy: string;
  op_type: number;
  from_impl: string;
  from_codehash: string;
  to_impl: string;
  to_codehash: string;
  init_data_hash: string;
  review_hash: string;
  nonce: string;
  expiry: string;
  eta: string;
  approved_epoch: string;
  state: string;
  review_status: string;
  proposed_block: number | null;
  proposed_tx: string | null;
  executed_tx: string | null;
};

type Event = {
  id: number;
  event_name: string;
  block_number: number;
  tx_hash: string;
  log_index: number;
};

type Trace = {
  id: number;
  attempt: string;
  verify_result: string;
  revert_reason: string | null;
  tx_hash: string | null;
};

type Alert = { id: number; message: string; severity: string };

type Payload = { operation: Operation; events: Event[]; traces: Trace[]; alerts: Alert[] };

const tagClass = (value: string) =>
  ['executed', 'approved', 'reviewed', 'success', 'verified'].some((v) => value.toLowerCase().includes(v))
    ? 'ok'
    : ['vetoed', 'cancelled', 'unreviewed', 'reverted', 'invalid', 'notapproved'].some((v) => value.toLowerCase().includes(v))
      ? 'refused'
      : '';

export function OperationClient() {
  const params = useParams<{ opId: string }>();
  const opId = params.opId;
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!opId) return;
    fetch(`/api/operations/${opId}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('not found');
        return r.json();
      })
      .then((body: Payload) => setData(body))
      .catch(() => setError(`Operation ${opId} is not in the index.`));
  }, [opId]);

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <p className="note">{error}</p>
          <p className="note"><Link className="tx" href="/watch">Back to Janus Watch</Link></p>
        </div>
      </section>
    );
  }
  if (!data) return <section className="section"><div className="container"><p className="note">Reading the operation...</p></div></section>;

  const { operation: op, events, traces, alerts } = data;

  return (
    <>
      <header className="page-head" data-hero>
        <div className="container">
          <p className="eyebrow">( Janus Watch · operation )</p>
          <h1 className="statement">Operation {short(op.op_id, 10, 8)}</h1>
          <p className="lead">
            State <strong style={{ fontWeight: 400, color: 'var(--ink)' }}>{op.state}</strong>, review{' '}
            <strong style={{ fontWeight: 400, color: op.review_status === 'reviewed' ? 'var(--ink)' : 'var(--terracotta)' }}>{op.review_status}</strong>.
            Proposed in block {op.proposed_block ?? 'unknown'}.
          </p>
        </div>
      </header>

      <section className="section" data-label="§ I · Operation">
        <div className="container">
          <div className="intent">
            <div className="intent-head">
              <span>Janus Lens · upgrade {short(op.op_id, 10, 8)}</span>
              <span className="status">{op.state.toUpperCase()}</span>
            </div>
            <dl className="intent-rows">
              <div className="intent-row"><dt>proxy</dt><dd>{op.proxy}</dd></div>
              <div className="intent-row"><dt>current impl → codehash</dt><dd>{short(op.from_impl, 10, 8)} → {short(op.from_codehash, 10, 8)}</dd></div>
              <div className="intent-row"><dt>new impl → codehash</dt><dd>{short(op.to_impl, 10, 8)} → {short(op.to_codehash, 10, 8)}</dd></div>
              <div className="intent-row"><dt>init calldata</dt><dd>keccak {short(op.init_data_hash, 10, 8)}</dd></div>
              <div className="intent-row"><dt>review receipt</dt><dd>{short(op.review_hash, 10, 8)} · {op.review_status}</dd></div>
              <div className="intent-row"><dt>nonce · expiry</dt><dd>{op.nonce} · {new Date(Number(op.expiry) * 1000).toISOString().replace('.000Z', ' UTC')}</dd></div>
              <div className="intent-row"><dt>state</dt><dd>{op.state} · approved epoch {op.approved_epoch}</dd></div>
            </dl>
          </div>

          <h2 className="block-title" style={{ marginTop: 64 }}>Events</h2>
          <table className="ledger">
            <thead><tr><th>Event</th><th>Block</th><th>Transaction</th></tr></thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="name" style={{ fontFamily: 'var(--sans)', fontSize: 14 }}>{e.event_name}</td>
                  <td>{e.block_number}</td>
                  <td><a className="tx" href={txUrl(e.tx_hash)} target="_blank" rel="noreferrer">{short(e.tx_hash, 10, 8)}</a></td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="block-title" style={{ marginTop: 64 }}>Verification traces</h2>
          {traces.length === 0 ? (
            <p className="note">No trace rows were imported for this operation.</p>
          ) : (
            <table className="ledger">
              <thead><tr><th>Attempt</th><th>Result</th><th>Reason</th><th>Transaction</th></tr></thead>
              <tbody>
                {traces.map((t) => (
                  <tr key={t.id}>
                    <td className="name" style={{ fontFamily: 'var(--sans)', fontSize: 14 }}>{t.attempt}</td>
                    <td><span className={`tag ${tagClass(t.verify_result)}`}>{t.verify_result}</span></td>
                    <td>{t.revert_reason ?? 'none'}</td>
                    <td>{t.tx_hash ? <a className="tx" href={txUrl(t.tx_hash)} target="_blank" rel="noreferrer">{short(t.tx_hash, 10, 8)}</a> : 'read-only'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {alerts.length > 0 ? (
            <p className="note" style={{ marginTop: 32 }}>
              Watch alert: {alerts.map((a) => a.message).join(' ')}
            </p>
          ) : null}

          <div className="btn-row" style={{ marginTop: 48 }}>
            <LineButton href="/watch" variant="line">Back to Janus Watch</LineButton>
            <LineButton href="/drill" variant="solid" arrow>See the drill</LineButton>
          </div>
        </div>
      </section>
    </>
  );
}
