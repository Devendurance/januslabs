'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/** Lenis smooth scrolling for pointer devices. The menu and intent sheet send
 *  janus:lock-scroll / janus:unlock-scroll so the page behind them cannot move. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
      anchors: true,
    });

    const lock = () => lenis.stop();
    const unlock = () => lenis.start();
    window.addEventListener('janus:lock-scroll', lock);
    window.addEventListener('janus:unlock-scroll', unlock);

    return () => {
      window.removeEventListener('janus:lock-scroll', lock);
      window.removeEventListener('janus:unlock-scroll', unlock);
      lenis.destroy();
    };
  }, []);

  return null;
}
