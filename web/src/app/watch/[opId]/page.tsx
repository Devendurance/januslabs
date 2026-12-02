import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SiteNav } from '@/components/SiteNav';
import { Footer } from '@/components/Footer';
import { OperationClient } from './OperationClient';

export const metadata: Metadata = {
  title: 'Operation · Janus Watch',
  description: 'A JanusGate operation, its events and its verification traces from the JanusLabs index.',
};

export default function OperationPage() {
  return (
    <>
      <SiteNav />
      <main id="main">
        <Suspense fallback={<section className="section"><div className="container"><p className="note">Reading the operation...</p></div></section>}>
          <OperationClient />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
