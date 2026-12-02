'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';
import { Logo } from './Logo';
import { Arrow, NorthEast } from './Arrow';
import { REPO } from '@/lib/evidence';

export type NavKey = 'protocol' | 'lens' | 'drill' | 'docs';

const LINKS: { key: NavKey | 'github'; num: string; label: string; href: string; external?: boolean }[] = [
  { key: 'protocol', num: 'I', label: 'Protocol', href: '/#protocol' },
  { key: 'lens', num: 'II', label: 'Janus Lens', href: '/lens' },
  { key: 'drill', num: 'III', label: 'Attack Drill', href: '/drill' },
  { key: 'docs', num: 'IV', label: 'Docs', href: `${REPO}#readme`, external: true },
  { key: 'github', num: 'V', label: 'GitHub', href: REPO, external: true },
];

const FOCUSABLE = 'a[href], button:not([disabled])';

export function SiteNav({ current }: { current?: NavKey }) {
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [label, setLabel] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [drag, setDrag] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const touchDelta = useRef(0);

  // Scroll state: translucent nav, compact mobile nav, section label, read progress.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 4);
      const hero = document.querySelector('[data-hero]');
      const pastHero = hero ? hero.getBoundingClientRect().bottom <= 52 : y > 160;
      setCompact(pastHero);
      const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-label]'));
      let currentLabel = '';
      for (const s of sections) if (s.getBoundingClientRect().top <= 60) currentLabel = s.dataset.label ?? '';
      setLabel(currentLabel);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      navRef.current?.style.setProperty('--p', String(max > 0 ? Math.min(1, y / max) : 0));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const openMenu = () => {
    window.history.pushState({ janusMenu: true }, '');
    setMenuOpen(true);
  };

  // Closing through the UI pops the history entry we pushed, so Back also closes.
  const closeMenu = useCallback(() => {
    if (window.history.state?.janusMenu) window.history.back();
    else setMenuOpen(false);
  }, []);

  const leaveMenuForLink = () => {
    if (window.history.state?.janusMenu) window.history.replaceState(null, '');
    setMenuOpen(false);
  };

  useEffect(() => {
    const onPop = () => setMenuOpen(false);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Body lock, focus in, Escape, focus trap.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.classList.add('is-locked');
    window.dispatchEvent(new Event('janus:lock-scroll'));
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const items = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('is-locked');
      window.dispatchEvent(new Event('janus:unlock-scroll'));
      document.removeEventListener('keydown', onKey);
      trigger?.focus({ preventScroll: true });
    };
  }, [menuOpen, closeMenu]);

  // Swipe up to dismiss.
  const onTouchStart = (e: ReactTouchEvent) => {
    touchStart.current = e.touches[0].clientY;
    touchDelta.current = 0;
  };
  const onTouchMove = (e: ReactTouchEvent) => {
    if (touchStart.current === null) return;
    touchDelta.current = Math.min(0, e.touches[0].clientY - touchStart.current);
    setDrag(touchDelta.current);
  };
  const onTouchEnd = () => {
    if (touchStart.current === null) return;
    const shouldClose = touchDelta.current < -80;
    touchStart.current = null;
    touchDelta.current = 0;
    if (shouldClose) closeMenu();
    setDrag(0);
  };

  const navClass = ['nav', scrolled ? 'is-scrolled' : '', compact ? 'is-compact' : ''].filter(Boolean).join(' ');

  return (
    <>
      <header className={navClass} ref={navRef}>
        <div className="nav-inner">
          <Logo />
          <nav aria-label="Primary">
            <ul className="nav-links">
              {LINKS.filter((l) => l.key !== 'github').map((l) => (
                <li key={l.key}>
                  {l.external ? (
                    <a className="nav-link" href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  ) : (
                    <Link className="nav-link" href={l.href} aria-current={current === l.key ? 'page' : undefined}>
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="nav-right">
            <a className="mono-link" href={REPO} target="_blank" rel="noreferrer">
              GitHub <NorthEast />
            </a>
            <Link className="btn btn-solid btn-sm" href="/lens">
              <span>Open Janus Lens</span>
            </Link>
          </div>
          <div className="nav-mobile">
            <span className="compact-label" aria-live="polite">
              {compact ? label : ''}
            </span>
            <button
              ref={triggerRef}
              type="button"
              className="menu-trigger"
              aria-expanded={menuOpen}
              aria-controls="menu-sheet"
              onClick={openMenu}
            >
              <span className="menu-word">MENU</span>
              <span className="bars" aria-hidden="true" />
              <span className="sr-only">Open menu</span>
            </button>
          </div>
        </div>
        <span className="progress" aria-hidden="true" />
      </header>

      <div
        id="menu-sheet"
        ref={sheetRef}
        className={`menu-sheet${menuOpen ? ' is-open' : ''}${drag ? ' is-dragging' : ''}`}
        style={drag ? ({ '--drag': `${drag}px` } as React.CSSProperties) : undefined}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!menuOpen}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="menu-bar">
          <Logo />
          <button ref={closeRef} type="button" className="menu-close" onClick={closeMenu}>
            CLOSE
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M1 1l12 12M13 1 1 13" stroke="currentColor" strokeWidth="1" />
            </svg>
          </button>
        </div>
        <ul className="menu-list">
          {LINKS.map((l) => {
            const inner = (
              <>
                <span className="menu-num">{l.num}</span>
                <span className="menu-word-l">{l.label}</span>
                {l.key === 'github' ? <NorthEast /> : null}
              </>
            );
            return (
              <li key={l.key}>
                {l.external ? (
                  <a href={l.href} target="_blank" rel="noreferrer" onClick={leaveMenuForLink}>
                    {inner}
                  </a>
                ) : (
                  <Link
                    href={l.href}
                    aria-current={current === l.key ? 'page' : undefined}
                    onClick={leaveMenuForLink}
                  >
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <div className="menu-foot">
          <div className="menu-fig">
            <div className="figure-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/janus-seam-engraved.jpg" alt="" loading="lazy" />
            </div>
            <p className="caption">
              IANVS · CVSTOS PORTAE
              <br />
              GUARDIAN OF THE GATE
            </p>
          </div>
          <Link className="btn btn-solid btn-block" href="/lens" onClick={leaveMenuForLink}>
            <span>Open Janus Lens</span>
            <Arrow />
          </Link>
        </div>
      </div>
    </>
  );
}
