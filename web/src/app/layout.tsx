import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono, Newsreader } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';
import { SmoothScroll } from '@/components/SmoothScroll';
import { RevealOnScroll } from '@/components/RevealOnScroll';

const newsreader = Newsreader({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-newsreader',
  display: 'swap',
});

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'JanusLabs', template: '%s · JanusLabs' },
  description:
    'JanusLabs puts an independent ML-DSA-87 guardian in the only path that can upgrade a proxy. Live on QoreChain Diana testnet.',
  icons: { icon: '/brand/janus-mark-ink.svg' },
};

export const viewport: Viewport = {
  themeColor: '#F6F1E4',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${geist.variable} ${geistMono.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        <Suspense fallback={null}>
          <RevealOnScroll />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
