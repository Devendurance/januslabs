'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { short, txUrl } from '@/lib/evidence';

type Operation = {
  op_id: string;
  proxy: string;
  state: string;
  review_status: string;
  to_impl: string;
  to_codehash: string;
  proposed_block: number | null;
  proposed_tx: string | null;
};

type Alert = {
  id: number;
  kind: string;
  op_id: string;
  severity: string;
  message: string;
};

type Build = {
  id: number;
  label: string;
  git_commit: string;
  to_impl: string;
  codehash: string;
};

type Stats = {
  lastIndexedBlock: number | null;
  operations: number;
  alerts: number;
  reviewedBuilds: number;
};

const tagClass = (value: string) =>
  ['executed', 'approved', 'reviewed', 'success'].includes(value)
    ? 'ok'
    : ['vetoed', 'cancelled', 'unreviewed', 'reverted'].includes(value)
      ? 'refused'
      : '';

export function WatchClient() {
  const [data, setData] = useState<{ operations: Operation[]; alerts: Alert[]; builds: Build[]; stats: Stats } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/operations').then((r) => r.json()),
      fetch('/api/alerts').then((r) => r.json()),
      fetch('/api/reviewed-builds').then((r) => r.json()),
      fetch('/api/stats').then((r) => r.json()),
    ])
      .then(([operations, alerts, builds, stats]) =>
        setData({
          operations: operations.operations ?? [],
          alerts: alerts.alerts ?? [],
          builds: builds.builds ?? [],
          stats,
        }),
      )
      .catch(() => setError('The index is unavailable right now. The chain remains the source of truth.'));
  }, []);

  if (error) return <section className="section"><div className="container"><p className="note">{error}</p></div></section>;
  if (!data) return <section className="section"><div className="container"><p className="note">Reading the Janus Watch index...</p></div></section>;

  const { operations, alerts, builds, stats } = data;

  return (
    <section className="section" data-label="§ I · Index">
      <div className="container">
        <div className="facts">
          <div className="fact">
            <div className="num">{stats.operations}</div>
            <p>Operations indexed from JanusGate events on Diana.</p>
          </div>
          <div className="fact">
            <div className="num loss">{stats.alerts}</div>
            <p>Alerts for proposed code that matches no reviewed build.</p>
          </div>
          <div className="fact">
            <div className="num">{stats.reviewedBuilds}</div>
            <p>Reviewed builds pinned to an implementation and code hash.</p>
          </div>
          <div className="fact">
            <div className="num">{stats.lastIndexedBlock?.toLocaleString('en-US') ?? 'none'}</div>
            <p>Last processed block. The indexer is restart-safe and idempotent.</p>
          </div>
        </div>

        <h2 className="block-title" style={{ marginTop: 80 }}>Operations</h2>
        <table className="ledger">
          <thead>
            <tr>
              <th>Operation</th>
              <th>State</th>
              <th>Review</th>
              <th>Target</th>
              <th>Proposed</th>
            </tr>
          </thead>
          <tbody>
            {operations.map((op) => (
              <tr key={op.op_id}>
                <td className="name">
                  <Link className="tx" href={`/watch/${op.op_id}`}>{short(op.op_id, 10, 8)}</Link>
                  <div className="note" style={{ marginTop: 4 }}>{short(op.proxy, 10, 8)}</div>
                </td>
                <td><span className={`tag ${tagClass(op.state)}`}>{op.state}</span></td>
                <td><span className={`tag ${tagClass(op.review_status)}`}>{op.review_status}</span></td>
                <td>{short(op.to_impl, 8, 6)}<div className="note" style={{ marginTop: 4 }}>{short(op.to_codehash, 8, 6)}</div></td>
                <td>
                  {op.proposed_block ?? 'none'}
                  {op.proposed_tx ? (
                    <div className="note" style={{ marginTop: 4 }}>
                      <a className="tx" href={txUrl(op.proposed_tx)} target="_blank" rel="noreferrer">tx</a>
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="block-title" style={{ marginTop: 80 }}>Alerts</h2>
        {alerts.length === 0 ? (
          <p className="note">No unreviewed bytecode is queued.</p>
        ) : (
          <table className="ledger">
            <thead>
              <tr><th>Alert</th><th>Operation</th><th>Severity</th></tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a.id}>
                  <td className="name" style={{ fontFamily: 'var(--sans)', fontSize: 14 }}>
                    {a.message}
                  </td>
                  <td><Link className="tx" href={`/watch/${a.op_id}`}>{short(a.op_id, 10, 8)}</Link></td>
                  <td><span className="tag refused">{a.severity}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <h2 className="block-title" style={{ marginTop: 80 }}>Reviewed builds</h2>
        <table className="ledger">
          <thead>
            <tr><th>Build</th><th>Commit</th><th>Implementation</th><th>Code hash</th></tr>
          </thead>
          <tbody>
            {builds.map((b) => (
              <tr key={b.id}>
                <td className="name" style={{ fontFamily: 'var(--sans)', fontSize: 14 }}>{b.label}</td>
                <td><span className="tx">{b.git_commit.slice(0, 12)}</span></td>
                <td><span className="tx">{short(b.to_impl, 8, 6)}</span></td>
                <td><span className="tx">{short(b.codehash, 10, 8)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="note" style={{ marginTop: 48 }}>
          Janus Watch recomputes each proposed intent and compares its code hash with the reviewed builds. The drain
          implementation is flagged. The legitimate V2 build is registered against commit <code>ec0aec3</code> and the
          QCAI Stage 2 report. See the <Link href="/drill">attack drill</Link> for the transactions.
        </p>
      </div>
    </section>
  );
}
