import type { Metadata } from 'next';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { WatchClient } from './WatchClient';

export const metadata: Metadata = {
  title: 'Janus Watch',
  description: 'The JanusLabs indexer for gate events, reviewed builds and unreviewed bytecode alerts on QoreChain Diana.',
};

export default function WatchPage() {
  return (
    <>
      <SiteNav />
      <main id="main">
        <header className="page-head" data-hero>
          <div className="container">
            <p className="eyebrow">( Janus Watch · Diana index )</p>
            <h1 className="statement">Every queued upgrade, watched.</h1>
            <p className="lead">
              The indexer follows JanusGate events, recomputes each intent and compares its target code hash with the
              reviewed builds. Proposed bytecode that matches no review is flagged before anyone signs.
            </p>
          </div>
        </header>
        <WatchClient />
      </main>
      <Footer />
    </>
  );
}
