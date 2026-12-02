import Image from 'next/image';
import Link from 'next/link';
import { Logo } from './Logo';
import { PROJECT_PAGE, REPO, repoUrl } from '@/lib/evidence';

type FooterLink = { label: string; href: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Janus Gate', href: '/#protocol' },
      { label: 'Janus Lens', href: '/lens' },
      { label: 'Attack Drill', href: '/drill' },
      { label: 'Watcher', href: '/watch' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: repoUrl('PRD.md') },
      { label: 'Hackathon', href: PROJECT_PAGE },
      { label: 'Brand', href: repoUrl('DESIGN.md') },
      { label: 'Contact', href: `${REPO}/issues` },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Docs', href: `${REPO}#readme` },
      { label: 'PRD', href: repoUrl('PRD.md') },
      { label: 'Audit', href: repoUrl('docs/AUDIT.md') },
      { label: 'GitHub', href: REPO },
    ],
  },
];

function FooterAnchor({ link }: { link: FooterLink }) {
  if (/^https?:/.test(link.href)) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer">
        {link.label}
      </a>
    );
  }
  if (link.href.startsWith('/api/')) return <a href={link.href}>{link.label}</a>;
  return <Link href={link.href}>{link.label}</Link>;
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top" data-reveal>
        <div className="footer-brand">
          <div>
            <Logo />
            <p>JanusLabs makes every smart-contract upgrade answer to two keys, classical and post-quantum.</p>
          </div>
          <p className="copyright">JanusLabs©2026 – Every upgrade, both ways.</p>
        </div>
        <nav className="footer-cols" aria-label="Footer">
          {COLUMNS.map((col) => (
            <div className="footer-col" key={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <FooterAnchor link={l} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="footer-art" aria-hidden="true">
        <Image src="/art/sea-arches-engraved.jpg" alt="" fill sizes="100vw" />
      </div>
    </footer>
  );
}
