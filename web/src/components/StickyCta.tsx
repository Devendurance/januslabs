'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Arrow } from './Arrow';
import { useChainStatus } from './useChainStatus';

/** Mobile only (hidden by CSS above 767px). Slides up once the hero leaves the
 *  viewport, hides on scroll-down and comes back on scroll-up. */
export function StickyCta() {
  const [visible, setVisible] = useState(false);
  const last = useRef(0);
  const down = useRef(0);
  const wasPast = useRef(false);
  const status = useChainStatus();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - last.current;
      last.current = y;
      const hero = document.querySelector('[data-hero]');
      const footer = document.querySelector('footer');
      const pastHero = hero ? hero.getBoundingClientRect().bottom <= 0 : false;
      const atFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight - 40 : false;
      if (!pastHero || atFooter) {
        wasPast.current = pastHero;
        down.current = 0;
        setVisible(false);
        return;
      }
      if (!wasPast.current) {
        wasPast.current = true;
        down.current = 0;
        setVisible(true);
        return;
      }
      if (dy > 0) {
        down.current += dy;
        if (down.current > 120) setVisible(false);
      } else if (dy < -6) {
        down.current = 0;
        setVisible(true);
      }
    };
    last.current = window.scrollY;
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className={`sticky-cta${visible ? ' is-visible' : ''}`} inert={!visible}>
      <div className="sticky-status">
        <span className="live">● Diana testnet{status?.live ? ' · live' : ''}</span>
        <span className="count">4 of 4 conditions</span>
      </div>
      <Link className="btn btn-solid" href="/drill">
        <span>Run the attack drill</span>
        <Arrow />
      </Link>
    </div>
  );
}
