import Image from 'next/image';
import { SiteNav } from '@/components/SiteNav';
import { LineButton } from '@/components/LineButton';
import { NorthEast } from '@/components/Arrow';
import { Conditions } from '@/components/Conditions';
import { IntentPanel } from '@/components/IntentPanel';
import { StickyCta } from '@/components/StickyCta';
import { Footer } from '@/components/Footer';
import { legitIntent, REPO, short, txUrl } from '@/lib/evidence';

const INCIDENTS = [
  {
    date: 'OCT 2024',
    name: 'Radiant Capital',
    amount: '$53M+',
    body: 'At least 3 signers of a 3-of-11 multisig were compromised. The lending-pool implementation was upgraded while the Safe front end displayed legitimate transaction data.',
    sources: [
      { label: 'Rekt', href: 'https://rekt.news/radiant-capital-rekt2/' },
      { label: 'Sygnia', href: 'https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/' },
    ],
  },
  {
    date: 'FEB 2025',
    name: 'Bybit',
    amount: '$1.5B',
    body: "Tampered Safe{Wallet} JavaScript. A DELEGATECALL that, per Sygnia, effectively replaced the cold wallet's implementation.",
    sources: [
      { label: 'FBI', href: 'https://www.ic3.gov/PSA/2025/PSA250226' },
      { label: 'Sygnia', href: 'https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/' },
    ],
  },
];

