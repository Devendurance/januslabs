import type { Metadata } from 'next';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { LineButton } from '@/components/LineButton';
import { legitIntent, lensOutput, repoUrl, short, txUrl } from '@/lib/evidence';

export const metadata: Metadata = {
  title: 'Janus Lens',
  description: "The guardian's offline tool. It rebuilds an upgrade intent from chain before anyone signs.",
};

const CLI = `# 1. Online machine: rebuild the intent from chain and export it
pnpm janus lens <opId> \\
  --artifact contracts/out/LendingVaultV2.sol/LendingVaultV2.json \\
  --review-commit <git sha> --review-audit <report sha256> \\
  --export intent.json

# 2. Guardian machine, offline: sign the exported intent
pnpm janus sign --intent intent.json --out approval.sig

# 3. Any relayer submits approval.sig to JanusGate.approve`;

export default function LensPage() {
  return (
    <>
      <SiteNav current="lens" />
      <main id="main">
        <section className="on-obsidian page-head" data-hero style={{ borderBottom: '1px solid #2A2E44' }}>
          <div className="container">
            <p className="eyebrow">( Janus Lens · guardian tool )</p>
            <h1 className="statement">The guardian&rsquo;s view of an upgrade.</h1>
            <p className="lead">
              Lens is a command-line tool, not a web wallet. It reads the proposal from chain, checks both code hashes,
              the compiled artifact and the review receipt, then exports the intent for a machine that never goes
              online. Signing never happens in this browser.
            </p>
          </div>
        </section>

        <section className="section on-obsidian" data-label="§ I · Intent">
          <div className="container">
            <div className="intent" style={{ marginTop: 0 }}>
              <div className="intent-head">
                <span>Janus Lens · upgrade {short(legitIntent.opId)}</span>
                <span className="status">{legitIntent.status}</span>
              </div>
              <dl className="intent-rows">
                {legitIntent.fields.map((f) => (
                  <div key={f.key} className={`intent-row${f.verified ? ' verified' : ''}`}>
                    <dt>{f.key}</dt>
                    <dd>{f.copy && f.key !== 'nonce · expiry' ? f.copy : f.display}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="intent-source caption">
              Guardian approval{' '}
              {legitIntent.approveTx ? (
                <a href={txUrl(legitIntent.approveTx)} target="_blank" rel="noreferrer">
                  {short(legitIntent.approveTx, 10, 6)}
                </a>
              ) : null}{' '}
              · execution{' '}
              {legitIntent.executeTx ? (
                <a href={txUrl(legitIntent.executeTx)} target="_blank" rel="noreferrer">
                  {short(legitIntent.executeTx, 10, 6)}
                </a>
              ) : null}
            </p>

            <h2 className="block-title" style={{ marginTop: 80 }}>
              What Lens printed before the guardian signed
            </h2>
            <pre className="console">{lensOutput}</pre>
            <p className="note" style={{ color: 'rgba(233,228,212,0.45)' }}>
              Real output from <code>docs/evidence/lens-legit-upgrade.txt</code>, run against the audited Diana
              deployment.
            </p>

            <h2 className="block-title" style={{ marginTop: 80 }}>
              Run it yourself
            </h2>
            <pre className="console">{CLI}</pre>
            <div className="btn-row" style={{ marginTop: 48 }}>
              <LineButton href={repoUrl('backend/src/cli.ts')} variant="obsidian" arrow>
                Read the Lens source
              </LineButton>
              <LineButton href="/drill" variant="obsidian">
                See the drill
              </LineButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
