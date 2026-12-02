'use client';

import { useEffect, useState } from 'react';
import { drill, short, txUrl } from '@/lib/evidence';
import { useChainStatus } from './useChainStatus';

const balance = (wei: string) => `${(BigInt(wei) / BigInt(10) ** BigInt(18)).toLocaleString('en-US')} jUSD`;

/** A visual replay of the recorded Diana attack. No new transactions are sent.
 *  The live chain read below makes clear the proxy has since moved to V2. */
export function DrillReplay() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const chain = useChainStatus();
  const total = drill.results.length;
  const current = index > 0 ? drill.results[index - 1] : null;
  const finished = index >= total;

  useEffect(() => {
    if (!playing || finished) return;
    const timer = window.setTimeout(() => setIndex((i) => Math.min(i + 1, total)), 1250);
    return () => window.clearTimeout(timer);
  }, [playing, index, finished, total]);

  const start = () => {
    if (finished) setIndex(0);
    setPlaying(true);
  };

  return (
    <div className={`replay${playing && !finished ? ' is-playing' : ''}`}>
      <div className="replay-head">
        <span>( Drill replay · recorded Diana transactions )</span>
        <span className={`replay-status${finished ? ' done' : ''}`}>
          {finished ? 'ATTACK REFUSED' : playing ? `RUNNING ${index}/${total}` : 'READY'}
        </span>
      </div>

      <div className="replay-body">
        <div className="replay-stage">
          <p className="replay-eyebrow">{current ? (current.status === 'reverted' ? 'REFUSED' : 'ACCEPTED') : '( replay )'}</p>
          <h3>{current ? current.name : 'The compromised multisig tries to ship the drain.'}</h3>
          <p className="replay-copy">
            {current
              ? current.expected
              : 'Seven recorded transactions. Real revert reasons, real hashes. This is a replay, not a new on-chain run.'}
          </p>
          {current ? (
            <>
              <div className="replay-result">{current.observed}</div>
              {current.txHash ? (
                <a className="tx" href={txUrl(current.txHash)} target="_blank" rel="noreferrer">
                  {short(current.txHash, 12, 10)}
                </a>
              ) : null}
            </>
          ) : null}
          <div className="replay-controls">
            <button type="button" className="btn btn-solid" onClick={playing ? () => setPlaying(false) : start}>
              <span>{playing ? 'Pause' : finished ? 'Replay again' : index > 0 ? 'Resume' : 'Replay the attack'}</span>
            </button>
            {index > 0 ? (
              <button
                type="button"
                className="btn btn-obsidian"
                onClick={() => {
                  setPlaying(false);
                  setIndex(0);
                }}
              >
                <span>Reset</span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="replay-log">
          <div className="replay-log-head">JANUS WATCH · DRILL LOG</div>
          <ol>
            {drill.results.map((r, i) => (
              <li
                key={r.txHash ?? r.name}
                className={i < index ? 'is-done' : i === index && playing ? 'is-active' : 'is-pending'}
              >
                <span className={`log-status ${r.status === 'reverted' ? 'refused' : 'ok'}`}>
                  {r.status === 'reverted' ? 'REVERT' : 'OK'}
                </span>
                <span className="log-name">{r.name}</span>
                <span className="log-observed">{r.observed}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="replay-foot">
        <div className="replay-state">
          <span>state</span>
          <span>{short(drill.state.implementationAfter, 8, 6)}</span>
          <span>nonce {drill.state.nonceAfter}</span>
          <span>{balance(drill.state.vaultBalanceAfter)}</span>
          <span className="ok">unchanged</span>
        </div>
        <p className="replay-live">
          {chain?.live && chain.implementation
            ? `Live now at block ${chain.block?.toLocaleString('en-US')}: ${short(chain.implementation, 10, 8)}, gate nonce ${chain.nonce}. The proxy is on V2 after the legitimate upgrade.`
            : 'Reading the live proxy from Diana...'}
        </p>
      </div>
    </div>
  );
}