export default function Home() {
  const panelIntent = {
    opId: legitIntent.opId,
    title: legitIntent.title,
    status: legitIntent.status,
    fields: legitIntent.fields,
    newImplShort: short(legitIntent.newImpl),
    newCodehashShort: short(legitIntent.newCodehash),
    executeTx: legitIntent.executeTx,
    executeUrl: legitIntent.executeTx ? txUrl(legitIntent.executeTx) : null,
  };

  return (
    <>
      <SiteNav current="protocol" />
      <main id="main">
        {/* ------------------------------------------------------------ hero */}
        <section className="hero" data-hero aria-labelledby="hero-title">
          <div className="hero-art" aria-hidden="true">
            <Image
              src="/art/hero-colonnade.jpg"
              alt=""
              fill
              preload
              sizes="100vw"
              quality={80}
            />
          </div>
          <div className="hero-halo" aria-hidden="true" />
          <div className="hero-geo" aria-hidden="true">
            <span className="axis-h" />
            <span className="axis-v" />
            <span className="orbit" />
            <span className="orbit-inner" />
            <span className="node ring node-l" />
            <span className="node ring node-r" />
            <span className="node node-t" />
            <span className="node node-b" />
            <span className="hero-corner left">N° I</span>
            <span className="hero-corner right">MMXXVI</span>
          </div>
          <div className="hero-copy">
            <p className="eyebrow">( Post-quantum upgrade guard · QoreChain )</p>
            <h1 id="hero-title">
              <span className="line1-first">Every upgrade</span> <span className="line1-break">faces</span> <span className="line2">both ways.</span>
            </h1>
            <p className="lead">
              JanusLabs puts an independent ML-DSA-87 guardian in the only path that can upgrade your proxy. It binds
              the code being replaced and the code replacing it, so a stolen multisig can&rsquo;t ship a malicious
              implementation.
            </p>
            <div className="btn-row">
              <LineButton href="/drill" variant="solid" arrow>
                Run the attack drill
              </LineButton>
              <LineButton href="/#protocol" variant="line">
                How the gate works
              </LineButton>
            </div>
          </div>
          <ol className="ticker" aria-label="Upgrade lifecycle">
            <li className="m-hide">PROPOSE</li>
            <li>DELAY</li>
            <li className="pq">PQ-SIGN</li>
            <li className="m-hide">RE-CHECK</li>
            <li>EXECUTE</li>
          </ol>
        </section>

        {/* --------------------------------------------------------- problem */}
        <section className="section" data-label="§ II · The problem" aria-labelledby="problem-title">
          <div className="container problem">
            <figure className="figure" data-reveal>
              <div className="figure-frame">
                <Image
                  src="/art/janus-bust-engraved.jpg"
                  alt="Engraving of the two-faced Janus bust"
                  fill
                  sizes="(max-width: 767px) 100vw, 560px"
                />
              </div>
              <figcaption className="caption">FIG. II – IANVS BIFRONS. TWO FACES, ONE GATE.</figcaption>
            </figure>
            <div className="problem-copy" data-reveal>
              <p className="eyebrow">( The most dangerous transaction )</p>
              <h2 id="problem-title" className="statement">
                Nobody broke the cryptography. A valid threshold signed the wrong code.
              </h2>
              <p className="lead">
                Whoever can replace a proxy&rsquo;s implementation can rewrite every rule, including who gets paid on
                withdrawal. Today that power sits behind classical signatures alone, and every signer trusts the same
                proposer interface.
              </p>
              <ul className="incidents">
                {INCIDENTS.map((inc) => (
                  <li className="incident" key={inc.name}>
                    <span className="incident-date">{inc.date}</span>
                    <div className="incident-body">
                      <h3>{inc.name}</h3>
                      <p>{inc.body}</p>
                      <div className="sources">
                        {inc.sources.map((s) => (
                          <a
                            key={s.label}
                            className="mono-link"
                            href={s.href}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Source: {s.label} <NorthEast />
                          </a>
                        ))}
                      </div>
                    </div>
                    <span className="incident-amount">{inc.amount}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------ conditions */}
        <section
          id="protocol"
          className="section band"
          data-label="§ III · Conditions"
          aria-labelledby="conditions-title"
        >
          <div className="container">
            <div className="cond-head" data-reveal>
              <div>
                <p className="eyebrow">( What Janus guards )</p>
                <h2 id="conditions-title" className="feature-h">
                  <span className="muted">An upgrade</span> runs only when both faces agree.
                </h2>
              </div>
              <p className="lead">
                JanusLabs sits in the only path that can upgrade a protected proxy. Four conditions, checked on-chain,
                every time. Miss one and the gate stays shut.
              </p>
            </div>
            <Conditions />
          </div>
        </section>

        {/* ----------------------------------------------------------- q-day */}
        <section className="qday on-obsidian" data-label="§ IV · Before Q-Day" aria-labelledby="qday-title">
          <div className="qday-copy" data-reveal>
            <p className="eyebrow">( Before Q-Day )</p>
            <h2 id="qday-title" className="statement">
              The guardian signs bytecode, not a transaction.
            </h2>
            <p className="lead">
              Janus Lens rebuilds the intent from chain on its own, compiles the reviewed commit and checks the
              deployed code hash matches. The guardian never signs what the proposer&rsquo;s UI shows them, which was
              the exact failure at Radiant and Bybit.
            </p>
            <IntentPanel intent={panelIntent} opShort={short(legitIntent.opId)} />
          </div>
          <span className="seam" aria-hidden="true" />
          <div className="qday-art" aria-hidden="true" data-reveal>
            <Image src="/art/janus-seam-ascii-dark.jpg" alt="" fill sizes="(max-width: 1023px) 100vw, 560px" />
          </div>
        </section>

        {/* --------------------------------------------------------- closing */}
        <section className="closing" data-label="§ V · Run it" aria-labelledby="closing-title">
          <div className="closing-art" data-reveal>
            <Image src="/art/janus-seam-engraved.jpg" alt="" width={150} height={268} sizes="150px" />
          </div>
          <h2 id="closing-title" className="statement">
            Make every upgrade
            <br />
            answer to both faces.
          </h2>
          <p className="lead">Live on QoreChain Diana. Replay the attack drill against real transaction hashes.</p>
          <div className="btn-row">
            <LineButton href="/drill" variant="solid" arrow>
              Run the attack drill
            </LineButton>
            <LineButton href={`${REPO}#readme`} variant="line">
              Read the docs
            </LineButton>
          </div>
        </section>
      </main>
      <Footer />
      <StickyCta />
    </>
  );
}
