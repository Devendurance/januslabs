'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { GateGlyph } from './GateGlyph';

const CARDS = [
  {
    index: '01 / Classical',
    title: 'Governance asked',
    body: 'Your Safe, timelock or DAO proposes exactly as today.',
    long: ' JanusLabs replaces none of it.',
  },
  {
    index: '02 / Public',
    title: 'The delay passed',
    body: 'Every queued upgrade sits in the open long enough for watchers, and the guardian, to look.',
    long: '',
  },
  {
    index: '03 / Post-quantum',
    title: 'The guardian signed',
    body: 'An independent ML-DSA-87 key, verified by pqcVerify.',
    long: '',
    pq: true,
    desktopBody: "An independent ML-DSA-87 key, pinned from QoreChain's registry and verified by the pqcVerify precompile.",
  },
  {
    index: '04 / Bound',
    title: 'Nothing moved since',
    body: 'Old and new code hashes, init calldata, nonce, expiry and chain are re-checked at the moment of execution.',
    long: '',
  },
];

/** Four condition cards. A 4-up grid on desktop, 2x2 on tablet and a
 *  scroll-snap carousel with a bar pager on mobile. */
export function Conditions() {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const cards = Array.from(el.children) as HTMLElement[];
      const left = el.scrollLeft;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft - el.offsetLeft - 20 - left);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) best = cards.length - 1;
      setActive(best);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <ul className="cards" ref={track} aria-label="The four conditions" tabIndex={0}>
        {CARDS.map((c, i) => (
          <li
            key={c.index}
            className={`card${c.pq ? ' pq' : ''}`}
            aria-label={`${i + 1} of 4: ${c.title}`}
            data-reveal
            style={{ '--reveal-delay': `${i * 70}ms` } as CSSProperties}
          >
            <div className="card-top">
              <span className="card-index">{c.index}</span>
              <GateGlyph onInk={c.pq} />
            </div>
            <div>
              <h3>{c.title}</h3>
              <p>
                {c.desktopBody ? (
                  <>
                    <span className="long-only">{c.desktopBody}</span>
                    <span className="short-only">{c.body}</span>
                  </>
                ) : (
                  <>
                    {c.body}
                    {c.long ? <span className="long">{c.long}</span> : null}
                  </>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="pager">
        <div className="pager-bars" aria-hidden="true">
          {CARDS.map((c, i) => (
            <span key={c.index} className="pager-bar" aria-current={active === i} />
          ))}
        </div>
        <span className="pager-label" aria-live="polite">
          {String(active + 1).padStart(2, '0')} / 04{active === 0 ? ' · SWIPE →' : ''}
        </span>
      </div>
    </>
  );
}
