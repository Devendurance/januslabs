import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { LineButton } from '@/components/LineButton';
import { LiveProxy } from '@/components/LiveProxy';
import { DrillReplay } from '@/components/DrillReplay';
import { LiveAttack } from '@/components/LiveAttack';
import { addressUrl, contracts, drill, legitIntent, repoUrl, short, txUrl } from '@/lib/evidence';

export const metadata: Metadata = {
  title: 'Attack drill',
  description: 'A compromised 2-of-3 multisig tries to ship a drain implementation on QoreChain Diana. Every path is refused.',
};

const balance = (wei: string) => `${(BigInt(wei) / BigInt(10) ** BigInt(18)).toLocaleString('en-US')} jUSD`;

function Tx({ hash }: { hash?: string | null }) {
  if (!hash) return <span className="note">read-only, no tx</span>;
  return (
    <a className="tx" href={txUrl(hash)} target="_blank" rel="noreferrer">
      {short(hash, 10, 8)}
    </a>
  );
}

export default function DrillPage() {
  const unchanged =
    drill.state.implementationBefore === drill.state.implementationAfter &&
    drill.state.vaultBalanceBefore === drill.state.vaultBalanceAfter &&
    drill.state.nonceBefore === drill.state.nonceAfter;

  const CONTRACTS = [
    ['JanusGate', contracts.gate],
    ['JanusProxy', contracts.proxy],
    ['JanusDemoMultisig (2-of-3 stand-in)', contracts.multisig],
    ['LendingVaultV1', contracts.vaultV1],
    ['LendingVaultV2 (legitimate)', contracts.vaultV2],
    ['LendingVaultV2Drain (attack)', contracts.drain],
  ];

  return (
    <>
      <SiteNav current="drill" />
      <main id="main">
        <header className="page-head" data-hero>
          <div className="container">
            <p className="eyebrow">( Attack drill · QoreChain Diana )</p>
            <h1 className="statement">A full classical compromise, refused on chain.</h1>
            <p className="lead">
              Two of three multisig keys are in the attacker&rsquo;s hands. They propose an implementation that drains
              the vault, then try every path around the guardian. Each row below is a real Diana transaction.
            </p>
          </div>
        </header>

        <section className="section" data-label="§ I · Drill">
          <div className="container">
            <div className="facts" style={{ marginTop: 0 }}>
              <div className="fact">
                <div className="num loss">{drill.refused}</div>
                <p>Attack transactions sent. Every one reverted with the expected error.</p>
              </div>
              <div className="fact">
                <div className="num">{balance(drill.state.vaultBalanceAfter).replace(' jUSD', '')}</div>
                <p>jUSD in the vault before and after the drill. Demo token, testnet only.</p>
              </div>
              <div className="fact">
                <div className="num">{unchanged ? '0' : '!'}</div>
                <p>Changes to the implementation, the nonce or the balance during the drill.</p>
              </div>
              <div className="fact">
                <div className="num">1</div>
                <p>Guardian veto, signed offline with ML-DSA-87 and verified by pqcVerify.</p>
              </div>
            </div>

            <LiveAttack />

            <DrillReplay />

            <h2 className="block-title" style={{ marginTop: 80 }}>
              The attempts
            </h2>
            <table className="ledger">
              <thead>
                <tr>
                  <th>Attempt</th>
                  <th>Expected</th>
                  <th>Observed</th>
                  <th>Transaction</th>
                </tr>
              </thead>
              <tbody>
                {drill.results.map((r) => (
                  <tr key={r.txHash ?? r.name}>
                    <td className="name">{r.name.charAt(0).toUpperCase() + r.name.slice(1)}</td>
                    <td>{r.expected}</td>
                    <td>
                      <span className={`tag ${r.status === 'reverted' ? 'refused' : 'ok'}`}>{r.observed}</span>
                    </td>
                    <td>
                      <Tx hash={r.txHash} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="note">
              Drain opId {short(drill.opId, 10, 8)}. The multisig is a 2-of-3 stand-in for a Safe, labelled as such. Raw
              output:{' '}
              <a className="tx" href={repoUrl('docs/evidence/diana-attacks.json')} target="_blank" rel="noreferrer">
                diana-attacks.json
              </a>
              . The same operation is indexed in <Link className="tx" href="/watch">Janus Watch</Link>.
            </p>
          </div>
        </section>

        <section className="section band" data-label="§ II · Lifecycle">
          <div className="container">
            <p className="eyebrow">( The legitimate upgrade )</p>
            <h2 className="statement" style={{ marginTop: 24, maxWidth: 900 }}>
              The same gate lets the real change through, after review, delay and a guardian signature.
            </h2>
            <p className="lead" style={{ marginTop: 28, maxWidth: 640 }}>
              The review receipt {short(legitIntent.reviewHash, 10, 8)} binds commit {legitIntent.gitCommit.slice(0, 7)}{' '}
              and the QCAI Stage 2 report. It&rsquo;s recorded in the execution event.
            </p>
            <table className="ledger" style={{ marginTop: 48 }}>
              <thead>
                <tr>
                  <th>Step</th>
                  <th>Result</th>
                  <th>Transaction</th>
                </tr>
              </thead>
              <tbody>
                {legitIntent.steps.map((s) => (
                  <tr key={s.name}>
                    <td className="name">{s.name.charAt(0).toUpperCase() + s.name.slice(1)}</td>
                    <td>
                      <span className={`tag ${s.status === 'reverted' ? 'refused' : 'ok'}`}>
                        {'observed' in s && s.observed ? s.observed : s.status}
                      </span>
                    </td>
                    <td>
                      <Tx hash={s.tx} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <LiveProxy v1={contracts.vaultV1} v2={contracts.vaultV2} />
          </div>
        </section>

        <section className="section" data-label="§ III · Contracts">
          <div className="container">
            <h2 className="block-title">Contracts on Diana, chain ID 9800</h2>
            <table className="ledger">
              <tbody>
                {CONTRACTS.map(([name, address]) => (
                  <tr key={address}>
                    <td className="name">{name}</td>
                    <td>
                      <a className="tx" href={addressUrl(address)} target="_blank" rel="noreferrer">
                        {address}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="note">
              Deployed from commit {contracts.sourceCommit}, the source audited in QCAI Stage 2. The PQ precompiles are
              active on Diana testnet only, not mainnet.
            </p>
            <div className="btn-row" style={{ marginTop: 48 }}>
              <LineButton href={repoUrl('docs/evidence/diana.md')} variant="solid" arrow>
                Read the full evidence
              </LineButton>
              <LineButton href="/lens" variant="line">
                Open Janus Lens
              </LineButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
